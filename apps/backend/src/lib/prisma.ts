import { PrismaPg } from "@prisma/adapter-pg";
import { getDatabaseUrl } from "../config/env.ts";
import { PrismaClient } from "../generated/prisma/client.ts";

const adapter = new PrismaPg({
  connectionString: getDatabaseUrl(),
  connectionTimeoutMillis: 5000,
});

export const prisma = new PrismaClient({ adapter });
