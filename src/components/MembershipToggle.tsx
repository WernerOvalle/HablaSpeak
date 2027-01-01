'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { notifyError, notifyOk } from '@/lib/notify';

export function MembershipToggle({ userId, active }: { userId: string; active: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !active }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      notifyError('No se pudo actualizar la membresía', data.error || 'Inténtalo de nuevo.');
      return;
    }
    notifyOk(active ? 'Membresía desactivada' : 'Membresía activada');
    router.refresh();
  }

  return (
    <button className={active ? 'btn btn-ghost' : 'btn btn-primary'} type="button" onClick={toggle} disabled={busy}>
      {busy ? 'Guardando…' : active ? 'Desactivar membresía' : 'Activar membresía'}
    </button>
  );
}
