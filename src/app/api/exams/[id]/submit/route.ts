import { NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';
import { canAccessMembership } from '@/lib/access';
import { assertSameOrigin, rateLimit, rejectCrossOrigin, tooMany } from '@/lib/security';
import { courseProgress } from '@/lib/progress';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!assertSameOrigin(req)) return rejectCrossOrigin();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const limited = rateLimit(`exam:${user.id}`, 10, 10 * 60 * 1000);
  if (!limited.ok) return tooMany(limited.retryAfter);

  const { id } = await params;
  const exam = await prisma.exam.findUnique({
    where: { id },
    include: { course: true, questions: true },
  });
  if (!exam || exam.status !== 'PUBLISHED' || !canAccessMembership(user, exam.course.minMembership)) {
    return NextResponse.json({ error: 'Examen no disponible' }, { status: 404 });
  }

  const attempts = await prisma.examAttempt.count({ where: { examId: exam.id, userId: user.id } });
  if (attempts >= 3) return NextResponse.json({ error: 'Ya usaste los 3 intentos.' }, { status: 409 });

  const body = await req.json().catch(() => null);
  const answers = body?.answers && typeof body.answers === 'object' ? body.answers as Record<string, string> : {};

  let correctCount = 0;
  const review = exam.questions.map((question) => {
    const chosen = typeof answers[question.id] === 'string' ? answers[question.id] : '';
    const expected = typeof question.correct === 'string' ? question.correct : '';
    const ok = chosen === expected;
    if (ok) correctCount += 1;
    return { prompt: question.prompt, explanation: question.explanation, ok };
  });

  const score = exam.questions.length ? Math.round((correctCount / exam.questions.length) * 100) : 0;
  const passed = score >= exam.passScore;

  await prisma.examAttempt.create({
    data: { examId: exam.id, userId: user.id, score, passed, answers },
  });

  if (passed && user.membership === 'GOLD') {
    const progress = await courseProgress(user.id, exam.courseId);
    if (progress >= 80) {
      await prisma.certificate.upsert({
        where: { userId_courseId: { userId: user.id, courseId: exam.courseId } },
        update: {},
        create: {
          userId: user.id,
          courseId: exam.courseId,
          code: `HC-${randomBytes(4).toString('hex').toUpperCase()}`,
        },
      });
    }
  }

  return NextResponse.json({ score, passed, review });
}
