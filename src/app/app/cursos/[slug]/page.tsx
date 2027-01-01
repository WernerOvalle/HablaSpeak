import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { canAccessCourse } from '@/lib/access';
import { contentKindLabel } from '@/lib/content-label';
import { normalizeLevel } from '@/lib/levels';
import { listLevelNames } from '@/lib/level-catalog';

export default async function CourseDetail({ params }: { params: Promise<{ slug: string }> }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const { slug } = await params;
  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      modules: {
        orderBy: { sortOrder: 'asc' },
        include: { contents: { orderBy: { sortOrder: 'asc' } } },
      },
      exams: { where: { status: 'PUBLISHED' } },
    },
  });
  if (!course || !course.published) notFound();
  if (!canAccessCourse(user)) {
    return <p>Tu membresía está inactiva. Habla con administración.</p>;
  }

  const done = await prisma.contentProgress.findMany({
    where: { userId: user.id, content: { module: { courseId: course.id } } },
    select: { contentId: true },
  });
  const doneIds = new Set(done.map((item) => item.contentId));

  return (
    <main style={{ display: 'grid', gap: 16 }}>
      <section>
        <span className="chip">{normalizeLevel(course.level, await listLevelNames())}</span>
        <h1>{course.title}</h1>
        <p className="muted">{course.summary}</p>
      </section>
      {course.modules.map((mod) => (
        <section key={mod.id} className="card" style={{ padding: 18 }}>
          <h2 style={{ marginTop: 0 }}>{mod.title}</h2>
          <p className="muted">{mod.goal}</p>
          {mod.contents.map((content) => (
            <p key={content.id}>
              <Link href={`/app/contenido/${content.id}`}>
                {doneIds.has(content.id) ? '✓ ' : ''}{content.title}
              </Link>
              <span className="muted"> · {contentKindLabel(content.kind)}</span>
            </p>
          ))}
        </section>
      ))}
      {course.exams.map((exam) => (
        <Link key={exam.id} href={`/app/examenes/${exam.id}`} className="btn btn-accent">Rendir {exam.title}</Link>
      ))}
    </main>
  );
}
