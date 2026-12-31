import { PublicHeader } from '@/components/PublicHeader';
import { LandingHero } from '@/components/LandingHero';

const benefits = [
  { title: 'Cursos y temarios', text: 'El alumno entra a sus clases, materiales y enlaces desde el teléfono o la computadora.' },
  { title: 'Exámenes y progreso', text: 'La academia publica evaluaciones y ve el avance de cada estudiante.' },
  { title: 'Tutor personal', text: 'Fuera de clase, el alumno practica con un tutor que consulta su campus y le deja una pregunta para seguir.' },
];

const courses = [
  'Inglés desde cero',
  'Call center',
  'Entrevistas',
  'Atención al cliente',
  'Correos y chat',
  'Pronunciación',
  'Ventas',
];

export default function HomePage() {
  return (
    <main className="landing">
      <div className="orb orb-a" aria-hidden="true" />
      <div className="orb orb-b" aria-hidden="true" />
      <PublicHeader />
      <LandingHero />

      <section className="shell course-marquee reveal delay-3" aria-label="Cursos del campus">
        <div className="course-track">
          {[...courses, ...courses].map((course, index) => (
            <span key={`${course}-${index}`}>{course}</span>
          ))}
        </div>
      </section>

      <section className="shell cards-3 landing-benefits">
        {benefits.map((item, index) => (
          <article key={item.title} className={`card benefit-card reveal delay-${index + 1}`}>
            <h3>{item.title}</h3>
            <p className="muted">{item.text}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
