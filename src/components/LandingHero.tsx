'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const steps = [
  { label: 'Saludo profesional', detail: 'Thank you for calling. How can I help you today?' },
  { label: 'Confirmar el problema', detail: 'So, if I understand correctly, you cannot log in.' },
  { label: 'Cerrar con siguiente paso', detail: 'I will send the reset link now. Anything else?' },
];

export function LandingHero() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % steps.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="shell hero-grid landing-hero">
      <div className="reveal">
        <span className="chip live-chip"><i /> Campus para estudiantes</span>
        <h1>Inglés para el trabajo, con tu campus en el bolsillo.</h1>
        <p className="muted hero-copy">
          Entra a tus cursos, temarios, exámenes y tutor personal. La práctica sigue disponible 24/7, también fuera de clase.
        </p>
        <div className="hero-actions">
          <Link href="/login" className="btn btn-primary">Entrar al campus</Link>
          <Link href="/asesoria" className="btn btn-accent">Pedir información</Link>
        </div>
        <div className="hero-stat">
          <strong>24/7</strong>
          <div className="muted">práctica y tutor</div>
        </div>
      </div>

      <div className="card lesson-card reveal delay-2">
        <div className="lesson-top">
          <p className="chip">Vista del alumno</p>
          <span className="live-pill"><i /> En práctica</span>
        </div>
        <h2>Hoy toca: apertura de llamada</h2>
        <p className="muted">Inglés para call center</p>
        <div className="lesson-steps">
          {steps.map((step, index) => (
            <div key={step.label} className={index === active ? 'lesson-step active' : index < active ? 'lesson-step done' : 'lesson-step'}>
              <div>
                <span>{step.label}</span>
                <small>{step.detail}</small>
              </div>
              <strong>{index < active ? 'Listo' : index === active ? 'Ahora' : 'Pendiente'}</strong>
            </div>
          ))}
        </div>
        <div className="lesson-meter" aria-hidden="true">
          <span style={{ width: `${((active + 1) / steps.length) * 100}%` }} />
        </div>
        <p className="lesson-streak">Racha de práctica: <strong>6 días</strong></p>
      </div>
    </section>
  );
}
