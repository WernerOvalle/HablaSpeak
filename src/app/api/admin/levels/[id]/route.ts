import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';
import { cleanText } from '@/lib/security';
import { writeAudit } from '@/lib/audit';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const gate = await guardAdmin(req);
  if (gate.error || !gate.admin) return gate.error;
  const { id } = await params;
  const current = await prisma.level.findUnique({ where: { id } });
  if (!current) return NextResponse.json({ error: 'No se encontró ese nivel.' }, { status: 404 });

  const body = await req.json().catch(() => null);
  if (body?.direction === 'up' || body?.direction === 'down') {
    const neighbor = await prisma.level.findFirst({
      where: body.direction === 'up'
        ? { sortOrder: { lt: current.sortOrder } }
        : { sortOrder: { gt: current.sortOrder } },
      orderBy: { sortOrder: body.direction === 'up' ? 'desc' : 'asc' },
    });
    if (!neighbor) return NextResponse.json({ level: current });
    await prisma.$transaction([
      prisma.level.update({ where: { id: current.id }, data: { sortOrder: neighbor.sortOrder } }),
      prisma.level.update({ where: { id: neighbor.id }, data: { sortOrder: current.sortOrder } }),
    ]);
    await writeAudit('level.reorder', current.name, gate.admin.id);
    return NextResponse.json({ ok: true });
  }

  const name = cleanText(body?.name, 40);
  if (!name) return NextResponse.json({ error: 'Escribe el nombre del nivel.' }, { status: 400 });
  const clash = await prisma.level.findFirst({
    where: { name: { equals: name, mode: 'insensitive' }, NOT: { id } },
  });
  if (clash) return NextResponse.json({ error: 'Ese nivel ya existe.' }, { status: 409 });

  const level = await prisma.$transaction(async (tx) => {
    const updated = await tx.level.update({ where: { id }, data: { name } });
    await tx.user.updateMany({ where: { level: current.name }, data: { level: name } });
    await tx.course.updateMany({ where: { level: current.name }, data: { level: name } });
    return updated;
  });
  await writeAudit('level.rename', `${current.name} → ${level.name}`, gate.admin.id);
  return NextResponse.json({ level });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const gate = await guardAdmin(req);
  if (gate.error || !gate.admin) return gate.error;
  const { id } = await params;
  const current = await prisma.level.findUnique({ where: { id } });
  if (!current) return NextResponse.json({ error: 'No se encontró ese nivel.' }, { status: 404 });

  const [students, courses, total] = await Promise.all([
    prisma.user.count({ where: { role: 'STUDENT', level: current.name } }),
    prisma.course.count({ where: { level: current.name } }),
    prisma.level.count(),
  ]);
  if (total <= 1) return NextResponse.json({ error: 'Debe quedar al menos un nivel.' }, { status: 400 });
  if (students || courses) {
    return NextResponse.json({ error: 'Mueve primero a los alumnos y cursos de este nivel.' }, { status: 400 });
  }

  await prisma.level.delete({ where: { id } });
  await writeAudit('level.delete', current.name, gate.admin.id);
  return NextResponse.json({ ok: true });
}
