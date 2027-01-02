export const NOTE_LIMIT = 280;
export const NOTES_PER_PLACE = 6;
export const NOTES_TOTAL = 40;

export type StudyNote = {
  id: string;
  place: string;
  placeLabel: string;
  text: string;
  updatedAt: string;
};

export function notesKey(userId: string) {
  return `hablacampus-notes:${userId}`;
}

export function readNotes(userId: string): StudyNote[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(notesKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StudyNote[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && typeof item.text === 'string' && typeof item.place === 'string');
  } catch {
    return [];
  }
}

export function writeNotes(userId: string, notes: StudyNote[]) {
  window.localStorage.setItem(notesKey(userId), JSON.stringify(notes.slice(0, NOTES_TOTAL)));
}

export function notesToMarkdown(notes: StudyNote[]) {
  const groups = new Map<string, StudyNote[]>();
  for (const note of notes) {
    const list = groups.get(note.placeLabel) || [];
    list.push(note);
    groups.set(note.placeLabel, list);
  }
  const lines = [
    '# Notas de estudio',
    '',
    'Estas notas estaban guardadas solo en este navegador.',
    '',
  ];
  for (const [label, items] of groups) {
    lines.push(`## ${label}`, '');
    for (const item of items) {
      lines.push(`- ${item.text.replace(/\s+/g, ' ').trim()}`);
    }
    lines.push('');
  }
  return lines.join('\n');
}
