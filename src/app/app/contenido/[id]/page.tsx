import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { canAccessCourse } from '@/lib/access';
import { CompleteButton } from '@/components/CompleteButton';
import { contentKindLabel } from '@/lib/content-label';

export default async function ContentPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const { id } = await params;
  const content = await prisma.content.findUnique({
    where: { id },
    include: { module: { include: { course: true } } },
  });
  if (!content || !content.module.course.published) notFound();
  if (!canAccessCourse(user)) {
    return <p>No tienes acceso a este contenido.</p>;
  }
  const done = await prisma.contentProgress.findUnique({
    where: { userId_contentId: { userId: user.id, contentId: content.id } },
  });

  return (
    <main className="card" style={{ padding: 22 }}>
      <span className="chip">{contentKindLabel(content.kind)}</span>
      <h1>{content.title}</h1>
      <p className="muted">{content.module.course.title} · {content.module.title}</p>
      <p style={{ whiteSpace: 'pre-wrap' }}>{content.body}</p>
      {content.url ? (
        <p>
          <a className="btn btn-ghost" href={content.url} target="_blank" rel="noopener noreferrer">
            Abrir material
          </a>
        </p>
      ) : null}
      <CompleteButton contentId={content.id} done={Boolean(done)} />
    </main>
  );
}
