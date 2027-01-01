import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';
import { writeAudit } from '@/lib/audit';
import { findCatalogLevel } from '@/lib/level-catalog';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const gate = await guardAdmin(req);
  if (gate.error || !gate.admin) return gate.error;
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const catalogLevel = await findCatalogLevel(body?.level);
  if (!catalogLevel) return NextResponse.json({ error: 'Elige un nivel del catálogo.' }, { status: 400 });

  const course = await prisma.course.findUnique({ where: { id }, select: { id: true, title: true } });
  if (!course) return NextResponse.json({ error: 'No se encontró ese curso.' }, { status: 404 });

  const updated = await prisma.course.update({
    where: { id: course.id },
    data: { level: catalogLevel.name },
    select: { id: true, title: true, level: true },
  });
  await writeAudit('course.level', `${updated.title} · ${updated.level}`, gate.admin.id);
  return NextResponse.json({ course: updated });
}
