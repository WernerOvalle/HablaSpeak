import Link from 'next/link';
import { FoldPanel } from './FoldPanel';

type CatalogCourse = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  published: boolean;
  modules: { id: string; title: string }[];
};

type CatalogLevel = {
  id: string;
  name: string;
  courses: CatalogCourse[];
};

export function LevelCatalog({
  levels,
  studentLevel,
  linkCourses,
}: {
  levels: CatalogLevel[];
  studentLevel?: string;
  linkCourses?: boolean;
}) {
  if (!levels.length) {
    return <p className="muted">El catálogo todavía no tiene niveles.</p>;
  }

  return (
    <div className="level-catalog">
      {levels.map((level) => {
        const yours = studentLevel && level.name.toLowerCase() === studentLevel.toLowerCase();
        return (
          <div key={level.id} id={`nivel-${level.id}`}>
            <FoldPanel
              title={yours ? `Tu nivel · ${level.name}` : level.name}
              hint={`${level.courses.length} curso(s)`}
              open={Boolean(yours) || levels.length === 1}
            >
              {level.courses.length === 0 ? (
                <p className="muted">Este nivel todavía no tiene cursos.</p>
              ) : (
                <div className="level-catalog-courses">
                  {level.courses.map((course) => (
                    <article key={course.id}>
                      <h3>{course.title}</h3>
                      <p className="muted">{course.summary}</p>
                      {!course.published ? <p className="muted">Borrador</p> : null}
                      {course.modules.length ? (
                        <ul>
                          {course.modules.map((mod) => <li key={mod.id}>{mod.title}</li>)}
                        </ul>
                      ) : <p className="muted">Sin módulos en el temario.</p>}
                      {linkCourses && course.published ? (
                        <Link href={`/app/cursos/${course.slug}`} className="btn btn-primary">Abrir temario</Link>
                      ) : null}
                    </article>
                  ))}
                </div>
              )}
            </FoldPanel>
          </div>
        );
      })}
    </div>
  );
}
