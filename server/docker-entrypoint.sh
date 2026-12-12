#!/bin/sh
set -e

case "$DATABASE_URL" in
  postgres://*|postgresql://*)
    echo "Detected PostgreSQL DATABASE_URL, generating PostgreSQL Prisma Client and pushing schema..."
    npx prisma generate --schema=prisma/schema.postgresql.prisma
    npx prisma db push --schema=prisma/schema.postgresql.prisma --skip-generate
    ;;
  *)
    if [ -z "$DATABASE_URL" ]; then
      export DATABASE_URL="file:/app/server/prisma/dev.db"
    fi
    echo "Using SQLite DATABASE_URL ($DATABASE_URL), pushing schema..."
    npx prisma db push --skip-generate
    ;;
esac

exec node dist/index.js
