# Limolama webshop · productie-image (ook gebruikt voor de online testversie)
FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Build zonder echte data: de database wordt bij de eerste start in DATA_DIR aangemaakt
RUN DATA_DIR=/tmp/build-data NODE_OPTIONS=--max-old-space-size=1536 npx next build --webpack

FROM node:22-bookworm-slim AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0 DATA_DIR=/data
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
RUN mkdir -p /data && chown -R node:node /data /app
USER node
EXPOSE 3000
# Render/Kubernetes zet HOSTNAME op de containernaam; forceer luisteren op alle interfaces
CMD ["sh", "-c", "HOSTNAME=0.0.0.0 exec node server.js"]
