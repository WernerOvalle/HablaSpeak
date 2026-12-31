import { prisma } from '@/lib/prisma';
import { ContentAdminForm, CourseAdminForm, ModuleAdminForm } from '@/components/AdminForms';
import { contentKindLabel } from '@/lib/content-label';

export default async function AdminCoursesPage() {
  const courses = await prisma.course.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { modules: { orderBy: { sortOrder: 'asc' }, include: { contents: { orderBy: { sortOrder: 'asc' } } } } },
  });
  const modules = courses.flatMap((course) =>
    course.modules.map((mod) => ({ id: mod.id, label: `${course.title} · ${mod.title}` }))
  );

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <CourseAdminForm />
      <ModuleAdminForm courses={courses.map((course) => ({ id: course.id, title: course.title }))} />
      {modules.length ? <ContentAdminForm modules={modules} /> : null}
      {courses.map((course) => (
        <article key={course.id} className="card" style={{ padding: 16 }}>
          <h2 style={{ marginTop: 0 }}>{course.title}</h2>
          <p className="muted">{course.summary}</p>
          {course.modules.map((mod) => (
            <section key={mod.id} style={{ marginTop: 12 }}>
              <strong>{mod.title}</strong>
              <p className="muted">{mod.goal}</p>
              {mod.contents.map((content) => (
                <p key={content.id}>{content.title} · {contentKindLabel(content.kind)}</p>
              ))}
            </section>
          ))}
        </article>
      ))}
    </div>
  );
}
