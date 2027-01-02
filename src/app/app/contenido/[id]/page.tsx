import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { canAccessCourse } from '@/lib/access';
import { CompleteButton } from '@/components/CompleteButton';
import { contentKindLabel } from '@/lib/content-label';
import { FoldPanel } from '@/components/FoldPanel';
import { NotesPad } from '@/components/NotesPad';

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
    <main className="page-stack">
      <section className="card" style={{ padding: 22 }}>
        <span className="chip">{contentKindLabel(content.kind)}</span>
        <h1>{content.title}</h1>
        <p className="muted">{content.module.course.title} · {content.module.title}</p>
      </section>
      <FoldPanel title="Lección" open>
        <p style={{ whiteSpace: 'pre-wrap' }}>{content.body}</p>
        <CompleteButton contentId={content.id} done={Boolean(done)} />
      </FoldPanel>
      {content.url || content.downloadUrl ? (
        <FoldPanel title="Material" open>
          {content.url ? (
            <p>
              <a className="btn btn-ghost" href={content.url} target="_blank" rel="noopener noreferrer">
                Abrir clase
              </a>
            </p>
          ) : null}
          {content.downloadUrl ? (
            <p>
              <a className="btn btn-primary" href={content.downloadUrl} target="_blank" rel="noopener noreferrer">
                Descargar material
              </a>
            </p>
          ) : null}
          <p className="muted">El archivo no se guarda en el campus. El enlace abre el servicio donde la academia lo publicó.</p>
        </FoldPanel>
      ) : null}
      {user.role === 'STUDENT' ? (
        <FoldPanel title="Notas de esta lección" hint="Solo este navegador">
          <NotesPad
            userId={user.id}
            place={`leccion:${content.id}`}
            placeLabel={`Lección · ${content.module.course.title} · ${content.title}`}
          />
        </FoldPanel>
      ) : null}
    </main>
  );
}
