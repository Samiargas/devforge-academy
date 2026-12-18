FROM node:22-alpine AS base
WORKDIR /app
COPY package.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/sandbox/package.json apps/sandbox/
RUN npm install --workspace=@devforge/shared --workspace=@devforge/sandbox
COPY packages/shared packages/shared
COPY apps/sandbox apps/sandbox
RUN npm run build -w @devforge/shared && npm run build -w @devforge/sandbox
EXPOSE 4173
CMD ["npm", "run", "preview", "-w", "@devforge/sandbox", "--", "--host", "0.0.0.0"]
