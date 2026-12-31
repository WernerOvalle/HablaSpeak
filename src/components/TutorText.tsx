function cleanTutorText(text: string) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/^>\s?/gm, '')
    .replace(/^---+$/gm, '')
    .replace(/`([^`]+)`/g, '$1')
    .trim();
}

export function TutorText({ text }: { text: string }) {
  return <p>{cleanTutorText(text)}</p>;
}
