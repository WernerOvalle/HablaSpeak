import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';
import { cleanText } from '@/lib/security';
import { writeAudit } from '@/lib/audit';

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
  const prompt = cleanText(body?.prompt, 240);
  const options = Array.isArray(body?.options) ? body.options.map((item: unknown) => cleanText(item, 120)).filter(Boolean) : [];
  const correct = cleanText(body?.correct, 120);
  const explanation = cleanText(body?.explanation, 240) || 'Revisa el temario de este módulo.';
  if (!courseId || !title || !instructions || !prompt || options.length < 2 || !correct || !options.includes(correct)) {
    return NextResponse.json({ error: 'Completa el examen y marca una respuesta correcta que esté en las opciones.' }, { status: 400 });
  }

  const exam = await prisma.exam.create({
    data: {
      courseId,
      title,
      instructions,
      passScore: Number(body?.passScore) || 70,
      questions: {
        create: { prompt, options, correct, explanation, sortOrder: 1 },
      },
    },
  });
  await writeAudit('exam.create', title, gate.admin.id);
  return NextResponse.json({ exam }, { status: 201 });
}
