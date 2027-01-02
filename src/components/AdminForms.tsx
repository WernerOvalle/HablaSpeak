'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { notifyError, notifyInfo, notifyOk } from '@/lib/notify';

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

export function CourseAdminForm({ levels }: { levels: string[] }) {
  const router = useRouter();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    try {
      await send('/api/admin/courses', Object.fromEntries(form.entries()));
      notifyOk('Curso creado');
      formEl.reset();
      router.refresh();
    } catch (error) {
      notifyError('No se pudo crear el curso', error instanceof Error ? error.message : 'Error');
    }
  }

  return (
    <form className="card" onSubmit={onSubmit} style={{ padding: 16, display: 'grid', gap: 8 }}>
      <h2>Nuevo curso</h2>
      <input className="field" name="title" placeholder="Título" required />
      <input className="field" name="slug" placeholder="slug-del-curso" required />
      <input className="field" name="summary" placeholder="Resumen" required />
      <select className="field" name="level" defaultValue={levels[0] || ''} required>
        {levels.map((level) => <option key={level} value={level}>{level}</option>)}
      </select>
      <button className="btn btn-primary" type="submit" disabled={!levels.length}>Crear curso</button>
    </form>
  );
}

export function ContentAdminForm({ modules }: { modules: { id: string; label: string }[] }) {
  const router = useRouter();
  const [body, setBody] = useState('');

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 200_000) {
      notifyError('Archivo demasiado grande', 'El archivo debe pesar menos de 200 KB.');
      return;
    }
    const text = await file.text();
    setBody(text.slice(0, 8000));
    notifyInfo('Archivo cargado', 'Revisa el texto y guarda la lección.');
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    try {
      await send('/api/admin/contents', {
        moduleId: form.get('moduleId'),
        title: form.get('title'),
        body,
        url: form.get('url'),
        downloadUrl: form.get('downloadUrl'),
      });
      notifyOk('Lección guardada', 'El tutor ya puede usarla.');
      setBody('');
      formEl.reset();
      router.refresh();
    } catch (error) {
      notifyError('No se pudo guardar la lección', error instanceof Error ? error.message : 'Error');
    }
  }

  return (
    <form className="card" onSubmit={onSubmit} style={{ padding: 16, display: 'grid', gap: 8 }}>
      <h2>Subir lección al temario</h2>
      <p className="muted">El campus guarda el texto de la lección. El material pesado se queda en Drive, Dropbox o OneDrive: aquí solo pegas el enlace de descarga.</p>
      <select className="field" name="moduleId" required>
        {modules.map((mod) => <option key={mod.id} value={mod.id}>{mod.label}</option>)}
      </select>
      <input className="field" name="title" placeholder="Título de la lección" required />
      <input className="field" type="file" accept=".txt,.md,text/plain,text/markdown" onChange={(event) => onFile(event.target.files?.[0])} />
      <textarea className="field" rows={8} value={body} onChange={(event) => setBody(event.target.value)} maxLength={8000} placeholder="Explicación, ejemplos y frases de la lección" required />
      <input className="field" name="url" placeholder="Enlace de clase: YouTube, Vimeo, Drive, Docs o Zoom" />
      <input className="field" name="downloadUrl" placeholder="Enlace para descargar material: Drive, Docs, Dropbox o OneDrive" />
      <button className="btn btn-primary" type="submit">Guardar lección</button>
    </form>
  );
}

export function ModuleAdminForm({ courses }: { courses: { id: string; title: string }[] }) {
  const router = useRouter();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    try {
      await send('/api/admin/modules', Object.fromEntries(form.entries()));
      notifyOk('Temario agregado');
      formEl.reset();
      router.refresh();
    } catch (error) {
      notifyError('No se pudo guardar el temario', error instanceof Error ? error.message : 'Error');
    }
  }

  return (
    <form className="card" onSubmit={onSubmit} style={{ padding: 16, display: 'grid', gap: 8 }}>
      <h2>Agregar módulo al temario</h2>
      <p className="muted">Crea el módulo y, si quieres, su primera lección. Después puedes subir más lecciones.</p>
      <select className="field" name="courseId" required>
        {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
      </select>
      <input className="field" name="title" placeholder="Módulo del temario" required />
      <input className="field" name="goal" placeholder="Meta del módulo" required />
      <input className="field" name="contentTitle" placeholder="Título del contenido" />
      <textarea className="field" name="contentBody" rows={5} placeholder="Explicación, ejemplos y frases de la primera lección" />
      <input className="field" name="contentUrl" placeholder="Enlace de clase: YouTube, Vimeo, Drive, Docs o Zoom" />
      <input className="field" name="contentDownloadUrl" placeholder="Enlace para descargar material: Drive, Docs, Dropbox o OneDrive" />
      <button className="btn btn-primary" type="submit">Guardar temario</button>
    </form>
  );
}

type ExamQuestionDraft = {
  kind: 'MULTIPLE_CHOICE' | 'FILL_BLANK';
  prompt: string;
  options: string;
  correct: string;
  explanation: string;
};

const emptyQuestion = (): ExamQuestionDraft => ({
  kind: 'MULTIPLE_CHOICE',
  prompt: '',
  options: '',
  correct: '',
  explanation: '',
});

export function ExamAdminForm({ courses }: { courses: { id: string; title: string }[] }) {
  const router = useRouter();
  const [questions, setQuestions] = useState<ExamQuestionDraft[]>([emptyQuestion()]);

  function updateQuestion(index: number, patch: Partial<ExamQuestionDraft>) {
    setQuestions((current) => current.map((question, itemIndex) => itemIndex === index ? { ...question, ...patch } : question));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    try {
      await send('/api/admin/exams', {
        courseId: form.get('courseId'),
        title: form.get('title'),
        instructions: form.get('instructions'),
        questions: questions.map((question) => ({
          kind: question.kind,
          prompt: question.prompt,
          options: question.options.split('|').map((item) => item.trim()).filter(Boolean),
          correct: question.correct,
          explanation: question.explanation,
        })),
      });
      notifyOk('Examen publicado');
      formEl.reset();
      setQuestions([emptyQuestion()]);
      router.refresh();
    } catch (error) {
      notifyError('No se pudo publicar el examen', error instanceof Error ? error.message : 'Error');
    }
  }

  return (
    <form className="card" onSubmit={onSubmit} style={{ padding: 16, display: 'grid', gap: 8 }}>
      <h2>Nuevo examen</h2>
      <p className="muted">Puedes mezclar selección múltiple y completar la palabra que falta.</p>
      <select className="field" name="courseId" required>
        {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
      </select>
      <input className="field" name="title" placeholder="Título del examen" required />
      <input className="field" name="instructions" placeholder="Instrucciones" required />
      {questions.map((question, index) => (
        <fieldset key={index} className="card" style={{ padding: 12, display: 'grid', gap: 8 }}>
          <strong>Pregunta {index + 1}</strong>
          <select className="field" value={question.kind} onChange={(event) => updateQuestion(index, { kind: event.target.value as ExamQuestionDraft['kind'] })}>
            <option value="MULTIPLE_CHOICE">Selección múltiple</option>
            <option value="FILL_BLANK">Completar la palabra que falta</option>
          </select>
          <input
            className="field"
            value={question.prompt}
            onChange={(event) => updateQuestion(index, { prompt: event.target.value })}
            placeholder={question.kind === 'FILL_BLANK' ? 'I ___ a student.' : 'Pregunta'}
            required
          />
          <input
            className="field"
            value={question.options}
            onChange={(event) => updateQuestion(index, { options: event.target.value })}
            placeholder={question.kind === 'FILL_BLANK' ? 'Banco de palabras opcional: am | is | are' : 'Opción A | Opción B | Opción C'}
            required={question.kind === 'MULTIPLE_CHOICE'}
          />
          <input
            className="field"
            value={question.correct}
            onChange={(event) => updateQuestion(index, { correct: event.target.value })}
            placeholder={question.kind === 'FILL_BLANK' ? 'Palabra correcta, o varias separadas por |' : 'Respuesta correcta exacta'}
            required
          />
          <input
            className="field"
            value={question.explanation}
            onChange={(event) => updateQuestion(index, { explanation: event.target.value })}
            placeholder="Explicación"
          />
          {questions.length > 1 ? (
            <button className="btn btn-ghost" type="button" onClick={() => setQuestions((current) => current.filter((_, itemIndex) => itemIndex !== index))}>Quitar pregunta</button>
          ) : null}
        </fieldset>
      ))}
      <button className="btn btn-ghost" type="button" onClick={() => setQuestions((current) => [...current, emptyQuestion()])}>Agregar pregunta</button>
      <button className="btn btn-primary" type="submit">Publicar examen</button>
    </form>
  );
}

export function UserAdminForm({ levels }: { levels: string[] }) {
  const router = useRouter();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    try {
      await send('/api/admin/users', Object.fromEntries(form.entries()));
      notifyOk('Alumno creado');
      formEl.reset();
      router.refresh();
    } catch (error) {
      notifyError('No se pudo crear el alumno', error instanceof Error ? error.message : 'Error');
    }
  }

  return (
    <form className="card" onSubmit={onSubmit} style={{ padding: 16, display: 'grid', gap: 8 }}>
      <h2>Nuevo alumno</h2>
      <p className="muted">El alumno entra con este usuario y esta contraseña. La membresía queda activa.</p>
      <input className="field" name="name" placeholder="Nombre" required />
      <input className="field" name="email" type="email" placeholder="Usuario o correo" required />
      <input className="field" name="password" type="password" placeholder="Contraseña temporal" required />
      <select className="field" name="level" defaultValue={levels[0] || ''} required>
        {levels.map((level) => <option key={level} value={level}>{level}</option>)}
      </select>
      <button className="btn btn-primary" type="submit" disabled={!levels.length}>Crear alumno</button>
    </form>
  );
}

export function PasswordResetForm({ userId, studentName }: { userId: string; studentName: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}/password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: String(form.get('password') || ''),
          confirmPassword: String(form.get('confirmPassword') || ''),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'No se pudo restablecer');
      notifyOk('Contraseña restablecida', `Entrega la nueva clave a ${studentName}.`);
      formEl.reset();
      router.refresh();
    } catch (error) {
      notifyError('No se pudo restablecer la contraseña', error instanceof Error ? error.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} style={{ display: 'grid', gap: 8 }}>
      <p className="muted">Si el alumno olvidó su clave, asígnale una nueva. Mínimo 10 caracteres, con mayúscula, minúscula y número.</p>
      <input className="field" name="password" type="password" placeholder="Nueva contraseña" autoComplete="new-password" required />
      <input className="field" name="confirmPassword" type="password" placeholder="Confirmar contraseña" autoComplete="new-password" required />
      <button className="btn btn-ghost" type="submit" disabled={busy}>{busy ? 'Guardando…' : 'Restablecer contraseña'}</button>
    </form>
  );
}

export function AnnouncementForm() {
  const router = useRouter();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    try {
      await send('/api/admin/announcements', Object.fromEntries(form.entries()));
      notifyOk('Aviso publicado');
      formEl.reset();
      router.refresh();
    } catch (error) {
      notifyError('No se pudo publicar el aviso', error instanceof Error ? error.message : 'Error');
    }
  }

  return (
    <form className="card" onSubmit={onSubmit} style={{ padding: 16, display: 'grid', gap: 8 }}>
      <h2>Nuevo aviso</h2>
      <input className="field" name="title" placeholder="Título" required />
      <input className="field" name="body" placeholder="Mensaje para los alumnos" required />
      <button className="btn btn-primary" type="submit">Publicar aviso</button>
    </form>
  );
}
