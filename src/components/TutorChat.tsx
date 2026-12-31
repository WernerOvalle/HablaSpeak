'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';

type Message = { role: string; content: string };

const prompts = [
  'Quiero practicar pronunciación para una llamada',
  'Revisa mi progreso y dime qué estudiar hoy',
  'Ayúdame con un correo de trabajo',
];

export function TutorChat({ initial }: { initial: Message[] }) {
  const [messages, setMessages] = useState(initial);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages, busy]);

  async function ask(question: string) {
    if (!question || busy) return;
    setBusy(true);
    setText('');
    setMessages((current) => [...current, { role: 'user', content: question }]);
    const res = await fetch('/api/tutor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    });
    const data = await res.json();
    setMessages((current) => [...current, { role: 'assistant', content: data.answer || data.error || 'No pude responder.' }]);
    setBusy(false);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await ask(text.trim());
  }

  return (
    <section className="card" style={{ padding: 16, display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {prompts.map((prompt) => (
          <button key={prompt} className="btn btn-ghost" type="button" disabled={busy} onClick={() => ask(prompt)}>
            {prompt}
          </button>
        ))}
      </div>
      <div ref={boxRef} style={{ display: 'grid', gap: 10, maxHeight: '48vh', overflow: 'auto', paddingBottom: 8 }}>
        {messages.length === 0 ? <p className="muted">Pregunta sobre un curso, tu progreso, una llamada o tu entrevista.</p> : null}
        {messages.map((message, index) => (
          <article key={`${message.role}-${index}`} style={{ padding: 12, borderRadius: 16, background: message.role === 'user' ? 'rgba(212,101,47,0.12)' : 'var(--bg)' }}>
            <strong>{message.role === 'user' ? 'Tú' : 'Tutor'}</strong>
            <p style={{ whiteSpace: 'pre-wrap', marginBottom: 0 }}>{message.content}</p>
          </article>
        ))}
        {busy ? <p className="muted">El tutor está revisando tu campus…</p> : null}
      </div>
      <form onSubmit={onSubmit} style={{ display: 'flex', gap: 8 }}>
        <input className="field" value={text} onChange={(event) => setText(event.target.value)} maxLength={800} placeholder="Escribe tu pregunta" />
        <button className="btn btn-primary" disabled={busy} type="submit">{busy ? '…' : 'Enviar'}</button>
      </form>
    </section>
  );
}
