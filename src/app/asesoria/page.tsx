'use client';

import { FormEvent, useState } from 'react';
import { PublicHeader } from '@/components/PublicHeader';
import { notifyError, notifyOk } from '@/lib/notify';

export default function AdvicePage() {
  const [status, setStatus] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(form.entries())),
    });
    const data = await res.json();
    if (res.ok) {
      setStatus('Listo. Un asesor puede contactarte con estos datos.');
      notifyOk('Solicitud enviada', 'Un asesor puede contactarte con estos datos.');
      formEl.reset();
      return;
    }
    const message = data.error || 'No se pudo enviar.';
    setStatus(message);
    notifyError('No se pudo enviar', message);
  }

  return (
    <main>
      <PublicHeader />
      <section className="shell" style={{ maxWidth: 640, paddingBottom: 48 }}>
        <h1>Contacto</h1>
        <p className="muted">Deja tus datos. El equipo de la academia te orienta sobre horarios y modalidad.</p>
        <form className="card" onSubmit={onSubmit} style={{ padding: 20, display: 'grid', gap: 12 }}>
          <label><span className="label">Nombre</span><input className="field" name="name" required maxLength={80} /></label>
          <label><span className="label">Teléfono</span><input className="field" name="phone" required maxLength={20} /></label>
          <label><span className="label">Correo</span><input className="field" name="email" type="email" required /></label>
          <label><span className="label">Ciudad</span><input className="field" name="city" required maxLength={60} /></label>
          <label>
            <span className="label">Interés</span>
            <select className="field" name="interest" defaultValue="Presencial">
              <option>Presencial</option>
              <option>En línea</option>
              <option>Inglés general</option>
            </select>
          </label>
          <button className="btn btn-accent" type="submit">Enviar solicitud</button>
          {status ? <p>{status}</p> : null}
        </form>
      </section>
    </main>
  );
}
