'use client';

import { FormEvent, useState } from 'react';
import { PublicHeader } from '@/components/PublicHeader';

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
    setStatus(res.ok ? 'Listo. Un asesor puede contactarte con estos datos.' : data.error || 'No se pudo enviar.');
    if (res.ok) formEl.reset();
  }

  return (
    <main>
      <PublicHeader />
      <section className="shell" style={{ maxWidth: 640, paddingBottom: 48 }}>
        <h1>Asesoría personalizada gratis</h1>
        <p className="muted">Deja tus datos. El equipo de la academia te ayuda a elegir horario, sede y membresía.</p>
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
              <option>Call center</option>
            </select>
          </label>
          <button className="btn btn-accent" type="submit">Enviar solicitud</button>
          {status ? <p>{status}</p> : null}
        </form>
      </section>
    </main>
  );
}
