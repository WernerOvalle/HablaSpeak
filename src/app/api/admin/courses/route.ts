import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';
import { cleanText } from '@/lib/security';
import { writeAudit } from '@/lib/audit';
import { resolveCatalogLevel } from '@/lib/level-catalog';

export async function GET() {
  const gate = await guardAdmin();
  if (gate.error) return gate.error;
  const courses = await prisma.course.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { modules: { include: { contents: true } }, exams: true },
  });
  return NextResponse.json({ courses });
}

export async function POST(req: Request) {
  const gate = await guardAdmin(req);
  if (gate.error || !gate.admin) return gate.error;
  const body = await req.json().catch(() => null);
  const title = cleanText(body?.title, 80);
  const summary = cleanText(body?.summary, 280);
  const level = await resolveCatalogLevel(body?.level);
  const slug = cleanText(body?.slug, 60)?.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  if (!title || !summary || !slug) return NextResponse.json({ error: 'Título, resumen y slug son obligatorios.' }, { status: 400 });
  if (!level) return NextResponse.json({ error: 'Elige un nivel del catálogo.' }, { status: 400 });

  const course = await prisma.course.create({
    data: {
      title,
      summary,
      level,
      slug,
      weeks: Number(body?.weeks) || 8,
      sortOrder: Number(body?.sortOrder) || 99,
      minMembership: 'TRIAL',
    },
  });
  const students = await prisma.user.findMany({
    where: { role: 'STUDENT', active: true },
    select: { id: true },
  });
  if (students.length) {
    await prisma.enrollment.createMany({
      data: students.map((student) => ({ userId: student.id, courseId: course.id })),
      skipDuplicates: true,
    });
  }
  await writeAudit('course.create', course.title, gate.admin.id);
  return NextResponse.json({ course }, { status: 201 });
}
