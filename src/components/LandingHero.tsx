'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const steps = [
  { label: 'Saludar', detail: 'Hello. My name is María. Nice to meet you.' },
  { label: 'Presentarte', detail: 'I am a student. I practice English every day.' },
  { label: 'Hacer una pregunta', detail: 'Can you help me, please? Where is the classroom?' },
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
        <span className="chip live-chip"><i /> Campus para aprender inglés</span>
        <h1>Aprende inglés con tu campus, a tu ritmo.</h1>
        <p className="muted hero-copy">
          Cursos, práctica y un tutor personal en un solo lugar. Entra cuando quieras, también fuera de clase. La práctica sigue disponible 24/7.
        </p>
        <div className="hero-actions">
          <Link href="/login" className="btn btn-primary">Entrar al campus</Link>
          <Link href="/asesoria" className="btn btn-accent">Pedir información</Link>
        </div>
        <ul className="hero-points">
          <li>Desde el teléfono o la computadora</li>
          <li>Tutor y práctica 24/7</li>
          <li>Tu academia ve tu avance</li>
        </ul>
      </div>

      <div className="card lesson-card reveal delay-2">
        <div className="lesson-top">
          <p className="chip">Vista del alumno</p>
          <span className="live-pill"><i /> En práctica</span>
        </div>
        <h2>Hoy toca: conversación básica</h2>
        <p className="muted">Inglés general</p>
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
      </div>
    </section>
  );
}
