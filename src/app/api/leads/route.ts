import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { assertSameOrigin, cleanText, clientIp, normalizeEmail, rateLimit, rejectCrossOrigin, tooMany } from '@/lib/security';

export async function POST(req: Request) {
  if (!assertSameOrigin(req)) return rejectCrossOrigin();
  const ip = clientIp(req);
  const limited = rateLimit(`lead:${ip}`, 6, 15 * 60 * 1000);
  if (!limited.ok) return tooMany(limited.retryAfter);

  const body = await req.json().catch(() => null);
  const name = cleanText(body?.name, 80);
  const phone = cleanText(body?.phone, 20);
  const email = normalizeEmail(body?.email);
  const city = cleanText(body?.city, 60);
  const interest = cleanText(body?.interest, 40);
  if (!name || !phone || !email || !city || !interest) {
    return NextResponse.json({ error: 'Completa todos los campos.' }, { status: 400 });
  }

  await prisma.lead.create({ data: { name, phone, email, city, interest } });
  return NextResponse.json({ ok: true }, { status: 201 });
}
