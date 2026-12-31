import Link from 'next/link';
import { PublicHeader } from '@/components/PublicHeader';

const benefits = [
  { title: 'Cursos y temarios', text: 'El alumno entra a sus clases, materiales y enlaces desde el teléfono o la computadora.' },
  { title: 'Exámenes y progreso', text: 'La academia publica evaluaciones y ve el avance de cada estudiante.' },
  { title: 'Tutor personal', text: 'Fuera de clase, el alumno practica con un tutor y recibe una pregunta para seguir.' },
];

export default function HomePage() {
  return (
    <main>
      <PublicHeader />
      <section className="shell hero-grid" style={{ padding: '28px 0 48px' }}>
        <div>
          <span className="chip">Campus para estudiantes</span>
          <h1 style={{ fontSize: 'clamp(40px, 7vw, 72px)', lineHeight: 0.95, margin: '16px 0' }}>
            Inglés para el trabajo, con tu campus en el bolsillo.
          </h1>
          <p className="muted" style={{ fontSize: 20, maxWidth: 560 }}>
            Entra a tus cursos, temarios, exámenes y tutor personal. La práctica sigue disponible 24/7, también fuera de clase.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 22 }}>
            <Link href="/login" className="btn btn-primary">Entrar al campus</Link>
            <Link href="/asesoria" className="btn btn-accent">Pedir información</Link>
          </div>
          <div style={{ marginTop: 28 }}>
            <strong style={{ fontSize: 28 }}>24/7</strong>
            <div className="muted">práctica y tutor</div>
          </div>
        </div>
        <div className="card" style={{ padding: 22 }}>
          <p className="chip">Vista del alumno</p>
          <h2 style={{ marginTop: 12 }}>Hoy toca: apertura de llamada</h2>
          <p className="muted">Inglés para call center</p>
          <div style={{ display: 'grid', gap: 10, marginTop: 16 }}>
            {['Saludo profesional', 'Confirmar el problema', 'Cerrar con siguiente paso'].map((item, index) => (
              <div key={item} style={{ display: 'flex', justifyContent: 'space-between', padding: 12, borderRadius: 16, background: 'var(--bg)' }}>
                <span>{item}</span>
                <strong>{index === 0 ? 'Listo' : 'Pendiente'}</strong>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 16 }}>Racha de práctica: <strong>6 días</strong></p>
        </div>
      </section>

      <section className="shell cards-3" style={{ paddingBottom: 48 }}>
        {benefits.map((item) => (
          <article key={item.title} className="card" style={{ padding: 20 }}>
            <h3>{item.title}</h3>
            <p className="muted">{item.text}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
