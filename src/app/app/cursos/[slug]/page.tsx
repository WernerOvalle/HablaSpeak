import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { canAccessCourse } from '@/lib/access';
import { contentKindLabel } from '@/lib/content-label';
import { normalizeLevel } from '@/lib/levels';
import { listLevelNames } from '@/lib/level-catalog';
import { FoldPanel } from '@/components/FoldPanel';
import { NotesPad } from '@/components/NotesPad';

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
  const downloads = course.modules.flatMap((mod) => mod.contents.filter((content) => content.downloadUrl));

  return (
    <main className="page-stack">
      <section className="card" style={{ padding: 18 }}>
        <span className="chip">{normalizeLevel(course.level, await listLevelNames())}</span>
        <h1>{course.title}</h1>
        <p className="muted">{course.summary}</p>
      </section>
      {course.modules.map((mod, index) => (
        <FoldPanel key={mod.id} title={mod.title} hint={`${mod.contents.length} lección(es)`} open={index === 0}>
          <p className="muted">{mod.goal}</p>
          {mod.contents.map((content) => (
            <p key={content.id}>
              <Link href={`/app/contenido/${content.id}`}>
                {doneIds.has(content.id) ? '✓ ' : ''}{content.title}
              </Link>
              <span className="muted"> · {contentKindLabel(content.kind)}</span>
              {content.downloadUrl ? <span className="muted"> · material para descargar</span> : null}
            </p>
          ))}
        </FoldPanel>
      ))}
      {downloads.length ? (
        <FoldPanel title="Material para descargar" hint={`${downloads.length}`} open>
          <p className="muted">Estos archivos están fuera del campus. El enlace abre Drive, Dropbox u otro servicio de la academia.</p>
          {downloads.map((content) => (
            <p key={content.id}>
              <a className="btn btn-ghost" href={content.downloadUrl || '#'} target="_blank" rel="noopener noreferrer">
                Descargar {content.title}
              </a>
            </p>
          ))}
        </FoldPanel>
      ) : null}
      {course.exams.length ? (
        <FoldPanel title="Exámenes del curso" hint={`${course.exams.length}`}>
          {course.exams.map((exam) => (
            <Link key={exam.id} href={`/app/examenes/${exam.id}`} className="btn btn-accent">Rendir {exam.title}</Link>
          ))}
        </FoldPanel>
      ) : null}
      {user.role === 'STUDENT' ? (
        <FoldPanel title="Notas de este curso" hint="Solo este navegador">
          <NotesPad userId={user.id} place={`curso:${course.slug}`} placeLabel={`Curso · ${course.title}`} />
        </FoldPanel>
      ) : null}
    </main>
  );
}
