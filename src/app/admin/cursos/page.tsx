import { prisma } from '@/lib/prisma';
import { ContentAdminForm, CourseAdminForm, ModuleAdminForm } from '@/components/AdminForms';
import { CourseLevelSelect } from '@/components/CourseLevelSelect';
import { contentKindLabel } from '@/lib/content-label';
import { groupByLevel, normalizeLevel } from '@/lib/levels';
import { listLevelNames } from '@/lib/level-catalog';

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
    <div style={{ display: 'grid', gap: 16 }}>
      <CourseAdminForm levels={levelNames} />
      <ModuleAdminForm courses={courses.map((course) => ({ id: course.id, title: `${normalizeLevel(course.level, levelNames)} · ${course.title}` }))} />
      {modules.length ? <ContentAdminForm modules={modules} /> : null}
      {groups.map((group) => (
        <section key={group.level} className="level-stack">
          <div className="level-head">
            <h2>Cursos y temarios · {group.level}</h2>
            <span className="chip">{group.items.length}</span>
          </div>
          {group.items.map((course) => (
            <article key={course.id} className="card" style={{ padding: 16, display: 'grid', gap: 10 }}>
              <div>
                <span className="chip">{normalizeLevel(course.level, levelNames)}</span>
                <h2 style={{ marginTop: 8 }}>{course.title}</h2>
                <p className="muted">{course.summary}</p>
              </div>
              <CourseLevelSelect courseId={course.id} level={normalizeLevel(course.level, levelNames)} courseTitle={course.title} levels={levelNames} />
              {course.modules.map((mod) => (
                <section key={mod.id} style={{ marginTop: 4 }}>
                  <strong>{mod.title}</strong>
                  <p className="muted">{mod.goal}</p>
                  {mod.contents.map((content) => (
                    <p key={content.id}>{content.title} · {contentKindLabel(content.kind)}</p>
                  ))}
                </section>
              ))}
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}
