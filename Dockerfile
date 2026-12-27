FROM --platform=$BUILDPLATFORM node:22-alpine AS builder

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    --mount=type=cache,id=pnpm-meta,target=/root/.cache/pnpm \
    pnpm install --frozen-lockfile --ignore-scripts

COPY index.html tsconfig.json vite.config.ts vite-env.d.ts ./
COPY public ./public
COPY src ./src

ARG REACT_APP_BASE_URL=''
ENV VITE_BASE_URL=$REACT_APP_BASE_URL
ARG VITE_TELEGRAM_CLIENT_ID=''
ENV VITE_TELEGRAM_CLIENT_ID=$VITE_TELEGRAM_CLIENT_ID
ENV NODE_ENV=production

RUN pnpm run build

FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=builder /app/build /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]