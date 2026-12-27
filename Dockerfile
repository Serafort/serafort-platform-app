# syntax=docker/dockerfile:1.7
# =============================================================================
# @serafort/app — production static image (nginx)
# -----------------------------------------------------------------------------
# Build from the REPOSITORY ROOT (pnpm workspace with hoisted linker).
# All VITE_* values are baked into the browser bundle at build time — runtime
# env vars passed to nginx do NOT affect the built SPA.
#
#   docker build --platform linux/amd64 \
#     --build-arg VITE_API_URL=https://api.serafort.com \
#     --build-arg VITE_STORAGE_ENCRYPTION_KEY=<64-hex-chars> \
#     -t serafort-platform-app:local .
# =============================================================================

FROM node:24-bookworm-slim AS builder
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.32.1 --activate

# Omit .npmrc intentionally: pnpm-workspace.yaml already configures hoisted
# linker settings, and copying .npmrc without GITHUB_TOKEN causes warnings.
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY app/package.json ./app/
COPY packages/ ./packages/

RUN pnpm install --frozen-lockfile

COPY app/ ./app/

# Build-time Vite configuration (matches .github/workflows/release.yml)
ARG VITE_API_URL=https://api.serafort.com
ARG VITE_API_PREFIX=/api
ARG VITE_API_VERSION=v1
ARG VITE_API_TIMEOUT=15000
ARG VITE_APP_NAME=Serafort
ARG VITE_APP_DESCRIPTION="TrustKey Platform"
ARG VITE_APP_VERSION=0.0.0
ARG VITE_TENANT_ID=default
ARG VITE_STORAGE_ENCRYPTION_KEY=""
ARG VITE_SENTRY_DSN=""
ARG VITE_SENTRY_ENVIRONMENT=production
ARG VITE_SENTRY_TRACES_SAMPLE_RATE=0.1

ENV NODE_ENV=production \
    VITE_API_URL=${VITE_API_URL} \
    VITE_API_PREFIX=${VITE_API_PREFIX} \
    VITE_API_VERSION=${VITE_API_VERSION} \
    VITE_API_TIMEOUT=${VITE_API_TIMEOUT} \
    VITE_APP_NAME=${VITE_APP_NAME} \
    VITE_APP_DESCRIPTION=${VITE_APP_DESCRIPTION} \
    VITE_APP_VERSION=${VITE_APP_VERSION} \
    VITE_TENANT_ID=${VITE_TENANT_ID} \
    VITE_STORAGE_ENCRYPTION_KEY=${VITE_STORAGE_ENCRYPTION_KEY} \
    VITE_SENTRY_DSN=${VITE_SENTRY_DSN} \
    VITE_SENTRY_ENVIRONMENT=${VITE_SENTRY_ENVIRONMENT} \
    VITE_SENTRY_TRACES_SAMPLE_RATE=${VITE_SENTRY_TRACES_SAMPLE_RATE}

RUN pnpm -r --filter "./packages/**" run build
RUN pnpm --filter @serafort/app run build


FROM nginx:alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
