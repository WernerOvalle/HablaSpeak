import { getCurrentUser } from '@/lib/session';
import { LevelCatalog } from '@/components/LevelCatalog';
import { levelCatalog } from '@/lib/level-catalog';
import { normalizeLevel } from '@/lib/levels';

export default async function StudentLevelCatalogPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const levels = await levelCatalog(true);
  const names = levels.map((level) => level.name);
  const studentLevel = normalizeLevel(user.level, names);

  return (
    <main style={{ display: 'grid', gap: 16 }}>
      <div>
        <h1>Catálogo de niveles</h1>
        <p className="muted">Tu nivel es {studentLevel}. Aquí están todos los niveles de la academia, con sus cursos y temarios.</p>
      </div>
      <LevelCatalog levels={levels} studentLevel={studentLevel} linkCourses />
    </main>
  );
}
