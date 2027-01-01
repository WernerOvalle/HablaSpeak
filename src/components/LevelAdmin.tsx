'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { notifyError, notifyOk } from '@/lib/notify';

type LevelRow = {
  id: string;
  name: string;
  students: number;
  courses: number;
};

async function send(url: string, method: string, body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'No se pudo guardar');
  return data;
}

export function LevelAdmin({ levels }: { levels: LevelRow[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    setBusy(true);
    try {
      await send('/api/admin/levels', 'POST', { name: form.get('name') });
      notifyOk('Nivel creado');
      formEl.reset();
      router.refresh();
    } catch (error) {
      notifyError('No se pudo crear el nivel', error instanceof Error ? error.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  async function rename(id: string, name: string) {
    setBusy(true);
    try {
      await send(`/api/admin/levels/${id}`, 'PATCH', { name });
      notifyOk('Nivel actualizado');
      router.refresh();
    } catch (error) {
      notifyError('No se pudo renombrar el nivel', error instanceof Error ? error.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  async function move(id: string, direction: 'up' | 'down') {
    setBusy(true);
    try {
      await send(`/api/admin/levels/${id}`, 'PATCH', { direction });
      router.refresh();
    } catch (error) {
      notifyError('No se pudo ordenar el nivel', error instanceof Error ? error.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string, name: string) {
    if (!window.confirm(`¿Eliminar el nivel ${name}?`)) return;
    setBusy(true);
    try {
      await send(`/api/admin/levels/${id}`, 'DELETE');
      notifyOk('Nivel eliminado', name);
      router.refresh();
    } catch (error) {
      notifyError('No se pudo eliminar el nivel', error instanceof Error ? error.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <form className="card" onSubmit={onCreate} style={{ padding: 16, display: 'grid', gap: 8 }}>
        <h2>Nuevo nivel</h2>
        <p className="muted">Crea los niveles que use la academia. Después asignas alumnos y cursos a cada uno.</p>
        <input className="field" name="name" placeholder="Nombre del nivel" maxLength={40} required />
        <button className="btn btn-primary" type="submit" disabled={busy}>Crear nivel</button>
      </form>
      {levels.map((level, index) => (
        <article key={level.id} className="card" style={{ padding: 16, display: 'grid', gap: 10 }}>
          <div className="level-head">
            <strong>{level.name}</strong>
            <span className="chip">{level.students} alumno(s) · {level.courses} curso(s)</span>
          </div>
          <form
            style={{ display: 'grid', gap: 8 }}
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              rename(level.id, String(form.get('name') || ''));
            }}
          >
            <input className="field" name="name" defaultValue={level.name} maxLength={40} required />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" type="submit" disabled={busy}>Guardar nombre</button>
              <button className="btn btn-ghost" type="button" disabled={busy || index === 0} onClick={() => move(level.id, 'up')}>Subir</button>
              <button className="btn btn-ghost" type="button" disabled={busy || index === levels.length - 1} onClick={() => move(level.id, 'down')}>Bajar</button>
              <button className="btn btn-ghost" type="button" disabled={busy} onClick={() => remove(level.id, level.name)}>Eliminar</button>
            </div>
          </form>
        </article>
      ))}
    </div>
  );
}
