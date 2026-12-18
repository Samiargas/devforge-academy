FROM node:22-alpine AS base
WORKDIR /app
COPY package.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
RUN npm install --workspace=@devforge/shared --workspace=@devforge/api
COPY packages/shared packages/shared
COPY apps/api apps/api
RUN npm run build -w @devforge/shared && npm run db:generate -w @devforge/api && npm run build -w @devforge/api
EXPOSE 4000
CMD ["sh", "-c", "npm run db:push -w @devforge/api && npm run db:seed -w @devforge/api && npm run start -w @devforge/api"]
