import { prisma } from '@/lib/prisma';
import { ExamAdminForm } from '@/components/AdminForms';

export default async function AdminExamsPage() {
  const [courses, exams] = await Promise.all([
    prisma.course.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.exam.findMany({ include: { course: true, questions: true }, orderBy: { createdAt: 'desc' } }),
  ]);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <ExamAdminForm courses={courses.map((course) => ({ id: course.id, title: course.title }))} />
      {exams.map((exam) => (
        <article key={exam.id} className="card" style={{ padding: 16 }}>
          <strong>{exam.title}</strong>
          <p className="muted">{exam.course.title} · {exam.questions.length} pregunta(s) · {exam.status}</p>
        </article>
      ))}
    </div>
  );
}
