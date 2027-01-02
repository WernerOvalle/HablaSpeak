import Link from 'next/link';
import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { canAccessCourse } from '@/lib/access';
import { groupByLevelPreferred, normalizeLevel } from '@/lib/levels';
import { listLevelNames } from '@/lib/level-catalog';
import { FoldPanel } from '@/components/FoldPanel';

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
    <main className="page-stack">
      <div>
        <h1>Cursos</h1>
        <p className="muted">Tu nivel: {studentLevel}. Abre cada nivel para ver sus cursos.</p>
      </div>
      {groups.map((group) => (
        <FoldPanel
          key={group.level}
          title={group.level === studentLevel ? `Tu nivel · ${group.level}` : group.level}
          hint={`${group.items.length} curso(s)`}
          open={group.level === studentLevel}
        >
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
        </FoldPanel>
      ))}
    </main>
  );
}
