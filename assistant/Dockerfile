# Build from the repository root: docker build -f assistant/Dockerfile -t wander-assistent .
FROM node:24-slim AS build
WORKDIR /site/assistant
COPY assistant/package.json assistant/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY _posts /site/_posts
COPY _pages /site/_pages
COPY _data /site/_data
COPY assistant/tsconfig.json ./
COPY assistant/scripts ./scripts
COPY assistant/src ./src
COPY assistant/web ./web
RUN npm run build

FROM node:24-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /site/assistant/dist/server.mjs ./
USER node
EXPOSE 8787
CMD ["node", "server.mjs"]
