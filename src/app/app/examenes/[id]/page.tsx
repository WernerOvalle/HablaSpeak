import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { canAccessCourse } from '@/lib/access';
import { ExamForm } from '@/components/ExamForm';
import { FoldPanel } from '@/components/FoldPanel';
import { NotesPad } from '@/components/NotesPad';

export default async function TakeExamPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const { id } = await params;
  const exam = await prisma.exam.findUnique({
    where: { id },
    include: { course: true, questions: { orderBy: { sortOrder: 'asc' } } },
  });
  if (!exam || exam.status !== 'PUBLISHED') notFound();
  if (!canAccessCourse(user)) return <p>Tu membresía está inactiva. Habla con administración.</p>;

  const attempts = await prisma.examAttempt.count({ where: { examId: exam.id, userId: user.id } });

  return (
    <main className="page-stack">
      <div>
        <h1>{exam.title}</h1>
        <p className="muted">{exam.instructions}</p>
        <p>Intentos usados: {attempts} de 3</p>
      </div>
      <FoldPanel title="Examen" open>
        {attempts >= 3 ? (
          <p>Ya usaste los 3 intentos. Repasa el temario con tu tutor.</p>
        ) : (
          <ExamForm
            examId={exam.id}
            questions={exam.questions.map((question) => ({
              id: question.id,
              prompt: question.prompt,
              kind: question.kind,
              options: Array.isArray(question.options) ? question.options.map(String) : [],
            }))}
          />
        )}
      </FoldPanel>
      {user.role === 'STUDENT' ? (
        <FoldPanel title="Notas de este examen" hint="Solo este navegador">
          <NotesPad userId={user.id} place={`examen:${exam.id}`} placeLabel={`Examen · ${exam.title}`} />
        </FoldPanel>
      ) : null}
    </main>
  );
}
