import { PracticeForm } from '@/components/PracticeForm';

export default function PracticePage() {
  return (
    <main>
      <h1>Laboratorio de práctica</h1>
      <p className="muted">Practica situaciones de todos los días y recibe una corrección breve.</p>
      <PracticeForm />
    </main>
  );
}
