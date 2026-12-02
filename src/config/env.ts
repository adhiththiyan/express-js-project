import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16, "JWT_SECRET should be a long random string"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  PORT: z.coerce.number().int().default(5001),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment variables:", z.flattenError(parsed.error).fieldErrors);
  process.exit(1);
}

// Typed and validated: env.JWT_SECRET is a string, never undefined
export const env = parsed.data;
