'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';

type Message = { role: string; content: string };

export function TutorChat({ initial }: { initial: Message[] }) {
  const [messages, setMessages] = useState(initial);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages, busy]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const question = text.trim();
    if (!question) return;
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

  return (
    <section className="card" style={{ padding: 16, display: 'grid', gap: 12 }}>
      <div ref={boxRef} style={{ display: 'grid', gap: 10, maxHeight: '48vh', overflow: 'auto', paddingBottom: 8 }}>
        {messages.length === 0 ? <p className="muted">Pregunta sobre gramática, una llamada o tu entrevista.</p> : null}
        {messages.map((message, index) => (
          <article key={`${message.role}-${index}`} style={{ padding: 12, borderRadius: 16, background: message.role === 'user' ? 'rgba(212,101,47,0.12)' : 'var(--bg)' }}>
            <strong>{message.role === 'user' ? 'Tú' : 'Tutor'}</strong>
            <p style={{ whiteSpace: 'pre-wrap', marginBottom: 0 }}>{message.content}</p>
          </article>
        ))}
      </div>
      <form onSubmit={onSubmit} style={{ display: 'flex', gap: 8 }}>
        <input className="field" value={text} onChange={(event) => setText(event.target.value)} maxLength={800} placeholder="Escribe tu pregunta" />
        <button className="btn btn-primary" disabled={busy} type="submit">{busy ? '…' : 'Enviar'}</button>
      </form>
    </section>
  );
}
