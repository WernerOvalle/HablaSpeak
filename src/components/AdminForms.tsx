'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

async function send(url: string, body: unknown) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'No se pudo guardar');
  return data;
}

export function CourseAdminForm() {
  const router = useRouter();
  const [message, setMessage] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    try {
      await send('/api/admin/courses', Object.fromEntries(form.entries()));
      setMessage('Curso creado.');
      formEl.reset();
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Error');
    }
  }

  return (
    <form className="card" onSubmit={onSubmit} style={{ padding: 16, display: 'grid', gap: 8 }}>
      <h2>Nuevo curso</h2>
      <input className="field" name="title" placeholder="Título" required />
      <input className="field" name="slug" placeholder="slug-del-curso" required />
      <input className="field" name="summary" placeholder="Resumen" required />
      <input className="field" name="level" placeholder="Nivel" defaultValue="Inicial" />
      <select className="field" name="minMembership" defaultValue="VIP">
        <option>TRIAL</option><option>VIP</option><option>SILVER</option><option>GOLD</option>
      </select>
      <button className="btn btn-primary" type="submit">Crear curso</button>
      {message ? <p>{message}</p> : null}
    </form>
  );
}

export function ModuleAdminForm({ courses }: { courses: { id: string; title: string }[] }) {
  const router = useRouter();
  const [message, setMessage] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    try {
      await send('/api/admin/modules', Object.fromEntries(form.entries()));
      setMessage('Temario y contenido agregados.');
      formEl.reset();
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Error');
    }
  }

  return (
    <form className="card" onSubmit={onSubmit} style={{ padding: 16, display: 'grid', gap: 8 }}>
      <h2>Agregar temario y enlace</h2>
      <select className="field" name="courseId" required>
        {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
      </select>
      <input className="field" name="title" placeholder="Módulo del temario" required />
      <input className="field" name="goal" placeholder="Meta del módulo" required />
      <input className="field" name="contentTitle" placeholder="Título del contenido" />
      <input className="field" name="contentBody" placeholder="Explicación corta" />
      <input className="field" name="contentUrl" placeholder="https://www.youtube.com/..." />
      <button className="btn btn-primary" type="submit">Guardar temario</button>
      {message ? <p>{message}</p> : null}
    </form>
  );
}

export function ExamAdminForm({ courses }: { courses: { id: string; title: string }[] }) {
  const router = useRouter();
  const [message, setMessage] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const options = String(form.get('options') || '').split('|').map((item) => item.trim()).filter(Boolean);
    try {
      await send('/api/admin/exams', {
        courseId: form.get('courseId'),
        title: form.get('title'),
        instructions: form.get('instructions'),
        prompt: form.get('prompt'),
        options,
        correct: form.get('correct'),
        explanation: form.get('explanation'),
      });
      setMessage('Examen publicado.');
      formEl.reset();
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Error');
    }
  }

  return (
    <form className="card" onSubmit={onSubmit} style={{ padding: 16, display: 'grid', gap: 8 }}>
      <h2>Nuevo examen</h2>
      <select className="field" name="courseId" required>
        {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
      </select>
      <input className="field" name="title" placeholder="Título del examen" required />
      <input className="field" name="instructions" placeholder="Instrucciones" required />
      <input className="field" name="prompt" placeholder="Pregunta" required />
      <input className="field" name="options" placeholder="Opción A | Opción B | Opción C" required />
      <input className="field" name="correct" placeholder="Respuesta correcta exacta" required />
      <input className="field" name="explanation" placeholder="Explicación" />
      <button className="btn btn-primary" type="submit">Publicar examen</button>
      {message ? <p>{message}</p> : null}
    </form>
  );
}

export function UserAdminForm() {
  const router = useRouter();
  const [message, setMessage] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    try {
      await send('/api/admin/users', Object.fromEntries(form.entries()));
      setMessage('Alumno creado.');
      formEl.reset();
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Error');
    }
  }

  return (
    <form className="card" onSubmit={onSubmit} style={{ padding: 16, display: 'grid', gap: 8 }}>
      <h2>Nuevo alumno</h2>
      <input className="field" name="name" placeholder="Nombre" required />
      <input className="field" name="email" type="email" placeholder="Correo" required />
      <input className="field" name="password" type="password" placeholder="Contraseña temporal" required />
      <select className="field" name="membership" defaultValue="VIP">
        <option>TRIAL</option><option>VIP</option><option>SILVER</option><option>GOLD</option>
      </select>
      <button className="btn btn-primary" type="submit">Crear alumno</button>
      {message ? <p>{message}</p> : null}
    </form>
  );
}

export function AnnouncementForm() {
  const router = useRouter();
  const [message, setMessage] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    try {
      await send('/api/admin/announcements', Object.fromEntries(form.entries()));
      setMessage('Aviso publicado.');
      formEl.reset();
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Error');
    }
  }

  return (
    <form className="card" onSubmit={onSubmit} style={{ padding: 16, display: 'grid', gap: 8 }}>
      <h2>Nuevo aviso</h2>
      <input className="field" name="title" placeholder="Título" required />
      <input className="field" name="body" placeholder="Mensaje para los alumnos" required />
      <button className="btn btn-primary" type="submit">Publicar aviso</button>
      {message ? <p>{message}</p> : null}
    </form>
  );
}
