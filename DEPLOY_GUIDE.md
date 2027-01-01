# HablaCampus — guía de despliegue

Esta guía sirve para subir HablaCampus a un servidor con Docker y Dokploy.

## Requisitos

- Un servidor con Docker y Dokploy.
- El repositorio `WernerOvalle/HablaSpeak`.
- Un dominio con HTTPS. El dictado del navegador no funciona en HTTP.

## Variables de entorno

Copia `.env.example` y define valores propios. No subas `.env` al repositorio.

| Variable | Uso |
| --- | --- |
| `POSTGRES_PASSWORD` | Contraseña de PostgreSQL |
| `NEXTAUTH_SECRET` | Secreto largo de sesión |
| `NEXTAUTH_URL` | URL pública, por ejemplo `https://campus.tudominio.com` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Cuenta de administración de demostración |
| `STUDENT_EMAIL` / `STUDENT_PASSWORD` | Cuenta de alumno de demostración |
| `OPENROUTER_API_KEY` o `GROQ_API_KEY` | Tutor con modelo externo. Si faltan, el tutor usa el modo local |
| `SEED_ON_START` | `true` en el primer arranque. El seed no pisa contraseñas ni temarios ya editados |

Si una clave contiene `#`, escríbela entre comillas.

## Arranque local

```bash
docker compose up --build
```

La app queda en `http://localhost:3000`.

## Dokploy

1. Crea un proyecto y un servicio Docker Compose.
2. Conecta GitHub y elige el repositorio `WernerOvalle/HablaSpeak`.
3. Usa la rama que quieras desplegar y el archivo `docker-compose.yml`.
4. Pega las variables de entorno en la pestaña Environment.
5. Publica el dominio en el puerto `3000` y activa HTTPS.
6. Actualiza `NEXTAUTH_URL` a esa URL HTTPS y vuelve a desplegar.

Dokploy construye la imagen desde el `Dockerfile`. Al arrancar, la app espera a que PostgreSQL esté sano, aplica migraciones y, si `SEED_ON_START=true`, crea solo los datos de demostración que falten.

## Salud y respaldos

- Salud de la app: `GET /api/health`
- El servicio `backup` escribe un volcado diario en el volumen `backups` y guarda los últimos 7.

Copiar respaldos:

```bash
docker compose cp backup:/backups ./respaldos
```

Restaurar:

```bash
gunzip -c respaldos/hablacampus-FECHA.sql.gz | docker compose exec -T db psql -U hablacampus -d hablacampus
```

## Después del primer acceso

1. Entra como administración.
2. Cambia la contraseña de demostración.
3. Crea los alumnos reales.
4. Ajusta cursos, temarios y exámenes.
5. Cuando la academia ya tenga sus datos, puedes poner `SEED_ON_START=false`.
