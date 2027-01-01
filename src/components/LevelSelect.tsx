'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { notifyError, notifyOk } from '@/lib/notify';

export function LevelSelect({ userId, level, studentName, levels }: { userId: string; level: string; studentName: string; levels: string[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onChange(next: string) {
    setBusy(true);
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ level: next }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      notifyError('No se pudo cambiar el nivel', data.error || 'Inténtalo de nuevo.');
      return;
    }
    notifyOk('Nivel actualizado', `${studentName} quedó en ${next}.`);
    router.refresh();
  }

  return (
    <label>
      <span className="label">Nivel</span>
      <select className="field" value={level} disabled={busy} onChange={(event) => onChange(event.target.value)}>
        {levels.map((item) => (
          <option key={item} value={item}>{item}</option>
        ))}
      </select>
    </label>
  );
}
