'use client';

import { FormEvent, useEffect, useState } from 'react';
import { NOTE_LIMIT, NOTES_PER_PLACE, NOTES_TOTAL, readNotes, writeNotes, type StudyNote } from '@/lib/notes';
import { notifyError, notifyOk } from '@/lib/notify';

export function NotesPad({
  userId,
  place,
  placeLabel,
}: {
  userId: string;
  place: string;
  placeLabel: string;
}) {
  const [notes, setNotes] = useState<StudyNote[]>([]);
  const [text, setText] = useState('');

  useEffect(() => {
    setNotes(readNotes(userId).filter((item) => item.place === place));
  }, [userId, place]);

  function save(nextPlaceNotes: StudyNote[]) {
    const others = readNotes(userId).filter((item) => item.place !== place);
    const next = [...nextPlaceNotes, ...others].slice(0, NOTES_TOTAL);
    writeNotes(userId, next);
    setNotes(nextPlaceNotes);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = text.replace(/\s+/g, ' ').trim().slice(0, NOTE_LIMIT);
    if (!clean) return;
    if (notes.length >= NOTES_PER_PLACE) {
      notifyError('Límite de notas', `En esta parte puedes guardar hasta ${NOTES_PER_PLACE} notas cortas.`);
      return;
    }
    if (readNotes(userId).length >= NOTES_TOTAL) {
      notifyError('Límite de notas', `Puedes guardar hasta ${NOTES_TOTAL} notas en este navegador.`);
      return;
    }
    save([
      {
        id: `${Date.now()}`,
        place,
        placeLabel,
        text: clean,
        updatedAt: new Date().toISOString(),
      },
      ...notes,
    ]);
    setText('');
    notifyOk('Nota guardada en este navegador');
  }

  function remove(id: string) {
    save(notes.filter((item) => item.id !== id));
  }

  return (
    <section className="notes-pad">
      <h2>Tus notas</h2>
      <p className="muted">
        Notas cortas de estudio. Se guardan solo en este navegador, en este dispositivo. No se envían al servidor ni las ve administración.
      </p>
      <form onSubmit={onSubmit} className="notes-form">
        <label>
          <span className="label">Nueva nota</span>
          <textarea
            className="field"
            rows={3}
            maxLength={NOTE_LIMIT}
            value={text}
            onChange={(event) => setText(event.target.value.slice(0, NOTE_LIMIT))}
            placeholder="Una idea, una frase o una duda"
          />
        </label>
        <p className="muted">{text.length}/{NOTE_LIMIT} caracteres · {notes.length}/{NOTES_PER_PLACE} notas aquí</p>
        <button className="btn btn-primary" type="submit">Guardar nota</button>
      </form>
      {notes.length ? (
        <ul className="notes-list">
          {notes.map((note) => (
            <li key={note.id}>
              <p>{note.text}</p>
              <button className="btn btn-ghost" type="button" onClick={() => remove(note.id)}>Borrar</button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">Todavía no hay notas en esta parte.</p>
      )}
    </section>
  );
}
