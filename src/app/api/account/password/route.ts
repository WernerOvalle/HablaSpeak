import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';
import { hashPassword, passwordIssues, verifyPassword } from '@/lib/password';
import { assertSameOrigin, clientIp, rateLimit, rejectCrossOrigin, tooMany } from '@/lib/security';
import { writeAudit } from '@/lib/audit';
import { consumeTotp } from '@/lib/otp-account';

export async function POST(req: Request) {
  if (!assertSameOrigin(req)) return rejectCrossOrigin();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  const limited = rateLimit(`password:${user.id}`, 8, 15 * 60 * 1000);
  if (!limited.ok) return tooMany(limited.retryAfter);

  const body = await req.json().catch(() => null);
  const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
  const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';
  const confirmPassword = typeof body?.confirmPassword === 'string' ? body.confirmPassword : '';
  const otp = typeof body?.otp === 'string' ? body.otp : '';

  if (!verifyPassword(currentPassword, user.hashedPassword)) {
    return NextResponse.json({ error: 'La contraseña actual no es correcta.' }, { status: 400 });
  }
  if (user.totpEnabled) {
    const counter = consumeTotp(user.totpSecret, otp, user.totpLastCounter);
    if (counter === null) return NextResponse.json({ error: 'El código OTP no es válido.' }, { status: 400 });
    await prisma.user.update({ where: { id: user.id }, data: { totpLastCounter: counter } });
  }
  const issues = passwordIssues(newPassword);
  if (issues.length) return NextResponse.json({ error: issues[0] }, { status: 400 });
  if (newPassword !== confirmPassword) {
    return NextResponse.json({ error: 'Las contraseñas nuevas no coinciden.' }, { status: 400 });
  }
  if (currentPassword === newPassword) {
    return NextResponse.json({ error: 'La contraseña nueva debe ser distinta.' }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { hashedPassword: hashPassword(newPassword) },
  });
  await writeAudit('password.change', user.email, user.id, clientIp(req));
  return NextResponse.json({ ok: true });
}
