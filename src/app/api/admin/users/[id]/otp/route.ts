import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';
import { clearOtp } from '@/lib/otp-account';
import { writeAudit } from '@/lib/audit';
import { clientIp, rateLimit, tooMany } from '@/lib/security';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const gate = await guardAdmin(req);
  if (gate.error || !gate.admin) return gate.error;

  const limited = rateLimit(`admin-otp:${gate.admin.id}`, 20, 15 * 60 * 1000);
  if (!limited.ok) return tooMany(limited.retryAfter);

  const { id } = await params;
  if (id === gate.admin.id) {
    return NextResponse.json({ error: 'Desactiva tu propio código OTP desde tu cuenta.' }, { status: 400 });
  }

  const target = await prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, totpEnabled: true },
  });
  if (!target) return NextResponse.json({ error: 'No se encontró ese usuario.' }, { status: 404 });
  if (!target.totpEnabled) {
    return NextResponse.json({ error: 'Esa cuenta no tiene el código OTP activo.' }, { status: 400 });
  }

  await clearOtp(target.id);
  await writeAudit('otp.disable.admin', target.email, gate.admin.id, clientIp(req));
  return NextResponse.json({ ok: true });
}
