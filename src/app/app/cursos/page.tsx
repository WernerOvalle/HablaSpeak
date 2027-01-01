import Link from 'next/link';
import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { canAccessCourse } from '@/lib/access';
import { groupByLevelPreferred, normalizeLevel } from '@/lib/levels';
import { listLevelNames } from '@/lib/level-catalog';

export default async function CoursesPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const [courses, levelNames] = await Promise.all([
    prisma.course.findMany({
      where: { published: true },
      orderBy: { sortOrder: 'asc' },
      include: { modules: true },
    }),
    listLevelNames(),
  ]);
  const studentLevel = normalizeLevel(user.level, levelNames);
  const groups = groupByLevelPreferred(courses, (course) => course.level, studentLevel, levelNames);

  return (
    <main style={{ display: 'grid', gap: 16 }}>
      <div>
        <h1>Cursos</h1>
        <p className="muted">Tu nivel: {studentLevel}. Los temarios están agrupados por nivel.</p>
      </div>
      {groups.map((group) => (
        <section key={group.level} className="level-stack">
          <div className="level-head">
            <h2>{group.level === studentLevel ? `Tu nivel · ${group.level}` : group.level}</h2>
            <span className="chip">{group.items.length} curso(s)</span>
          </div>
          <div className="cards-2">
            {group.items.map((course) => (
              <article key={course.id} className="card" style={{ padding: 18 }}>
                <span className="chip">{normalizeLevel(course.level, levelNames)}</span>
                <h2>{course.title}</h2>
                <p className="muted">{course.summary}</p>
                <p>{course.modules.length} módulos</p>
                {canAccessCourse(user) ? (
                  <Link href={`/app/cursos/${course.slug}`} className="btn btn-primary">Abrir temario</Link>
                ) : (
                  <p>Tu membresía está inactiva. Habla con administración.</p>
                )}
              </article>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
