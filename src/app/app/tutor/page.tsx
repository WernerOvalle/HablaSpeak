import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { TutorChat } from '@/components/TutorChat';
import { FoldPanel } from '@/components/FoldPanel';
import { NotesPad } from '@/components/NotesPad';

export default async function TutorPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const messages = await prisma.tutorMessage.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'asc' },
    take: 30,
  });

  return (
    <main className="page-stack">
      <div>
        <h1>Tutor personal</h1>
        <p className="muted">Habla o escribe. El tutor lee el temario de tu academia, tu progreso y tus exámenes. No reemplaza a tu coach.</p>
      </div>
      <FoldPanel title="Conversación" open>
        <TutorChat initial={messages.map((item) => ({ role: item.role, content: item.content }))} />
      </FoldPanel>
      {user.role === 'STUDENT' ? (
        <FoldPanel title="Notas del tutor" hint="Solo este navegador">
          <NotesPad userId={user.id} place="tutor" placeLabel="Tutor" />
        </FoldPanel>
      ) : null}
    </main>
  );
}
