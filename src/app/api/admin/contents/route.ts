import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';
import { cleanMultiline, cleanText, safeContentUrl, safeDownloadUrl } from '@/lib/security';
import { writeAudit } from '@/lib/audit';

export async function POST(req: Request) {
  const gate = await guardAdmin(req);
  if (gate.error || !gate.admin) return gate.error;
  const body = await req.json().catch(() => null);
  const moduleId = typeof body?.moduleId === 'string' ? body.moduleId : '';
  const title = cleanText(body?.title, 80);
  const lessonBody = cleanMultiline(body?.body, 8000);
  if (!moduleId || !title || !lessonBody) {
    return NextResponse.json({ error: 'Módulo, título y contenido son obligatorios.' }, { status: 400 });
  }

  const mod = await prisma.module.findUnique({ where: { id: moduleId } });
  if (!mod) return NextResponse.json({ error: 'Módulo no encontrado' }, { status: 404 });

  const url = body?.url ? safeContentUrl(body.url) : null;
  if (body?.url && !url) {
    return NextResponse.json({ error: 'El enlace debe ser https de YouTube, Vimeo, Drive, Docs o Zoom.' }, { status: 400 });
  }
  const downloadUrl = body?.downloadUrl ? safeDownloadUrl(body.downloadUrl) : null;
  if (body?.downloadUrl && !downloadUrl) {
    return NextResponse.json({ error: 'El enlace de descarga debe ser https de Drive, Docs, Dropbox o OneDrive.' }, { status: 400 });
  }

  const count = await prisma.content.count({ where: { moduleId } });
  const content = await prisma.content.create({
    data: {
      moduleId,
      title,
      body: lessonBody,
      kind: downloadUrl ? 'PDF' : url ? 'LINK' : 'ARTICLE',
      url,
      downloadUrl,
      sortOrder: count + 1,
    },
  });
  await writeAudit('content.create', title, gate.admin.id);
  return NextResponse.json({ content }, { status: 201 });
}
