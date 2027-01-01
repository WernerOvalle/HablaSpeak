import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';
import { hashPassword, passwordIssues } from '@/lib/password';
import { writeAudit } from '@/lib/audit';
import { clientIp, rateLimit, tooMany } from '@/lib/security';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const gate = await guardAdmin(req);
  if (gate.error || !gate.admin) return gate.error;

  const limited = rateLimit(`admin-password:${gate.admin.id}`, 20, 15 * 60 * 1000);
  if (!limited.ok) return tooMany(limited.retryAfter);

  const { id } = await params;
  const target = await prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, role: true },
  });
  if (!target) return NextResponse.json({ error: 'No se encontró ese usuario.' }, { status: 404 });
  if (target.role !== 'STUDENT') {
    return NextResponse.json({ error: 'Solo se puede restablecer la contraseña de un alumno.' }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const password = typeof body?.password === 'string' ? body.password : '';
  const confirmPassword = typeof body?.confirmPassword === 'string' ? body.confirmPassword : '';
  const issues = passwordIssues(password);
  if (issues.length) return NextResponse.json({ error: issues[0] }, { status: 400 });
  if (password !== confirmPassword) {
    return NextResponse.json({ error: 'Las contraseñas no coinciden.' }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: target.id },
    data: {
      hashedPassword: hashPassword(password),
      failedLogins: 0,
      lockedUntil: null,
    },
  });
  await writeAudit('password.reset', target.email, gate.admin.id, clientIp(req));
  return NextResponse.json({ ok: true });
}
