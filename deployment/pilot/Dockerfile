# A single cached build for the four Node services, with the workspace links
# intact. Keep node_modules next to packages/common in the final image.
FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json tsconfig.json ./
COPY packages/common/package.json packages/common/
COPY services/api-gateway/package.json services/api-gateway/
COPY services/user-service/package.json services/user-service/
COPY services/problem-service/package.json services/problem-service/
COPY services/voting-service/package.json services/voting-service/
RUN npm ci --no-audit --no-fund
COPY packages/common packages/common
COPY services/api-gateway services/api-gateway
COPY services/user-service services/user-service
COPY services/problem-service services/problem-service
COPY services/voting-service services/voting-service
RUN npm run build -w @improveit/common && npm run build -w services/api-gateway -w services/user-service -w services/problem-service -w services/voting-service \
    && npm prune --omit=dev --no-audit --no-fund

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules node_modules
COPY --from=build /app/packages/common packages/common
COPY --from=build /app/services services
USER node
HEALTHCHECK --interval=15s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
