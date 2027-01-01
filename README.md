# HablaCampus

Plataforma de inglés para el trabajo, pensada para academias en Guatemala y Centroamérica.

Es un producto B2B: la academia lo usa en su propio servidor. Incluye campus del alumno, panel de administración, cursos, temarios, enlaces de contenido, exámenes, tutor personal y laboratorio de práctica.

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

Si existen `GROQ_API_KEY` u `OPENROUTER_API_KEY`, el tutor usa ese proveedor.
Si no hay clave, el tutor responde en modo de práctica local para que la demo siga funcionando.
