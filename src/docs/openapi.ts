import { OpenAPIRegistry, OpenApiGeneratorV3 } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import "./zod-setup.js";
import {
  registerSchema,
  loginSchema,
  userResponseSchema,
  errorSchema,
} from "../validators/auth.schemas.js";
import {
  movieInputSchema,
  movieSchema,
  movieIdParamSchema,
  moviesQuerySchema,
  paginatedMoviesSchema,
} from "../validators/movie.schemas.js";

import {
  addToWatchlistSchema,
  updateWatchlistSchema,
  watchlistIdParamSchema,
  watchlistQuerySchema,
  watchlistItemWithMovieSchema,
  paginatedWatchlistSchema,
} from "../validators/watchlist.schemas.js";

const registry = new OpenAPIRegistry();

registry.registerComponent("securitySchemes", "bearerAuth", {
  type: "http",
  scheme: "bearer",
  bearerFormat: "JWT",
});

const json = (schema: z.ZodType) => ({ content: { "application/json": { schema } } });
const jsonBody = (schema: z.ZodType) => ({ required: true, ...json(schema) });

// ---------- Auth ----------
registry.registerPath({
  method: "post",
  path: "/auth/register",
  summary: "Register a new user",
  tags: ["Auth"],
  request: { body: jsonBody(registerSchema) },
  responses: {
    201: { description: "User created", ...json(z.object({ user: userResponseSchema })) },
    400: { description: "Validation error or email already in use", ...json(errorSchema) },
  },
});

registry.registerPath({
  method: "post",
  path: "/auth/login",
  summary: "Log in a user",
  tags: ["Auth"],
  request: { body: jsonBody(loginSchema) },
  responses: {
    200: {
      description: "Login successful",
      ...json(z.object({ token: z.string(), user: userResponseSchema })),
    },
    401: { description: "Invalid credentials", ...json(errorSchema) },
  },
});

// ---------- Movies ----------
registry.registerPath({
  method: "get",
  path: "/movies",
  summary: "Get movies (paginated, 20 per page by default)",
  tags: ["Movies"],
  request: { query: moviesQuerySchema },
  responses: { 200: { description: "A page of movies", ...json(paginatedMoviesSchema) } },
});

registry.registerPath({
  method: "post",
  path: "/movies",
  summary: "Create a new movie",
  tags: ["Movies"],
  security: [{ bearerAuth: [] }],
  request: { body: jsonBody(movieInputSchema) },
  responses: {
    201: { description: "Movie created", ...json(movieSchema) },
    401: { description: "Missing or invalid token", ...json(errorSchema) },
  },
});

registry.registerPath({
  method: "get",
  path: "/movies/{id}",
  summary: "Get a movie by ID",
  tags: ["Movies"],
  request: { params: movieIdParamSchema },
  responses: {
    200: { description: "The movie", ...json(movieSchema) },
    404: { description: "Movie not found", ...json(errorSchema) },
  },
});

registry.registerPath({
  method: "put",
  path: "/movies/{id}",
  summary: "Update a movie (creator only)",
  tags: ["Movies"],
  security: [{ bearerAuth: [] }],
  request: { params: movieIdParamSchema, body: jsonBody(movieInputSchema) },
  responses: {
    200: { description: "Movie updated", ...json(movieSchema) },
    401: { description: "Missing or invalid token", ...json(errorSchema) },
    403: { description: "Not the creator of this movie", ...json(errorSchema) },
    404: { description: "Movie not found", ...json(errorSchema) },
  },
});

registry.registerPath({
  method: "delete",
  path: "/movies/{id}",
  summary: "Delete a movie (creator only)",
  tags: ["Movies"],
  security: [{ bearerAuth: [] }],
  request: { params: movieIdParamSchema },
  responses: {
    200: { description: "Movie deleted" },
    401: { description: "Missing or invalid token", ...json(errorSchema) },
    403: { description: "Not the creator of this movie", ...json(errorSchema) },
    404: { description: "Movie not found", ...json(errorSchema) },
  },
});

// ---------- Watchlist (all require a token) ----------
const auth = [{ bearerAuth: [] }];
const unauthorized = { description: "Missing or invalid token", ...json(errorSchema) };

registry.registerPath({
  method: "get",
  path: "/watchlist",
  summary: "Get my watchlist (paginated, optional status filter)",
  tags: ["Watchlist"],
  security: auth,
  request: { query: watchlistQuerySchema },
  responses: {
    200: { description: "A page of my watchlist items", ...json(paginatedWatchlistSchema) },
    401: unauthorized,
  },
});

registry.registerPath({
  method: "post",
  path: "/watchlist",
  summary: "Add a movie to my watchlist",
  tags: ["Watchlist"],
  security: auth,
  request: { body: jsonBody(addToWatchlistSchema) },
  responses: {
    201: { description: "Added", ...json(watchlistItemWithMovieSchema) },
    401: unauthorized,
    404: { description: "Movie not found", ...json(errorSchema) },
    409: { description: "Movie already in your watchlist", ...json(errorSchema) },
  },
});

registry.registerPath({
  method: "put",
  path: "/watchlist/{id}",
  summary: "Update status, rating or note of a watchlist item",
  tags: ["Watchlist"],
  security: auth,
  request: { params: watchlistIdParamSchema, body: jsonBody(updateWatchlistSchema) },
  responses: {
    200: { description: "Updated", ...json(watchlistItemWithMovieSchema) },
    401: unauthorized,
    404: { description: "Watchlist item not found", ...json(errorSchema) },
  },
});

registry.registerPath({
  method: "delete",
  path: "/watchlist/{id}",
  summary: "Remove a movie from my watchlist",
  tags: ["Watchlist"],
  security: auth,
  request: { params: watchlistIdParamSchema },
  responses: {
    200: { description: "Removed" },
    401: unauthorized,
    404: { description: "Watchlist item not found", ...json(errorSchema) },
  },
});

export const openApiDocument = new OpenApiGeneratorV3(registry.definitions).generateDocument({
  openapi: "3.0.0",
  info: {
    title: "Movie API",
    version: "1.0.0",
    description: "API documentation for the Movie project",
  },
  servers: [{ url: "http://localhost:5001" }],
});
