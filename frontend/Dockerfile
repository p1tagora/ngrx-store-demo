# syntax=docker/dockerfile:1
#
# One Dockerfile for both Angular apps. Select the app with --build-arg APP:
#   docker build --build-arg APP=store-ngrx    -t bookstore-store-ngrx    frontend
#   docker build --build-arg APP=store-signals -t bookstore-store-signals frontend

# ---- Build stage ----
# Runs on the build host's platform: the static bundle is architecture-independent, so
# multi-arch builds (docker buildx build --platform linux/amd64,linux/arm64) don't emulate it.
FROM --platform=$BUILDPLATFORM node:22-alpine AS build
ARG APP
ENV NG_CLI_ANALYTICS=false
WORKDIR /workspace

# Install dependencies first so they are cached until the lockfile changes.
# --legacy-peer-deps: @ngrx 21.x declares a peer dependency on Angular ^21, project uses Angular 20
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --legacy-peer-deps

COPY angular.json tsconfig.json ./
COPY projects ./projects
RUN test -n "$APP" || (echo "Build arg APP is required (store-ngrx | store-signals)" >&2 && exit 1) \
 && npx ng build "$APP" --configuration production

# ---- Runtime stage: unprivileged nginx (listens on 8080, runs as uid 101) ----
FROM nginxinc/nginx-unprivileged:1.27-alpine
ARG APP

# Upstream for /api/*. Override per environment, e.g. the Kubernetes Service of the backend.
ENV BACKEND_URL=http://backend:8080

# Rendered to /etc/nginx/conf.d/default.conf by the image entrypoint (envsubst) at startup
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /workspace/dist/${APP}/browser /usr/share/nginx/html

EXPOSE 8080
