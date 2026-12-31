'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { TutorText } from './TutorText';

type Message = { role: string; content: string };
type VoiceState = 'idle' | 'listening' | 'thinking' | 'speaking';

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

const prompts = [
  'Quiero practicar pronunciación para una llamada',
  'Revisa mi progreso y dime qué estudiar hoy',
  'Ayúdame con un correo de trabajo',
];

function getRecognition() {
  const speechWindow = window as Window & {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

function speak(text: string, onend: () => void) {
  if (!window.speechSynthesis) {
    onend();
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text.slice(0, 600));
  const voices = window.speechSynthesis.getVoices();
  utterance.voice = voices.find((voice) => voice.lang.toLowerCase().startsWith('es')) || voices[0] || null;
  utterance.lang = utterance.voice?.lang || 'es-ES';
  utterance.rate = 1;
  utterance.onend = onend;
  utterance.onerror = onend;
  window.speechSynthesis.speak(utterance);
}

export function TutorChat({ initial }: { initial: Message[] }) {
  const [messages, setMessages] = useState(initial);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [voice, setVoice] = useState<VoiceState>('idle');
  const [voiceNote, setVoiceNote] = useState('Toca el micrófono y habla con el tutor.');
  const boxRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const heardRef = useRef('');
  const listenFailedRef = useRef(false);

  useEffect(() => {
    const box = boxRef.current;
    const last = box?.querySelector('article:last-of-type');
    if (last) last.scrollIntoView({ block: 'start', behavior: 'smooth' });
    else if (box) box.scrollTop = box.scrollHeight;
  }, [messages, busy, voice]);

  useEffect(() => () => {
    recognitionRef.current?.stop();
    window.speechSynthesis?.cancel();
  }, []);

  async function ask(question: string, readAloud = false) {
    if (!question || busy) return;
    setBusy(true);
    setVoice('thinking');
    setVoiceNote('El tutor está revisando tu campus…');
    setText('');
    setMessages((current) => [...current, { role: 'user', content: question }]);
    let answer = 'No pude responder.';
    let spoken = false;
    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      answer = data.answer || data.error || answer;
      spoken = Boolean(data.answer);
    } catch {
      answer = 'El tutor tardó demasiado. Intenta de nuevo.';
    }
    setMessages((current) => [...current, { role: 'assistant', content: answer }]);
    setBusy(false);
    if (readAloud && spoken) {
      setVoice('speaking');
      setVoiceNote('El tutor está hablando…');
      speak(answer, () => {
        setVoice('idle');
        setVoiceNote('Toca el micrófono y habla con el tutor.');
      });
      return;
    }
    setVoice('idle');
    setVoiceNote('Toca el micrófono y habla con el tutor.');
  }

  function listen() {
    if (busy || voice === 'listening') {
      recognitionRef.current?.stop();
      return;
    }
    const recognition = getRecognition();
    if (!recognition) {
      setVoiceNote('Este navegador no permite dictado. Escribe tu pregunta.');
      return;
    }
    recognition.lang = 'es-GT';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const said = Array.from(event.results).map((result) => result[0]?.transcript || '').join(' ').trim();
      heardRef.current = said;
      setText(said);
      if (said) setVoiceNote(said);
    };
    recognition.onerror = () => {
      listenFailedRef.current = true;
      setVoice('idle');
      setVoiceNote('No pude escuchar. Revisa el permiso del micrófono o escribe tu pregunta.');
    };
    recognition.onend = () => {
      if (listenFailedRef.current) return;
      const said = heardRef.current.trim();
      if (said) void ask(said, true);
      else {
        setVoice('idle');
        setVoiceNote('No escuché nada. Toca el micrófono otra vez o escribe tu pregunta.');
      }
    };
    recognitionRef.current = recognition;
    heardRef.current = '';
    listenFailedRef.current = false;
    setVoice('listening');
    setVoiceNote('Te escucho…');
    try {
      recognition.start();
    } catch {
      listenFailedRef.current = true;
      setVoice('idle');
      setVoiceNote('No pude escuchar. Revisa el permiso del micrófono o escribe tu pregunta.');
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await ask(text.trim());
  }

  return (
    <section className="card tutor-panel">
      <div className={`voice-stage ${voice}`}>
        <button className="voice-orb" type="button" onClick={listen} aria-label={voice === 'listening' ? 'Detener dictado' : 'Hablar con el tutor'}>
          <span className="voice-ring" />
          <span className="voice-ring delay" />
          <span className="voice-core">{voice === 'listening' ? '●' : voice === 'speaking' ? '▶' : '◉'}</span>
        </button>
        <div className="voice-bars" aria-hidden="true">
          {Array.from({ length: 7 }).map((_, index) => <i key={index} style={{ animationDelay: `${index * 0.08}s` }} />)}
        </div>
        <p className="voice-note">{voiceNote}</p>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {prompts.map((prompt) => (
          <button key={prompt} className="btn btn-ghost" type="button" disabled={busy} onClick={() => ask(prompt)}>
            {prompt}
          </button>
        ))}
      </div>
      <div ref={boxRef} className="tutor-thread">
        {messages.length === 0 ? <p className="muted">Pregunta sobre un curso, tu progreso, una llamada o tu entrevista.</p> : null}
        {messages.map((message, index) => (
          <article key={`${message.role}-${index}`} className={message.role === 'user' ? 'bubble user' : 'bubble tutor'}>
            <strong>{message.role === 'user' ? 'Tú' : 'Tutor'}</strong>
            {message.role === 'assistant' ? <TutorText text={message.content} /> : <p>{message.content}</p>}
            {message.role === 'assistant' ? (
              <button className="btn btn-ghost" type="button" onClick={() => {
                setVoice('speaking');
                setVoiceNote('El tutor está hablando…');
                speak(message.content, () => {
                  setVoice('idle');
                  setVoiceNote('Toca el micrófono y habla con el tutor.');
                });
              }}>Escuchar</button>
            ) : null}
          </article>
        ))}
      </div>
      <form onSubmit={onSubmit} className="tutor-compose">
        <input className="field" value={text} onChange={(event) => setText(event.target.value)} maxLength={800} placeholder="Escribe o dicta tu pregunta" />
        <button className="btn btn-primary" disabled={busy} type="submit">{busy ? '…' : 'Enviar'}</button>
      </form>
    </section>
  );
}
