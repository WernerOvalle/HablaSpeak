#!/bin/sh
set -eu

mkdir -p /backups

while true; do
  stamp=$(date -u +%Y%m%dT%H%M%SZ)
  tmp="/tmp/hablacampus-${stamp}.sql"
  if pg_dump -h db -U "${POSTGRES_USER}" "${POSTGRES_DB}" > "$tmp"; then
    gzip -c "$tmp" > "/backups/hablacampus-${stamp}.sql.gz"
    rm -f "$tmp"
    ls -1t /backups/hablacampus-*.sql.gz 2>/dev/null | tail -n +8 | while read -r old; do
      rm -f "$old"
    done
  else
    rm -f "$tmp"
    echo "El respaldo falló; se reintentará."
  fi
  sleep 86400
done
