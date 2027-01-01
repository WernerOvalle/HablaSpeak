export function normalizeLevel(value: unknown, names: string[] = [], fallback?: string) {
  const safeFallback = fallback || names[0] || 'Inicial';
  if (typeof value !== 'string' || !value.trim()) return safeFallback;
  const clean = value.trim();
  if (!names.length) return clean;
  return names.find((name) => name.toLowerCase() === clean.toLowerCase()) || clean;
}

export function groupByLevel<T>(items: T[], readLevel: (item: T) => string, names: string[]) {
  const ordered = names.length ? names : [...new Set(items.map((item) => normalizeLevel(readLevel(item), names)))];
  const groups = ordered.map((level) => ({
    level,
    items: items.filter((item) => normalizeLevel(readLevel(item), names) === level),
  }));
  const extras = [...new Set(items.map((item) => normalizeLevel(readLevel(item), names)))]
    .filter((level) => !ordered.includes(level))
    .map((level) => ({
      level,
      items: items.filter((item) => normalizeLevel(readLevel(item), names) === level),
    }));
  return [...groups, ...extras].filter((group) => group.items.length > 0);
}

export function groupByLevelPreferred<T>(items: T[], readLevel: (item: T) => string, preferred: string, names: string[]) {
  const groups = groupByLevel(items, readLevel, names);
  const level = normalizeLevel(preferred, names);
  return [...groups.filter((group) => group.level === level), ...groups.filter((group) => group.level !== level)];
}
