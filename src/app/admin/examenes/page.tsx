import { prisma } from '@/lib/prisma';
import { ExamAdminForm } from '@/components/AdminForms';
import { groupByLevel, normalizeLevel } from '@/lib/levels';
import { listLevelNames } from '@/lib/level-catalog';
import { examKindLabel } from '@/lib/exam-grade';

export default async function AdminExamsPage() {
  const [courses, exams, levelNames] = await Promise.all([
    prisma.course.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.exam.findMany({ include: { course: true, questions: true }, orderBy: { createdAt: 'desc' } }),
    listLevelNames(),
  ]);
  const groups = groupByLevel(exams, (exam) => exam.course.level, levelNames);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <ExamAdminForm courses={courses.map((course) => ({ id: course.id, title: `${normalizeLevel(course.level, levelNames)} · ${course.title}` }))} />
      {groups.map((group) => (
        <section key={group.level} className="level-stack">
          <div className="level-head">
            <h2>Exámenes · {group.level}</h2>
            <span className="chip">{group.items.length}</span>
          </div>
          {group.items.map((exam) => (
            <article key={exam.id} className="card" style={{ padding: 16 }}>
              <strong>{exam.title}</strong>
              <p className="muted">{normalizeLevel(exam.course.level, levelNames)} · {exam.course.title} · {exam.questions.length} pregunta(s) · {exam.status}</p>
              <p className="muted">{[...new Set(exam.questions.map((question) => examKindLabel(question.kind)))].join(' · ')}</p>
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}
