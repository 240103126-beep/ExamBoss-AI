FROM node:25.9.0-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY scripts ./scripts
COPY worker ./worker
COPY web ./web
COPY assets ./assets
COPY drizzle ./drizzle
COPY .openai/hosting.json .openai/hosting.json
RUN npm run build && npm prune --omit=dev
FROM node:25.9.0-bookworm-slim AS runtime
RUN apt-get update && apt-get upgrade -y && rm -rf /var/lib/apt/lists/* /usr/local/lib/node_modules/npm /opt/yarn* /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/yarn /usr/local/bin/yarnpkg
ENV NODE_ENV=production PORT=8080 HOST=0.0.0.0
WORKDIR /app
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/drizzle ./drizzle
COPY --chown=node:node runtime ./runtime
COPY --chown=node:node scripts/oncall ./scripts/oncall
COPY --chown=node:node package.json openapi.yaml ./
USER node
EXPOSE 8080
CMD ["node","runtime/server.mjs"]
