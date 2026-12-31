import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';
import { cleanText } from '@/lib/security';
import { writeAudit } from '@/lib/audit';

export async function GET() {
  const gate = await guardAdmin();
  if (gate.error) return gate.error;
  const announcements = await prisma.announcement.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json({ announcements });
}

export async function POST(req: Request) {
  const gate = await guardAdmin(req);
  if (gate.error || !gate.admin) return gate.error;
  const body = await req.json().catch(() => null);
  const title = cleanText(body?.title, 80);
  const text = cleanText(body?.body, 400);
  if (!title || !text) return NextResponse.json({ error: 'Título y aviso son obligatorios.' }, { status: 400 });
  const announcement = await prisma.announcement.create({ data: { title, body: text } });
  await writeAudit('announcement.create', title, gate.admin.id);
  return NextResponse.json({ announcement }, { status: 201 });
}
