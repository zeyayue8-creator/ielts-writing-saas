FROM node:20-alpine AS builder
WORKDIR /app

RUN apk add --no-cache openssl

COPY client/package*.json ./client/
RUN npm --prefix client ci

COPY server/package*.json ./server/
RUN npm --prefix server ci

COPY client ./client
RUN npm --prefix client run build

COPY server ./server
RUN cd server && npx prisma generate --schema=prisma/schema.postgresql.prisma && npm run build

FROM node:20-alpine AS runner
WORKDIR /app/server
ENV NODE_ENV=production
ENV PORT=8080

RUN apk add --no-cache openssl

COPY --from=builder /app/server/package*.json ./
COPY --from=builder /app/server/node_modules ./node_modules
COPY --from=builder /app/server/dist ./dist
COPY --from=builder /app/server/prisma ./prisma
COPY --from=builder /app/server/docker-entrypoint.sh ./docker-entrypoint.sh
COPY --from=builder /app/client/dist /app/client/dist

RUN sed -i 's/\r$//' ./docker-entrypoint.sh && chmod +x ./docker-entrypoint.sh

EXPOSE 8080
CMD ["sh", "./docker-entrypoint.sh"]
