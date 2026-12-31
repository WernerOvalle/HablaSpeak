import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';
import { cleanText, safeContentUrl } from '@/lib/security';
import { writeAudit } from '@/lib/audit';

export async function POST(req: Request) {
  const gate = await guardAdmin(req);
  if (gate.error || !gate.admin) return gate.error;
  const body = await req.json().catch(() => null);
  const courseId = typeof body?.courseId === 'string' ? body.courseId : '';
  const title = cleanText(body?.title, 80);
  const goal = cleanText(body?.goal, 200);
  if (!courseId || !title || !goal) return NextResponse.json({ error: 'Curso, título y meta son obligatorios.' }, { status: 400 });

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) return NextResponse.json({ error: 'Curso no encontrado' }, { status: 404 });

  const mod = await prisma.module.create({
    data: { courseId, title, goal, sortOrder: Number(body?.sortOrder) || 1 },
  });

  const contentTitle = cleanText(body?.contentTitle, 80);
  const contentBody = cleanText(body?.contentBody, 1200);
  if (contentTitle && contentBody) {
    const url = body?.contentUrl ? safeContentUrl(body.contentUrl) : null;
    if (body?.contentUrl && !url) {
      return NextResponse.json({ error: 'El enlace debe ser https de YouTube, Vimeo, Drive, Docs o Zoom.' }, { status: 400 });
    }
    await prisma.content.create({
      data: {
        moduleId: mod.id,
        title: contentTitle,
        body: contentBody,
        kind: url ? 'LINK' : 'ARTICLE',
        url,
        sortOrder: 1,
      },
    });
  }

  await writeAudit('module.create', title, gate.admin.id);
  return NextResponse.json({ module: mod }, { status: 201 });
}
