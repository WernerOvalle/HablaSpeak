import Link from 'next/link';
import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { canAccessCourse } from '@/lib/access';
import { groupByLevelPreferred, normalizeLevel } from '@/lib/levels';
import { listLevelNames } from '@/lib/level-catalog';

export default async function ExamsPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const exams = await prisma.exam.findMany({
    where: { status: 'PUBLISHED', course: { published: true } },
    include: { course: true, attempts: { where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 1 } },
    orderBy: { createdAt: 'asc' },
  });
  const visible = exams.filter(() => canAccessCourse(user));
  const levelNames = await listLevelNames();
  const studentLevel = normalizeLevel(user.level, levelNames);
  const groups = groupByLevelPreferred(visible, (exam) => exam.course.level, studentLevel, levelNames);

  return (
    <main style={{ display: 'grid', gap: 16 }}>
      <div>
        <h1>Exámenes</h1>
        <p className="muted">Tu nivel: {studentLevel}. Los exámenes siguen el nivel de cada curso.</p>
      </div>
      {groups.map((group) => (
        <section key={group.level} className="level-stack">
          <div className="level-head">
            <h2>{group.level === studentLevel ? `Tu nivel · ${group.level}` : group.level}</h2>
            <span className="chip">{group.items.length}</span>
          </div>
          {group.items.map((exam) => (
            <Link key={exam.id} href={`/app/examenes/${exam.id}`} className="card" style={{ padding: 18 }}>
              <h2 style={{ margin: 0 }}>{exam.title}</h2>
              <p className="muted">{normalizeLevel(exam.course.level, levelNames)} · {exam.course.title} · mínimo {exam.passScore}%</p>
              {exam.attempts[0] ? <p>Último resultado: {exam.attempts[0].score}%</p> : <p>Sin intentos todavía</p>}
            </Link>
          ))}
        </section>
      ))}
    </main>
  );
}
