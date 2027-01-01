'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { notifyError, notifyOk } from '@/lib/notify';

export function CourseLevelSelect({ courseId, level, courseTitle, levels }: { courseId: string; level: string; courseTitle: string; levels: string[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onChange(next: string) {
    setBusy(true);
    const res = await fetch(`/api/admin/courses/${courseId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ level: next }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      notifyError('No se pudo cambiar el nivel del curso', data.error || 'Inténtalo de nuevo.');
      return;
    }
    notifyOk('Curso reubicado', `${courseTitle} quedó en ${next}.`);
    router.refresh();
  }

  return (
    <label>
      <span className="label">Nivel del curso</span>
      <select className="field" value={level} disabled={busy} onChange={(event) => onChange(event.target.value)}>
        {levels.map((item) => (
          <option key={item} value={item}>{item}</option>
        ))}
      </select>
    </label>
  );
}
