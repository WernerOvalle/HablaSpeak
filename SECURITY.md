# Seguridad de HablaCampus

## Controles de la aplicación

- Contraseñas con scrypt y comparación en tiempo constante.
- Sesión JWT de 8 horas.
- Bloqueo temporal después de 8 intentos fallidos.
- Rutas de alumno y admin protegidas en middleware y en cada API.
- Mutaciones rechazan origen cruzado.
- Límite de intentos en registro, asesorías, tutor y exámenes.
- Enlaces de contenido solo `https` de YouTube, Vimeo, Drive, Docs o Zoom.
- Las respuestas correctas del examen no se envían al navegador antes de entregar.
- Registro de auditoría para acciones de administración.
- Cabeceras de seguridad y política de contenido en todas las rutas.
- Un alumno no puede entrar al panel ni usar las API de administración.
- Las respuestas correctas del examen no viajan al navegador antes de entregar.
- `pnpm test` y `pnpm test:security` cubren estos controles.

## Cadena de suministro

Ver `pnpm-workspace.yaml` y `.npmrc`.

No uses `npm install`. No desactives `minimumReleaseAge` ni `allowBuilds` sin revisar el paquete.

Las notificaciones usan `sileo` 0.1.6. La familia de `motion` queda fijada en versiones publicadas hace más de 7 días, sin scripts de instalación.

## Antes de producción

- Cambia `NEXTAUTH_SECRET`, las claves de demo y la contraseña de PostgreSQL.
- Sirve la app detrás de HTTPS.
- No publiques `.env`.
- Conserva los respaldos diarios del volumen `backups` fuera del servidor.
- Administración puede restablecer la contraseña de un alumno. Esa acción queda en auditoría.
