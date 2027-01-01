import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';
import { writeAudit } from '@/lib/audit';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const gate = await guardAdmin(req);
  if (gate.error || !gate.admin) return gate.error;
  const { id } = await params;
  if (id === gate.admin.id) return NextResponse.json({ error: 'No puedes cambiar tu propia membresía.' }, { status: 400 });

  const body = await req.json().catch(() => null);
  const data: { active?: boolean } = {};
  if (typeof body?.active === 'boolean') data.active = body.active;
  if (typeof data.active !== 'boolean') return NextResponse.json({ error: 'Indica si la membresía queda activa o inactiva.' }, { status: 400 });

  const user = await prisma.user.update({
    where: { id },
    data,
    select: { id: true, email: true, active: true },
  });
  await writeAudit(user.active ? 'membership.activate' : 'membership.deactivate', user.email, gate.admin.id);
  return NextResponse.json({ user });
}
