'use client';

import { FormEvent, useState } from 'react';
import { notifyError, notifyOk } from '@/lib/notify';

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  start: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
};

const scenarios = [
  { id: 'opening', title: 'Apertura de llamada', prompt: 'Hello, I need help with my account. I cannot log in.' },
  { id: 'billing', title: 'Cobro no reconocido', prompt: 'There is a charge on my bill that I do not recognize.' },
  { id: 'interview', title: 'Entrevista de trabajo', prompt: 'Tell me about yourself and why you want this job.' },
  { id: 'email', title: 'Correo de trabajo', prompt: 'Write a short email to confirm a meeting on Thursday at 3 p.m.' },
  { id: 'sales', title: 'Seguimiento de venta', prompt: 'The customer asks if there is a cheaper option and wants a follow-up tomorrow.' },
];

export function PracticeForm() {
  const [scenario, setScenario] = useState(scenarios[0]);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [listening, setListening] = useState(false);

  function listen() {
    const speechWindow = window as Window & {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Ctor) {
      notifyError('Dictado no disponible', 'Este navegador no permite dictado. Escribe tu respuesta.');
      return;
    }
    const recognition = new Ctor();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      const said = Array.from(event.results).map((result) => result[0]?.transcript || '').join(' ').trim();
      setAnswer(said);
    };
    recognition.onerror = () => setListening(false);
    setListening(true);
    recognition.start();
    window.setTimeout(() => setListening(false), 8000);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const res = await fetch('/api/practice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scenario: scenario.id, answer }),
    });
    const data = await res.json();
    if (!res.ok) {
      notifyError('No se pudo corregir', data.error || 'Inténtalo de nuevo.');
      return;
    }
    setFeedback(data.feedback || 'Sin respuesta');
    notifyOk('Corrección lista');
  }

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {scenarios.map((item) => (
          <button key={item.id} className={item.id === scenario.id ? 'btn btn-primary' : 'btn btn-ghost'} type="button" onClick={() => setScenario(item)}>
            {item.title}
          </button>
        ))}
      </div>
      <section className="card" style={{ padding: 16 }}>
        <p className="muted">El cliente o entrevistador dice:</p>
        <p><strong>{scenario.prompt}</strong></p>
        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 8 }}>
          <textarea className="field" rows={5} value={answer} onChange={(event) => setAnswer(event.target.value)} maxLength={800} placeholder="Responde en inglés" />
          <button className={listening ? 'btn btn-primary' : 'btn btn-ghost'} type="button" onClick={listen}>{listening ? 'Escuchando…' : 'Responder con voz'}</button>
          <button className="btn btn-accent" type="submit">Pedir corrección</button>
        </form>
        {feedback ? <p style={{ whiteSpace: 'pre-wrap' }}>{feedback}</p> : null}
      </section>
    </div>
  );
}
