import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';
import { canAccessCourse } from '@/lib/access';
import { tutorReply } from '@/lib/tutor';
import { assertSameOrigin, cleanText, rejectCrossOrigin } from '@/lib/security';

const prompts: Record<string, string> = {
  opening: 'Hello. What is your name, and where are you from?',
  billing: 'Can you help me, please? I do not understand this word.',
  interview: 'What do you usually do after class?',
  email: 'Write a short message to a friend to meet on Saturday at 3 p.m.',
  sales: 'You are in a store. Ask for the price and if they have another color.',
};

export async function POST(req: Request) {
  if (!assertSameOrigin(req)) return rejectCrossOrigin();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  if (!canAccessCourse(user)) {
    return NextResponse.json({ error: 'Tu membresía está inactiva.' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const scenario = typeof body?.scenario === 'string' ? body.scenario : '';
  const answer = cleanText(body?.answer, 800);
  if (!prompts[scenario] || !answer) {
    return NextResponse.json({ error: 'Elige un escenario y escribe tu respuesta.' }, { status: 400 });
  }

  const result = await tutorReply([], `Escenario: ${prompts[scenario]}\nRespuesta del alumno: ${answer}\nCorrige la respuesta para practicar inglés general.`, user.id);
  await prisma.practiceSession.create({
    data: { userId: user.id, scenario, transcript: { answer }, feedback: result.answer },
  });
  return NextResponse.json({ feedback: result.answer });
}
