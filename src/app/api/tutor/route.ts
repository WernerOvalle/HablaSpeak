import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';
import { accountActive } from '@/lib/access';
import { tutorReply } from '@/lib/tutor';
import { assertSameOrigin, cleanText, dayKey, rateLimit, rejectCrossOrigin, tooMany } from '@/lib/security';

export async function POST(req: Request) {
  if (!assertSameOrigin(req)) return rejectCrossOrigin();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  if (!accountActive(user)) return NextResponse.json({ error: 'Tu membresía está inactiva.' }, { status: 403 });

  const limited = rateLimit(`tutor:${user.id}`, 20, 10 * 60 * 1000);
  if (!limited.ok) return tooMany(limited.retryAfter);

  const body = await req.json().catch(() => null);
  const question = cleanText(body?.question, 800);
  if (!question) return NextResponse.json({ error: 'Escribe una pregunta más corta y clara.' }, { status: 400 });

  const limit = Number(process.env.DAILY_AI_LIMIT || 40);
  const key = dayKey();
  const usage = await prisma.dailyAiUsage.upsert({
    where: { userId_dayKey: { userId: user.id, dayKey: key } },
    update: {},
    create: { userId: user.id, dayKey: key, count: 0 },
  });
  if (usage.count >= limit) {
    return NextResponse.json({ error: 'Llegaste al límite de hoy. Sigue mañana.' }, { status: 429 });
  }

  const history = await prisma.tutorMessage.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 8,
  });

  const result = await tutorReply(
    history.reverse().map((item) => ({ role: item.role === 'assistant' ? 'assistant' : 'user', content: item.content })),
    question,
    user.id
  );

  await prisma.$transaction([
    prisma.tutorMessage.create({ data: { userId: user.id, role: 'user', content: question } }),
    prisma.tutorMessage.create({ data: { userId: user.id, role: 'assistant', content: result.answer.slice(0, 4000) } }),
    prisma.dailyAiUsage.update({
      where: { userId_dayKey: { userId: user.id, dayKey: key } },
      data: { count: { increment: 1 } },
    }),
  ]);

  return NextResponse.json({ answer: result.answer, toolsUsed: result.toolsUsed, mode: result.mode });
}
