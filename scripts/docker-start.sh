#!/bin/sh
set -eu

tries=0
until pnpm exec prisma migrate deploy; do
  tries=$((tries + 1))
  if [ "$tries" -ge 20 ]; then
    echo "No se pudo aplicar migraciones: la base de datos no respondió."
    exit 1
  fi
  echo "Esperando a PostgreSQL..."
  sleep 2
done

if [ "${SEED_ON_START:-true}" = "true" ]; then
  pnpm db:seed
fi

exec pnpm start
