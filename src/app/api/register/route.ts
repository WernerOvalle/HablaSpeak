import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, passwordIssues } from '@/lib/password';
import { assertSameOrigin, cleanText, clientIp, normalizeEmail, rateLimit, rejectCrossOrigin, tooMany } from '@/lib/security';
import { writeAudit } from '@/lib/audit';

export async function POST(req: Request) {
  if (!assertSameOrigin(req)) return rejectCrossOrigin();
  const ip = clientIp(req);
  const limited = rateLimit(`register:${ip}`, 8, 15 * 60 * 1000);
  if (!limited.ok) return tooMany(limited.retryAfter);

  const body = await req.json().catch(() => null);
  const name = cleanText(body?.name, 80);
  const email = normalizeEmail(body?.email);
  const password = typeof body?.password === 'string' ? body.password : '';
  const confirm = typeof body?.confirmPassword === 'string' ? body.confirmPassword : '';

  if (!name || !email) return NextResponse.json({ error: 'Nombre y correo válidos son obligatorios.' }, { status: 400 });
  const issues = passwordIssues(password);
  if (issues.length) return NextResponse.json({ error: issues[0] }, { status: 400 });
  if (password !== confirm) return NextResponse.json({ error: 'Las contraseñas no coinciden.' }, { status: 400 });

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return NextResponse.json({ error: 'Ese correo ya está registrado.' }, { status: 409 });

  const ends = new Date();
  ends.setDate(ends.getDate() + 7);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      hashedPassword: hashPassword(password),
      membership: 'TRIAL',
      membershipEndsAt: ends,
    },
    select: { id: true, email: true },
  });

  const trialCourse = await prisma.course.findFirst({ where: { published: true, minMembership: 'TRIAL' }, orderBy: { sortOrder: 'asc' } });
  if (trialCourse) {
    await prisma.enrollment.create({ data: { userId: user.id, courseId: trialCourse.id } });
  }

  await writeAudit('register', email, user.id, ip);
  return NextResponse.json({ ok: true }, { status: 201 });
}
