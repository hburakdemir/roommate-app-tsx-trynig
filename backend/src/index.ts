import "dotenv/config";
import { createApp } from "./app";
import { prisma } from "./common/utils/prisma.client";

const PORT = parseInt(process.env.PORT ?? "3001", 10);

async function bootstrap() {
  await prisma.$connect();
  console.log("[DB] Connected");

  const app = createApp();
  const server = app.listen(PORT, () => console.log(`[API] http://localhost:${PORT}`));

  const shutdown = async (sig: string) => {
    console.log(`\n${sig} received — shutting down`);
    server.close(async () => { await prisma.$disconnect(); process.exit(0); });
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

bootstrap().catch((e) => { console.error(e); process.exit(1); });
