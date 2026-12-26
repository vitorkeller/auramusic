# Estágio 1: dependências (fica em cache enquanto o package-lock não mudar)
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# Estágio 2: build de produção
FROM node:24-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# O destino do rewrite /api é gravado durante o build
ARG API_URL=http://api:8000
ENV API_URL=$API_URL \
	NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# Estágio 3: imagem final com o servidor "standalone" do Next.js
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production \
	NEXT_TELEMETRY_DISABLED=1 \
	HOSTNAME=0.0.0.0 \
	PORT=3000

COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

USER node
EXPOSE 3000
CMD ["node", "server.js"]
