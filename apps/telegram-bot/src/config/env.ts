import { z } from 'zod'

const envSchema = z.object({
  TELEGRAM_BOT_TOKEN: z.string().nonempty('TELEGRAM_BOT_TOKEN is required'),
  PORT: z.coerce.number().int().positive().default(3001),
  BACKEND_URL: z.string().default('http://localhost:3000'),
})

export const env = envSchema.parse(process.env)