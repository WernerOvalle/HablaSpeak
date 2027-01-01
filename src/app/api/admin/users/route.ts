import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';
import { hashPassword, passwordIssues } from '@/lib/password';
import { cleanText, normalizeEmail } from '@/lib/security';
import { writeAudit } from '@/lib/audit';
import { resolveCatalogLevel } from '@/lib/level-catalog';

export async function GET() {
  const gate = await guardAdmin();
  if (gate.error) return gate.error;
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, name: true, email: true, role: true, active: true, level: true, createdAt: true },
  });
  return NextResponse.json({ users });
}

export async function POST(req: Request) {
  const gate = await guardAdmin(req);
  if (gate.error || !gate.admin) return gate.error;
  const body = await req.json().catch(() => null);
  const name = cleanText(body?.name, 80);
  const email = normalizeEmail(body?.email);
  const password = typeof body?.password === 'string' ? body.password : '';
  const level = await resolveCatalogLevel(body?.level);
  if (!name || !email) return NextResponse.json({ error: 'Nombre y correo son obligatorios.' }, { status: 400 });
  if (passwordIssues(password).length) return NextResponse.json({ error: passwordIssues(password)[0] }, { status: 400 });
  if (!level) return NextResponse.json({ error: 'Elige un nivel del catálogo.' }, { status: 400 });

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return NextResponse.json({ error: 'Ese correo ya existe.' }, { status: 409 });

  const user = await prisma.user.create({
    data: { name, email, hashedPassword: hashPassword(password), active: true, role: 'STUDENT', level },
    select: { id: true, email: true, name: true, level: true },
  });
  const courses = await prisma.course.findMany({ where: { published: true }, select: { id: true } });
  if (courses.length) {
    await prisma.enrollment.createMany({
      data: courses.map((course) => ({ userId: user.id, courseId: course.id })),
      skipDuplicates: true,
    });
  }
  await writeAudit('user.create', email, gate.admin.id);
  return NextResponse.json({ user }, { status: 201 });
}
