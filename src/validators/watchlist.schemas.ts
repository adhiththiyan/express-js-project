import { z } from "zod";
import "../docs/zod-setup.js";
import { movieSchema } from "./movie.schemas.js";

export const watchlistStatusSchema = z
  .enum(["PLANNED", "WATCHING", "COMPLETED", "DROPPED"])
  .openapi("WatchlistStatus");

export const addToWatchlistSchema = z
  .object({
    movieId: z.uuid(),
    status: watchlistStatusSchema.default("PLANNED"),
    rating: z.number().int().min(1).max(10).optional().openapi({ example: 8 }),
    Note: z.string().max(500).optional().openapi({ example: "Watch with friends" }),
  })
  .openapi("AddToWatchlist");

export type AddToWatchlistInput = z.infer<typeof addToWatchlistSchema>;

// At least one field is needed to update
export const updateWatchlistSchema = z
  .object({
    status: watchlistStatusSchema.optional(),
    rating: z.number().int().min(1).max(10).nullable().optional(),
    Note: z.string().max(500).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  })
  .openapi("UpdateWatchlistItem");

export type UpdateWatchlistInput = z.infer<typeof updateWatchlistSchema>;

export const watchlistIdParamSchema = z.object({
  id: z.uuid().openapi({ param: { name: "id", in: "path" } }),
});

export const watchlistQuerySchema = z.object({
  status: watchlistStatusSchema.optional(),
  page: z.coerce.number().int().min(1).default(1).openapi({ example: 1 }),
  limit: z.coerce.number().int().min(1).max(100).default(20).openapi({ example: 20 }),
});

export const watchlistItemSchema = z
  .object({
    id: z.uuid(),
    userId: z.uuid(),
    movieId: z.uuid(),
    status: watchlistStatusSchema,
    rating: z.number().int().nullable(),
    Note: z.string().nullable(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .openapi("WatchlistItem");

export const watchlistItemWithMovieSchema = watchlistItemSchema
  .extend({ movie: movieSchema })
  .openapi("WatchlistItemWithMovie");

export const paginatedWatchlistSchema = z
  .object({
    data: z.array(watchlistItemWithMovieSchema),
    pagination: z.object({
      page: z.number().int(),
      limit: z.number().int(),
      total: z.number().int(),
      totalPages: z.number().int(),
    }),
  })
  .openapi("PaginatedWatchlist");
