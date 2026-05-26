import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "packages/database/prisma/schema.prisma",
  datasource: {
    url: env("DATABASE_URL"),
    // directUrl: env("DIRECT_URL"), // optional
    // shadowDatabaseUrl: env("SHADOW_DATABASE_URL"), // optional
  },
  migrations: {
    path: "packages/database/prisma/migrations",
    seed: undefined,
  },
});
