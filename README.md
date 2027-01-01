# HablaCampus

Plataforma de inglés para el trabajo, pensada para academias en Guatemala y Centroamérica.

Es un producto B2B: la academia lo usa en su propio servidor. Incluye campus del alumno, panel de administración, cursos, temarios, enlaces de contenido, exámenes, tutor personal y laboratorio de práctica. Administración crea alumnos, activa o desactiva su membresía, y cada alumno puede cambiar su contraseña.

## Cuentas de demostración

- Admin: `admin@hablacampus.demo` / `CampusAdmin#2026!`
- Alumno: `estudiante@hablacampus.demo` / `CampusStudent#2026!`

Cambia estas claves antes de vender o publicar.

## Desarrollo local

1. Copia `.env.example` a `.env` y completa `DATABASE_URL` y `NEXTAUTH_SECRET`.
2. Instala con `pnpm install --frozen-lockfile`.
3. Aplica la base con `pnpm db:migrate` y `pnpm db:seed`.
4. Arranca con `pnpm dev`.

## Seguridad de dependencias

- Solo pnpm, con lockfile obligatorio.
- Espera de 7 días antes de instalar versiones nuevas.
- Scripts de instalación permitidos solo para Prisma.
- Dependencias transitivas bloqueadas si vienen de git o tarball.
- `pnpm audit --prod` debe quedar sin hallazgos altos.

## Tutor IA

Si existen `GROQ_API_KEY` u `OPENROUTER_API_KEY`, el tutor usa ese proveedor con llamadas a herramientas del campus: cursos, temario, progreso, exámenes y siguiente lección.
Si no hay clave, el tutor responde en modo de práctica local y consulta esas mismas herramientas para que la demo siga funcionando.

La voz usa el navegador: dictado con reconocimiento de voz y lectura con las voces del sistema. No requiere una clave ni créditos. En Chrome o Edge el dictado funciona mejor.
