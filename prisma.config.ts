import "dotenv/config"
import { defineConfig } from "prisma/config"

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // As migrações usam a conexão direta do Neon (sem "-pooler"), se informada
    url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || "",
  },
})
