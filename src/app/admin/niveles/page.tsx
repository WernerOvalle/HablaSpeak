import { prisma } from '@/lib/prisma';
import { LevelAdmin } from '@/components/LevelAdmin';
import { ensureKnownLevels, listLevels } from '@/lib/level-catalog';

export default async function AdminLevelsPage() {
  await ensureKnownLevels();
  const levels = await listLevels();
  const rows = await Promise.all(levels.map(async (level) => ({
    id: level.id,
    name: level.name,
    students: await prisma.user.count({ where: { role: 'STUDENT', level: level.name } }),
    courses: await prisma.course.count({ where: { level: level.name } }),
  })));

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div>
        <h2 style={{ marginBottom: 6 }}>Niveles</h2>
        <p className="muted">Mantén el catálogo de niveles. Los alumnos, cursos y temarios se agrupan con esta lista.</p>
      </div>
      <LevelAdmin levels={rows} />
    </div>
  );
}
