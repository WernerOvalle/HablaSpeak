import { prisma } from './prisma';
import { normalizeLevel } from './levels';

export async function listLevels() {
  return prisma.level.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
  });
}

export async function listLevelNames() {
  const levels = await listLevels();
  return levels.map((level) => level.name);
}

export async function levelCatalog(publishedOnly: boolean) {
  const [levels, courses] = await Promise.all([
    listLevels(),
    prisma.course.findMany({
      where: publishedOnly ? { published: true } : undefined,
      orderBy: { sortOrder: 'asc' },
      include: { modules: { orderBy: { sortOrder: 'asc' }, select: { id: true, title: true } } },
    }),
  ]);

  return levels.map((level) => ({
    id: level.id,
    name: level.name,
    courses: courses
      .filter((course) => course.level.toLowerCase() === level.name.toLowerCase())
      .map((course) => ({
        id: course.id,
        slug: course.slug,
        title: course.title,
        summary: course.summary,
        published: course.published,
        modules: course.modules,
      })),
  }));
}

export async function findCatalogLevel(value: unknown) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const names = await listLevelNames();
  const matched = names.find((name) => name.toLowerCase() === value.trim().toLowerCase());
  if (!matched) return null;
  return prisma.level.findUnique({ where: { name: matched } });
}

export async function resolveCatalogLevel(value: unknown) {
  const names = await listLevelNames();
  if (!names.length) return null;
  if (typeof value === 'string' && value.trim()) {
    const found = await findCatalogLevel(value);
    return found?.name || null;
  }
  return normalizeLevel(names[0], names);
}

export async function ensureKnownLevels() {
  const [courses, students, levels] = await Promise.all([
    prisma.course.findMany({ select: { level: true } }),
    prisma.user.findMany({ where: { role: 'STUDENT' }, select: { level: true } }),
    prisma.level.findMany({ select: { name: true, sortOrder: true } }),
  ]);
  const known = new Set(levels.map((level) => level.name.toLowerCase()));
  let nextOrder = levels.reduce((max, level) => Math.max(max, level.sortOrder), 0);
  const missing = [...courses, ...students]
    .map((item) => item.level.trim())
    .filter((name) => name && !known.has(name.toLowerCase()));

  for (const name of [...new Set(missing)]) {
    nextOrder += 1;
    await prisma.level.create({ data: { name, sortOrder: nextOrder } });
    known.add(name.toLowerCase());
  }
}
