export function contentKindLabel(kind: string) {
  if (kind === 'LINK') return 'Enlace';
  if (kind === 'VIDEO') return 'Video';
  if (kind === 'PDF') return 'PDF';
  if (kind === 'AUDIO') return 'Audio';
  return 'Lectura';
}
