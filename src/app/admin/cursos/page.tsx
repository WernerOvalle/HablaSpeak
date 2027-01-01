import { prisma } from '@/lib/prisma';
import { CourseAdminForm, ModuleAdminForm } from '@/components/AdminForms';

export default async function AdminCoursesPage() {
  const courses = await prisma.course.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { modules: { include: { contents: true } } },
  });

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <CourseAdminForm />
      <ModuleAdminForm courses={courses.map((course) => ({ id: course.id, title: course.title }))} />
      {courses.map((course) => (
        <article key={course.id} className="card" style={{ padding: 16 }}>
          <h2 style={{ marginTop: 0 }}>{course.title}</h2>
          <p className="muted">{course.summary}</p>
          {course.modules.map((mod) => (
            <p key={mod.id}>{mod.title} · {mod.contents.length} contenidos</p>
          ))}
        </article>
      ))}
    </div>
  );
}
