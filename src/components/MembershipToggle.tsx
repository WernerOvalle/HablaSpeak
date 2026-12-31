'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function MembershipToggle({ userId, active }: { userId: string; active: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function toggle() {
    setBusy(true);
    setError('');
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !active }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || 'No se pudo actualizar la membresía.');
      return;
    }
    router.refresh();
  }

  return (
    <div style={{ display: 'grid', gap: 6, justifyItems: 'start' }}>
      <button className={active ? 'btn btn-ghost' : 'btn btn-primary'} type="button" onClick={toggle} disabled={busy}>
        {busy ? 'Guardando…' : active ? 'Desactivar membresía' : 'Activar membresía'}
      </button>
      {error ? <p style={{ color: 'var(--danger)' }}>{error}</p> : null}
    </div>
  );
}
