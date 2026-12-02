import type { Request, Response } from "express";
import { prisma } from "../config/db.js";
import { moviesQuerySchema, type MovieInput } from "../validators/movie.schemas.js";

const getMovies = async (req: Request, res: Response) => {
    // defaults: page 1, 20 rows per page (max 100)
    const { page, limit } = moviesQuerySchema.parse(req.query);

    const [movies, total] = await Promise.all([
        prisma.movie.findMany({
            orderBy: { createdAt: "desc" },
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.movie.count(),
    ]);

    return res.status(200).json({
        data: movies,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
};

const getMovie = async (req: Request<{ id: string }>, res: Response) => {
    const movie = await prisma.movie.findUnique({
        where: { id: req.params.id },
    });

    if (!movie) {
        return res.status(404).json({ error: "Movie not found" });
    }
    return res.status(200).json(movie);
};

const createMovie = async (req: Request, res: Response) => {
    const movie = await prisma.movie.create({
        // req.user is guaranteed by authMiddleware
        data: { ...(req.body as MovieInput), createdBy: req.user!.id },
    });
    return res.status(201).json(movie);
};

const updateMovie = async (req: Request<{ id: string }>, res: Response) => {
    const movie = await prisma.movie.findUnique({
        where: { id: req.params.id },
    });

    if (!movie) {
        return res.status(404).json({ error: "Movie not found" });
    }
    if (movie.createdBy !== req.user!.id) {
        return res.status(403).json({ error: "Not allowed to update this movie" });
    }

    const updated = await prisma.movie.update({
        where: { id: req.params.id },
        data: req.body as MovieInput,
    });
    return res.status(200).json(updated);
};

const deleteMovie = async (req: Request<{ id: string }>, res: Response) => {
    const movie = await prisma.movie.findUnique({
        where: { id: req.params.id },
    });

    if (!movie) {
        return res.status(404).json({ error: "Movie not found" });
    }
    if (movie.createdBy !== req.user!.id) {
        return res.status(403).json({ error: "Not allowed to delete this movie" });
    }

    await prisma.movie.delete({ where: { id: req.params.id } });
    return res.status(200).json({ message: "Movie deleted" });
};

export { getMovies, getMovie, createMovie, updateMovie, deleteMovie };
