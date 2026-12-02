import { z } from "zod";
import "../docs/zod-setup.js";

export const registerSchema = z.object({
  name: z.string().min(1).optional().openapi({ example: "John Doe" }),
  email: z.email().openapi({ example: "user@example.com" }),
  password: z.string().min(6).openapi({ example: "secret123" }),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.email().openapi({ example: "user@example.com" }),
  password: z.string().min(1).openapi({ example: "secret123" }),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const userResponseSchema = z
  .object({
    id: z.uuid(),
    email: z.email(),
    name: z.string().nullable(),
  })
  .openapi("User");

export const errorSchema = z
  .object({ error: z.string() })
  .openapi("Error");
