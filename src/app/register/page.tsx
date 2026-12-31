'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PublicHeader } from '@/components/PublicHeader';

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.get('name'),
        email: form.get('email'),
        password: form.get('password'),
        confirmPassword: form.get('confirmPassword'),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'No se pudo crear la cuenta.');
      return;
    }
    router.push('/login?membresia=pendiente');
  }

  return (
    <main>
      <PublicHeader />
      <section className="shell" style={{ maxWidth: 480, paddingBottom: 48 }}>
        <h1>Crear cuenta de alumno</h1>
        <form className="card" onSubmit={onSubmit} style={{ padding: 20, display: 'grid', gap: 12 }}>
          <label><span className="label">Nombre</span><input className="field" name="name" required maxLength={80} /></label>
          <label><span className="label">Correo</span><input className="field" name="email" type="email" required /></label>
          <label><span className="label">Contraseña</span><input className="field" name="password" type="password" required minLength={10} /></label>
          <label><span className="label">Confirmar</span><input className="field" name="confirmPassword" type="password" required minLength={10} /></label>
          <p className="muted">Mínimo 10 caracteres, con mayúscula, minúscula y número.</p>
          <button className="btn btn-primary" type="submit">Crear cuenta</button>
          {error ? <p style={{ color: 'var(--danger)' }}>{error}</p> : null}
        </form>
        <p><Link href="/login">Ya tengo cuenta</Link></p>
      </section>
    </main>
  );
}
