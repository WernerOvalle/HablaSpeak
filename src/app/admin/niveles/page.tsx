import { prisma } from '@/lib/prisma';
import { LevelAdmin } from '@/components/LevelAdmin';
import { LevelCatalog } from '@/components/LevelCatalog';
import { ensureKnownLevels, levelCatalog, listLevels } from '@/lib/level-catalog';
import { FoldPanel } from '@/components/FoldPanel';

export default async function AdminLevelsPage() {
  await ensureKnownLevels();
  const [levels, catalog] = await Promise.all([
    listLevels(),
    levelCatalog(false),
  ]);
  const rows = await Promise.all(levels.map(async (level) => ({
    id: level.id,
    name: level.name,
    students: await prisma.user.count({ where: { role: 'STUDENT', level: level.name } }),
    courses: await prisma.course.count({ where: { level: level.name } }),
  })));

  return (
    <div className="page-stack">
      <div>
        <h2 style={{ marginBottom: 6 }}>Catálogo de niveles</h2>
        <p className="muted">Estos son los niveles de la academia, con los cursos y temarios de cada uno.</p>
      </div>
      <LevelCatalog levels={catalog} />
      <FoldPanel title="Mantener niveles" open>
        <p className="muted">Crea, renombra, ordena o elimina niveles. El catálogo de arriba se actualiza con estos cambios.</p>
        <LevelAdmin levels={rows} />
      </FoldPanel>
    </div>
  );
}
