import { z } from "zod";
import "../docs/zod-setup.js";

export const movieInputSchema = z
  .object({
    title: z.string().min(1).openapi({ example: "Inception" }),
    overview: z.string().optional(),
    genre: z.array(z.string()).default([]).openapi({ example: ["Sci-Fi"] }),
    runtime: z.number().int().positive().optional().openapi({ example: 148 }),
    posterUrl: z.url().optional(),
    releaseDate: z.coerce.date().openapi({ example: "2010-07-16T00:00:00.000Z" }),
  })
  .openapi("MovieInput");

export type MovieInput = z.infer<typeof movieInputSchema>;

export const movieSchema = z
  .object({
    id: z.uuid(),
    title: z.string(),
    overview: z.string().nullable(),
    genre: z.array(z.string()),
    runtime: z.number().int().nullable(),
    posterUrl: z.string().nullable(),
    releaseDate: z.string(),
    createdBy: z.uuid(),
    createdAt: z.string(),
  })
  .openapi("Movie");

export const movieIdParamSchema = z.object({
  id: z.uuid().openapi({ param: { name: "id", in: "path" } }),
});

export const moviesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1).openapi({ example: 1 }),
  limit: z.coerce.number().int().min(1).max(100).default(20).openapi({ example: 20 }),
});

export const paginatedMoviesSchema = z
  .object({
    data: z.array(movieSchema),
    pagination: z.object({
      page: z.number().int(),
      limit: z.number().int(),
      total: z.number().int(),
      totalPages: z.number().int(),
    }),
  })
  .openapi("PaginatedMovies");
