import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { NotesExport } from '@/components/NotesExport';
import { FoldPanel } from '@/components/FoldPanel';

export default async function NotesPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  if (user.role !== 'STUDENT') redirect('/app');

  return (
    <main className="page-stack">
      <div>
        <h1>Tus notas</h1>
        <p className="muted">Aquí se juntan las notas de estudio que escribiste en el campus.</p>
      </div>
      <FoldPanel title="Exportar y revisar" hint="Solo este navegador" open>
        <NotesExport userId={user.id} />
      </FoldPanel>
    </main>
  );
}
