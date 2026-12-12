#!/bin/sh
set -e

case "$DATABASE_URL" in
  postgres://*|postgresql://*)
    echo "Detected PostgreSQL DATABASE_URL, normalizing connection string and pushing schema..."
    export DATABASE_URL=$(echo "$DATABASE_URL" | sed 's/&channel_binding=require//g; s/?channel_binding=require&/?/g')
    npx prisma db push --schema=prisma/schema.postgresql.prisma --skip-generate
    ;;
  *)
    if [ -z "$DATABASE_URL" ]; then
      export DATABASE_URL="file:/app/server/prisma/dev.db"
    fi
    echo "Using SQLite DATABASE_URL ($DATABASE_URL), generating client and pushing schema..."
    npx prisma generate --schema=prisma/schema.prisma
    npx prisma db push --schema=prisma/schema.prisma --skip-generate
    ;;
esac

exec node dist/index.js
