'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { notifyError, notifyOk } from '@/lib/notify';

type Question = { id: string; prompt: string; kind: string; options: string[] };

export function ExamForm({ examId, questions }: { examId: string; questions: Question[] }) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ score: number; passed: boolean; review: { prompt: string; explanation: string; ok: boolean }[] } | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload: Record<string, string> = {};
    for (const question of questions) {
      payload[question.id] = String(form.get(question.id) || answers[question.id] || '');
    }
    const res = await fetch(`/api/exams/${examId}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers: payload }),
    });
    const data = await res.json();
    if (!res.ok) {
      notifyError('No se pudo calificar', data.error || 'Inténtalo de nuevo.');
      return;
    }
    setResult(data);
    notifyOk(data.passed ? 'Examen aprobado' : 'Examen entregado', `Resultado: ${data.score}%`);
    router.refresh();
  }

  if (result) {
    return (
      <section className="card" style={{ padding: 18 }}>
        <h2>{result.passed ? 'Aprobado' : 'Sigue practicando'}: {result.score}%</h2>
        {result.review.map((item) => (
          <article key={item.prompt} style={{ marginBottom: 12 }}>
            <strong>{item.ok ? 'Bien' : 'Revisar'}: {item.prompt}</strong>
            {item.ok ? null : <p className="muted">{item.explanation}</p>}
          </article>
        ))}
      </section>
    );
  }

  return (
    <form onSubmit={onSubmit} style={{ display: 'grid', gap: 16 }}>
      {questions.map((question, index) => (
        <fieldset key={question.id} className="card" style={{ padding: 16, border: '1px solid var(--line)' }}>
          <p className="muted" style={{ marginTop: 0 }}>{question.kind === 'FILL_BLANK' ? 'Completa la palabra que falta' : 'Selección múltiple'}</p>
          <p style={{ marginTop: 0 }}><strong>{index + 1}. {question.prompt}</strong></p>
          {question.kind === 'FILL_BLANK' ? (
            <div style={{ display: 'grid', gap: 10 }}>
              <input
                className="field"
                name={question.id}
                value={answers[question.id] || ''}
                onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))}
                placeholder="Escribe la palabra que falta"
                required
                autoComplete="off"
              />
              {question.options.length ? (
                <div className="word-bank">
                  {question.options.map((option) => (
                    <button
                      key={option}
                      className="btn btn-ghost"
                      type="button"
                      onClick={() => setAnswers((current) => ({ ...current, [question.id]: option }))}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : question.options.map((option) => (
            <label key={option} style={{ display: 'flex', gap: 10, marginTop: 10, alignItems: 'center', minHeight: 44 }}>
              <input type="radio" name={question.id} value={option} required style={{ width: 20, height: 20 }} />
              {option}
            </label>
          ))}
        </fieldset>
      ))}
      <button className="btn btn-primary" type="submit">Entregar examen</button>
    </form>
  );
}
