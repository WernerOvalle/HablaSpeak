import { PracticeForm } from '@/components/PracticeForm';
import { FoldPanel } from '@/components/FoldPanel';
import { NotesPad } from '@/components/NotesPad';
import { getCurrentUser } from '@/lib/session';

export default async function PracticePage() {
  const user = await getCurrentUser();
  return (
    <main className="page-stack">
      <div>
        <h1>Laboratorio de práctica</h1>
        <p className="muted">Practica situaciones de todos los días y recibe una corrección breve.</p>
      </div>
      <FoldPanel title="Práctica" open>
        <PracticeForm />
      </FoldPanel>
      {user?.role === 'STUDENT' ? (
        <FoldPanel title="Notas de práctica" hint="Solo este navegador">
          <NotesPad userId={user.id} place="practica" placeLabel="Práctica" />
        </FoldPanel>
      ) : null}
    </main>
  );
}
