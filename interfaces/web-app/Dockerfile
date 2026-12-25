FROM node:22-bookworm-slim AS builder
WORKDIR /app
COPY package.json package-lock.json tsconfig.json ./
COPY packages/common/package.json packages/common/
COPY interfaces/web-app/package.json interfaces/web-app/
RUN npm ci --no-audit --no-fund
COPY packages/common packages/common
COPY interfaces/web-app interfaces/web-app
ARG VITE_PILOT=false
ARG VITE_MAPBOX_TOKEN=""
RUN npm run build -w @improveit/common && npm run build -w @improveit/web-app

FROM nginx:stable-alpine
COPY interfaces/web-app/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/interfaces/web-app/dist /usr/share/nginx/html
EXPOSE 80
