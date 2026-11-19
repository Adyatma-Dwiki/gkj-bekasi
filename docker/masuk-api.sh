#!/bin/sh
# migrate deploy and the seed both converge if they run again. Retry only while Postgres is still refusing connections.
set -eu
cd /app/apps/api
export PATH="/app/node_modules/.bin:/app/apps/api/node_modules/.bin:$PATH"

n=0
while true; do
  if prisma migrate deploy > /tmp/prisma-migrate.log 2>&1; then
    break
  fi
  if grep -E -q 'P1001|P1017|ECONNREFUSED|Can.t reach database' /tmp/prisma-migrate.log; then
    n=$((n + 1))
    if [ "$n" -ge 30 ]; then
      echo "postgres belum menerima koneksi" >&2
      exit 1
    fi
    echo "menunggu postgres" >&2
    sleep 2
    continue
  fi
  grep -v 'postgresql://' /tmp/prisma-migrate.log >&2 || true
  exit 1
done
rm -f /tmp/prisma-migrate.log

tsx prisma/seed.ts
exec tsx src/main.ts
