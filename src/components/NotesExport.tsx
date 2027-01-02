'use client';

import { useEffect, useState } from 'react';
import { notesToMarkdown, readNotes, type StudyNote } from '@/lib/notes';
import { notifyOk } from '@/lib/notify';

export function NotesExport({ userId }: { userId: string }) {
  const [notes, setNotes] = useState<StudyNote[]>([]);

  useEffect(() => {
    setNotes(readNotes(userId));
  }, [userId]);

  function download() {
    const markdown = notesToMarkdown(notes);
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'notas-hablacampus.md';
    link.click();
    URL.revokeObjectURL(url);
    notifyOk('Notas exportadas', 'Se descargó un solo archivo Markdown con todas tus notas de este navegador.');
  }

  const groups = new Map<string, StudyNote[]>();
  for (const note of notes) {
    const list = groups.get(note.placeLabel) || [];
    list.push(note);
    groups.set(note.placeLabel, list);
  }

  return (
    <div className="notes-export">
      <p className="muted">
        Estas notas viven solo en este navegador. Si cambias de computadora o borras los datos del sitio, no van a aparecer. El servidor no las guarda.
      </p>
      <button className="btn btn-primary" type="button" onClick={download} disabled={!notes.length}>
        Exportar todas las notas en Markdown
      </button>
      {!notes.length ? <p className="muted">Cuando guardes notas en cursos, lecciones, práctica, tutor o exámenes, aquí vas a verlas juntas.</p> : null}
      {[...groups.entries()].map(([label, items]) => (
        <section key={label} className="notes-group">
          <h2>{label}</h2>
          <ul className="notes-list">
            {items.map((note) => (
              <li key={note.id}><p>{note.text}</p></li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
