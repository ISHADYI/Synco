import z from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().max(65535).default(3000),
});

export const env = envSchema.parse(process.env);

const databaseUrl = z.url({
  protocol: /^postgres(ql)?$/,
  error: "Укажи PostgreSQL URL в DATABASE_URL в apps/backend/.env",
});

export function getDatabaseUrl() {
  return databaseUrl.parse(process.env.DATABASE_URL);
}
