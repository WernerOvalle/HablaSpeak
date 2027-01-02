# HablaCampus

Plataforma para aprender inglés, pensada para academias en Guatemala y Centroamérica.

Es un producto B2B: la academia lo usa en su propio servidor. Incluye campus del alumno, panel de administración, cursos, temarios, enlaces de contenido, exámenes, tutor personal y laboratorio de práctica. Administración crea alumnos, activa o desactiva su membresía, restablece contraseñas y ve el progreso de cada estudiante. Cada alumno puede cambiar su propia contraseña. Las notas de estudio del alumno se guardan solo en su navegador y se pueden exportar en Markdown. El material de los cursos se publica como enlace de descarga: el servidor guarda el texto de la lección y el enlace, no el archivo. El acceso empieza solo con contraseña. Cada alumno y cada administrador puede activar un código OTP opcional y desactivarlo después. Si alguien pierde la app de autenticación, administración puede desactivar ese código.

## Cuentas de demostración

- Admin: `admin@hablacampus.demo` / `CampusAdmin#2026!`
- Alumno: `estudiante@hablacampus.demo` / `CampusStudent#2026!`

Cambia estas claves antes de vender o publicar.

## Arranque con Docker

El proyecto se ejecuta con Docker Compose.

1. Copia `.env.example` a `.env`.
2. Completa `POSTGRES_PASSWORD`, `NEXTAUTH_SECRET` y las claves de demostración. Si una clave tiene `#`, escríbela entre comillas.
3. Arranca con `docker compose up --build`.
4. Abre `http://localhost:3000`.

El contenedor aplica las migraciones al iniciar. El seed solo crea datos de demostración que falten: no restablece contraseñas ni reescribe temarios que la academia ya editó. Para un arranque sin seed, usa `SEED_ON_START=false`.

Comandos útiles dentro del contenedor:

- `docker compose exec hablacampus pnpm typecheck`
- `docker compose exec hablacampus pnpm test`
- `docker compose exec hablacampus pnpm test:security`
- `docker compose exec hablacampus pnpm exec prisma migrate deploy`
- `docker compose exec hablacampus pnpm db:seed`

## Respaldo de PostgreSQL

El servicio `backup` guarda un volcado diario en el volumen `backups` y conserva los últimos 7 archivos.

Para copiar un respaldo fuera del servidor:

```bash
docker compose exec backup ls /backups
docker compose cp backup:/backups ./respaldos
```

Para restaurar un archivo:

```bash
gunzip -c respaldos/hablacampus-FECHA.sql.gz | docker compose exec -T db psql -U hablacampus -d hablacampus
```

## Despliegue en Dokploy

Usa el `docker-compose.yml` del repositorio. En Dokploy define al menos:

- `POSTGRES_PASSWORD`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL` con la URL pública HTTPS
- `ADMIN_PASSWORD` y `STUDENT_PASSWORD` de demostración, o cambia esas cuentas después del primer arranque

El servicio de la app escucha en el puerto `3000`. Activa HTTPS en el dominio. El micrófono del navegador y el inicio de sesión necesitan esa conexión segura.

Más detalle en `DEPLOY_GUIDE.md`.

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
