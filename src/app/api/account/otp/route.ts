import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/session';
import { cancelOtpSetup, confirmOtpSetup, disableOwnOtp, otpStatus, startOtpSetup } from '@/lib/otp-account';
import { assertSameOrigin, clientIp, rateLimit, rejectCrossOrigin, tooMany } from '@/lib/security';
import { writeAudit } from '@/lib/audit';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  return NextResponse.json(await otpStatus(user.id));
}

export async function POST(req: Request) {
  if (!assertSameOrigin(req)) return rejectCrossOrigin();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  const limited = rateLimit(`otp:${user.id}`, 12, 15 * 60 * 1000);
  if (!limited.ok) return tooMany(limited.retryAfter);

  const body = await req.json().catch(() => null);
  const action = typeof body?.action === 'string' ? body.action : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  const code = typeof body?.code === 'string' ? body.code : '';

  if (action === 'setup') {
    const result = await startOtpSetup(user, password);
    if ('error' in result) return NextResponse.json({ error: result.error }, { status: result.status });
    await writeAudit('otp.setup', user.email, user.id, clientIp(req));
    return NextResponse.json(result);
  }

  if (action === 'confirm') {
    const result = await confirmOtpSetup(user, code);
    if ('error' in result) return NextResponse.json({ error: result.error }, { status: result.status });
    await writeAudit('otp.enable', user.email, user.id, clientIp(req));
    return NextResponse.json({ ok: true });
  }

  if (action === 'cancel') {
    await cancelOtpSetup(user.id);
    return NextResponse.json({ ok: true });
  }

  if (action === 'disable') {
    const result = await disableOwnOtp(user, password, code);
    if ('error' in result) return NextResponse.json({ error: result.error }, { status: result.status });
    await writeAudit('otp.disable', user.email, user.id, clientIp(req));
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Acción no válida.' }, { status: 400 });
}
