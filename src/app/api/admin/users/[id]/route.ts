import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';
import { writeAudit } from '@/lib/audit';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const gate = await guardAdmin(req);
  if (gate.error || !gate.admin) return gate.error;
  const { id } = await params;
  if (id === gate.admin.id) return NextResponse.json({ error: 'No puedes pausar tu propia cuenta.' }, { status: 400 });

  const body = await req.json().catch(() => null);
  const data: { active?: boolean; membership?: 'TRIAL' | 'VIP' | 'SILVER' | 'GOLD' } = {};
  if (typeof body?.active === 'boolean') data.active = body.active;
  if (['TRIAL', 'VIP', 'SILVER', 'GOLD'].includes(body?.membership)) data.membership = body.membership;

  const user = await prisma.user.update({
    where: { id },
    data,
    select: { id: true, email: true, active: true, membership: true },
  });
  await writeAudit('user.update', user.email, gate.admin.id);
  return NextResponse.json({ user });
}
