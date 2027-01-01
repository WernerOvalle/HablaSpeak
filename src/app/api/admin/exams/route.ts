import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';
import { cleanText } from '@/lib/security';
import { writeAudit } from '@/lib/audit';
import { isExamQuestionKind } from '@/lib/exam-grade';

type IncomingQuestion = {
  kind?: unknown;
  prompt?: unknown;
  options?: unknown;
  correct?: unknown;
  explanation?: unknown;
};

function readQuestion(raw: IncomingQuestion, index: number) {
  const kind = isExamQuestionKind(raw.kind) ? raw.kind : 'MULTIPLE_CHOICE';
  const prompt = cleanText(raw.prompt, 240);
  const options = Array.isArray(raw.options) ? raw.options.map((item) => cleanText(item, 120)).filter(Boolean) as string[] : [];
  const correct = cleanText(raw.correct, 120);
  const explanation = cleanText(raw.explanation, 240) || 'Revisa el temario de este módulo.';
  if (!prompt || !correct) return { error: `Completa la pregunta ${index + 1}.` };
  if (kind === 'MULTIPLE_CHOICE' && (options.length < 2 || !options.includes(correct))) {
    return { error: `La pregunta ${index + 1} necesita opciones y una respuesta correcta.` };
  }
  if (kind === 'FILL_BLANK') {
    if (!prompt.includes('___')) return { error: `La pregunta ${index + 1} debe incluir ___ en el espacio vacío.` };
    if (options.length === 1 || (options.length > 0 && !options.some((item) => item.toLowerCase() === correct.split('|')[0].trim().toLowerCase()))) {
      return { error: `El banco de palabras de la pregunta ${index + 1} debe incluir la respuesta y al menos otra palabra.` };
    }
  }
  return { question: { kind, prompt, options, correct, explanation, sortOrder: index + 1 } };
}

export async function GET() {
  const gate = await guardAdmin();
  if (gate.error) return gate.error;
  const exams = await prisma.exam.findMany({ include: { course: true, questions: true }, orderBy: { createdAt: 'desc' } });
  return NextResponse.json({ exams });
}

export async function POST(req: Request) {
  const gate = await guardAdmin(req);
  if (gate.error || !gate.admin) return gate.error;
  const body = await req.json().catch(() => null);
  const courseId = typeof body?.courseId === 'string' ? body.courseId : '';
  const title = cleanText(body?.title, 80);
  const instructions = cleanText(body?.instructions, 280);
  const incoming = Array.isArray(body?.questions) ? body.questions as IncomingQuestion[] : [{
    kind: body?.kind,
    prompt: body?.prompt,
    options: body?.options,
    correct: body?.correct,
    explanation: body?.explanation,
  }];
  if (!courseId || !title || !instructions || incoming.length === 0) {
    return NextResponse.json({ error: 'Completa el curso, el título y al menos una pregunta.' }, { status: 400 });
  }

  const questions = [];
  for (const [index, item] of incoming.entries()) {
    const parsed = readQuestion(item, index);
    if (parsed.error || !parsed.question) return NextResponse.json({ error: parsed.error }, { status: 400 });
    questions.push(parsed.question);
  }

  const exam = await prisma.exam.create({
    data: {
      courseId,
      title,
      instructions,
      passScore: Number(body?.passScore) || 70,
      questions: { create: questions },
    },
  });
  await writeAudit('exam.create', title, gate.admin.id);
  return NextResponse.json({ exam }, { status: 201 });
}
