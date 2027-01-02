export function contentKindLabel(kind: string) {
  if (kind === 'LINK') return 'Enlace';
  if (kind === 'VIDEO') return 'Video';
  if (kind === 'PDF') return 'Material';
  if (kind === 'AUDIO') return 'Audio';
  return 'Lectura';
}
