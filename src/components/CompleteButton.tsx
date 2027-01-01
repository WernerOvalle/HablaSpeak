'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function CompleteButton({ contentId, done }: { contentId: string; done: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function mark() {
    setBusy(true);
    await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contentId }),
    });
    setBusy(false);
    router.refresh();
  }

  if (done) return <p><strong>Contenido completado.</strong></p>;
  return (
    <button className="btn btn-primary" type="button" onClick={mark} disabled={busy}>
      {busy ? 'Guardando…' : 'Marcar como estudiado'}
    </button>
  );
}
