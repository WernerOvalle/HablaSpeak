import { prisma } from '@/lib/prisma';
import { ContentAdminForm, CourseAdminForm, ModuleAdminForm } from '@/components/AdminForms';
import { CourseLevelSelect } from '@/components/CourseLevelSelect';
import { contentKindLabel } from '@/lib/content-label';
import { groupByLevel, normalizeLevel } from '@/lib/levels';
import { listLevelNames } from '@/lib/level-catalog';
import { FoldPanel } from '@/components/FoldPanel';

export default async function AdminCoursesPage() {
  const [courses, levelNames] = await Promise.all([
    prisma.course.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { modules: { orderBy: { sortOrder: 'asc' }, include: { contents: { orderBy: { sortOrder: 'asc' } } } } },
    }),
    listLevelNames(),
  ]);
  const modules = courses.flatMap((course) =>
    course.modules.map((mod) => ({ id: mod.id, label: `${normalizeLevel(course.level, levelNames)} · ${course.title} · ${mod.title}` }))
  );
  const groups = groupByLevel(courses, (course) => course.level, levelNames);

  return (
    <div className="page-stack">
      <FoldPanel title="Crear curso" open>
        <CourseAdminForm levels={levelNames} />
      </FoldPanel>
      <FoldPanel title="Agregar módulo">
        <ModuleAdminForm courses={courses.map((course) => ({ id: course.id, title: `${normalizeLevel(course.level, levelNames)} · ${course.title}` }))} />
      </FoldPanel>
      {modules.length ? (
        <FoldPanel title="Subir lección y material">
          <ContentAdminForm modules={modules} />
        </FoldPanel>
      ) : null}
      {groups.map((group) => (
        <FoldPanel key={group.level} title={`Cursos y temarios · ${group.level}`} hint={`${group.items.length}`} open>
          {group.items.map((course) => (
            <FoldPanel key={course.id} title={course.title} hint={normalizeLevel(course.level, levelNames)}>
              <p className="muted">{course.summary}</p>
              <CourseLevelSelect courseId={course.id} level={normalizeLevel(course.level, levelNames)} courseTitle={course.title} levels={levelNames} />
              {course.modules.map((mod) => (
                <section key={mod.id}>
                  <strong>{mod.title}</strong>
                  <p className="muted">{mod.goal}</p>
                  {mod.contents.map((content) => (
                    <p key={content.id}>
                      {content.title} · {contentKindLabel(content.kind)}
                      {content.downloadUrl ? ' · enlace de descarga' : ''}
                    </p>
                  ))}
                </section>
              ))}
            </FoldPanel>
          ))}
        </FoldPanel>
      ))}
    </div>
  );
}
