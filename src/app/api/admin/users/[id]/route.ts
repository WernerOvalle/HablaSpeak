import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';
import { writeAudit } from '@/lib/audit';
import { findCatalogLevel } from '@/lib/level-catalog';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const gate = await guardAdmin(req);
  if (gate.error || !gate.admin) return gate.error;
  const { id } = await params;
  if (id === gate.admin.id) return NextResponse.json({ error: 'No puedes cambiar tu propia membresía.' }, { status: 400 });

  const target = await prisma.user.findUnique({
    where: { id },
    select: { id: true, role: true },
  });
  if (!target) return NextResponse.json({ error: 'No se encontró ese usuario.' }, { status: 404 });
  if (target.role !== 'STUDENT') {
    return NextResponse.json({ error: 'Solo se puede cambiar la membresía de un alumno.' }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const data: { active?: boolean; level?: string } = {};
  if (typeof body?.active === 'boolean') data.active = body.active;
  if (body?.level !== undefined) {
    const catalogLevel = await findCatalogLevel(body.level);
    if (!catalogLevel) return NextResponse.json({ error: 'Elige un nivel del catálogo.' }, { status: 400 });
    data.level = catalogLevel.name;
  }
  if (typeof data.active !== 'boolean' && !data.level) {
    return NextResponse.json({ error: 'Indica la membresía o el nivel del alumno.' }, { status: 400 });
  }

  const user = await prisma.user.update({
    where: { id: target.id },
    data,
    select: { id: true, email: true, active: true, level: true },
  });
  if (typeof data.active === 'boolean') {
    await writeAudit(user.active ? 'membership.activate' : 'membership.deactivate', user.email, gate.admin.id);
  }
  if (data.level) await writeAudit('student.level', `${user.email} · ${user.level}`, gate.admin.id);
  return NextResponse.json({ user });
}
