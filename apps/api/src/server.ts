import { buildApp } from './app.js';

const PORT = Number(process.env.API_PORT || 4000);
const HOST = process.env.API_HOST || '0.0.0.0';

async function start() {
  const app = await buildApp();
  try {
    await app.listen({ port: PORT, host: HOST });
    console.log(`DevForge API running on http://localhost:${PORT}`);
    console.log(`OpenAPI / Swagger UI available at http://localhost:${PORT}/api/docs`);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

start();
