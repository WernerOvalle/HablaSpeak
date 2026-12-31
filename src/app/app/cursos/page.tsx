import Link from 'next/link';
import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { canAccessMembership } from '@/lib/access';

export default async function CoursesPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const courses = await prisma.course.findMany({
    where: { published: true },
    orderBy: { sortOrder: 'asc' },
    include: { modules: true },
  });

  return (
    <main>
      <h1>Cursos</h1>
      <div className="cards-2">
        {courses.map((course) => {
          const open = canAccessMembership(user, course.minMembership);
          return (
            <article key={course.id} className="card" style={{ padding: 18 }}>
              <span className="chip">{course.level}</span>
              <h2>{course.title}</h2>
              <p className="muted">{course.summary}</p>
              <p>{course.modules.length} módulos · {course.weeks} semanas</p>
              {open ? (
                <Link href={`/app/cursos/${course.slug}`} className="btn btn-primary">Abrir temario</Link>
              ) : (
                <p>Disponible desde membresía {course.minMembership}.</p>
              )}
            </article>
          );
        })}
      </div>
    </main>
  );
}
