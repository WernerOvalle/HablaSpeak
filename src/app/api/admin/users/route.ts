import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';
import { hashPassword, passwordIssues } from '@/lib/password';
import { cleanText, normalizeEmail } from '@/lib/security';
import { writeAudit } from '@/lib/audit';

export async function GET() {
  const gate = await guardAdmin();
  if (gate.error) return gate.error;
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, name: true, email: true, role: true, membership: true, active: true, createdAt: true },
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
  const membership = ['TRIAL', 'VIP', 'SILVER', 'GOLD'].includes(body?.membership) ? body.membership : 'VIP';
  if (!name || !email) return NextResponse.json({ error: 'Nombre y correo son obligatorios.' }, { status: 400 });
  if (passwordIssues(password).length) return NextResponse.json({ error: passwordIssues(password)[0] }, { status: 400 });

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return NextResponse.json({ error: 'Ese correo ya existe.' }, { status: 409 });

  const ends = new Date();
  ends.setMonth(ends.getMonth() + (membership === 'GOLD' ? 11 : membership === 'SILVER' ? 6 : membership === 'VIP' ? 3 : 1));

  const user = await prisma.user.create({
    data: { name, email, hashedPassword: hashPassword(password), membership, membershipEndsAt: ends },
    select: { id: true, email: true, name: true, membership: true },
  });
  await writeAudit('user.create', email, gate.admin.id);
  return NextResponse.json({ user }, { status: 201 });
}
