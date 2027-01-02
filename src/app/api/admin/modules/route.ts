import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';
import { cleanMultiline, cleanText, safeContentUrl, safeDownloadUrl } from '@/lib/security';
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

  const contentTitle = cleanText(body?.contentTitle, 80);
  const contentBody = cleanMultiline(body?.contentBody, 8000);
  const url = body?.contentUrl ? safeContentUrl(body.contentUrl) : null;
  if (body?.contentUrl && !url) {
    return NextResponse.json({ error: 'El enlace debe ser https de YouTube, Vimeo, Drive, Docs o Zoom.' }, { status: 400 });
  }
  const downloadUrl = body?.contentDownloadUrl ? safeDownloadUrl(body.contentDownloadUrl) : null;
  if (body?.contentDownloadUrl && !downloadUrl) {
    return NextResponse.json({ error: 'El enlace de descarga debe ser https de Drive, Docs, Dropbox o OneDrive.' }, { status: 400 });
  }

  const mod = await prisma.module.create({
    data: { courseId, title, goal, sortOrder: Number(body?.sortOrder) || 1 },
  });

  if (contentTitle && contentBody) {
    await prisma.content.create({
      data: {
        moduleId: mod.id,
        title: contentTitle,
        body: contentBody,
        kind: downloadUrl ? 'PDF' : url ? 'LINK' : 'ARTICLE',
        url,
        downloadUrl,
        sortOrder: 1,
      },
    });
  }

  await writeAudit('module.create', title, gate.admin.id);
  return NextResponse.json({ module: mod }, { status: 201 });
}
