FROM node:22-alpine AS base
WORKDIR /app
COPY package.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/web/package.json apps/web/
RUN npm install --workspace=@devforge/shared --workspace=@devforge/web
COPY packages/shared packages/shared
COPY apps/web apps/web
RUN npm run build -w @devforge/shared && npm run build -w @devforge/web
EXPOSE 3000
CMD ["npm", "run", "start", "-w", "@devforge/web"]
