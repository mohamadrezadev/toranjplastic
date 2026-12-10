FROM node:24-alpine AS builder

RUN apk add --no-cache libc6-compat

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@9.15.9 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY frontend/package.json ./frontend/

RUN pnpm --filter frontend install --prod=false --frozen-lockfile

COPY frontend ./frontend

WORKDIR /app/frontend

ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_SITE_URL
ARG BACKEND_API_URL
ARG STRAPI_API_URL
ARG MEDIA_PUBLIC_ORIGIN
ARG STRAPI_MEDIA_ORIGIN
ARG STRAPI_S3_ENDPOINT
ARG STRAPI_S3_PUBLIC_URL
ARG MEDIA_S3_ENDPOINT

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV BACKEND_API_URL=$BACKEND_API_URL
ENV STRAPI_API_URL=$STRAPI_API_URL
ENV MEDIA_PUBLIC_ORIGIN=$MEDIA_PUBLIC_ORIGIN
ENV STRAPI_MEDIA_ORIGIN=$STRAPI_MEDIA_ORIGIN
ENV STRAPI_S3_ENDPOINT=$STRAPI_S3_ENDPOINT
ENV STRAPI_S3_PUBLIC_URL=$STRAPI_S3_PUBLIC_URL
ENV MEDIA_S3_ENDPOINT=$MEDIA_S3_ENDPOINT

RUN pnpm build

FROM node:24-alpine AS runner

RUN apk add --no-cache libc6-compat wget

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@9.15.9 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY frontend/package.json ./frontend/

RUN pnpm --filter frontend install --prod --frozen-lockfile

COPY --from=builder /app/frontend/.next ./frontend/.next
COPY --from=builder /app/frontend/public ./frontend/public
COPY frontend/next.config.ts ./frontend/next.config.ts

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

WORKDIR /app/frontend

CMD ["pnpm", "start"]
