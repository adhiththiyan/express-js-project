import type { Request, Response } from "express";
import { prisma } from "../config/db.js";
import {
    watchlistQuerySchema,
    type AddToWatchlistInput,
    type UpdateWatchlistInput,
} from "../validators/watchlist.schemas.js";

// Every query is scoped to req.user!.id, so users only ever touch their own items.

const getWatchlist = async (req: Request, res: Response) => {
    const { status, page, limit } = watchlistQuerySchema.parse(req.query);
    const where = { userId: req.user!.id, ...(status && { status }) };

    const [items, total] = await Promise.all([
        prisma.watchlistItem.findMany({
            where,
            include: { movie: true },
            orderBy: { createdAt: "desc" },
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.watchlistItem.count({ where }),
    ]);

    return res.status(200).json({
        data: items,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
};

const addToWatchlist = async (req: Request, res: Response) => {
    const { movieId, status, rating, Note } = req.body as AddToWatchlistInput;

    const movie = await prisma.movie.findUnique({ where: { id: movieId } });
    if (!movie) {
        return res.status(404).json({ error: "Movie not found" });
    }

    const existing = await prisma.watchlistItem.findUnique({
        where: { userId_movieId: { userId: req.user!.id, movieId } },
    });
    if (existing) {
        return res.status(409).json({ error: "Movie already in your watchlist" });
    }

    const item = await prisma.watchlistItem.create({
        data: { userId: req.user!.id, movieId, status, rating, Note },
        include: { movie: true },
    });
    return res.status(201).json(item);
};

const updateWatchlistItem = async (req: Request<{ id: string }>, res: Response) => {
    const item = await prisma.watchlistItem.findFirst({
        where: { id: req.params.id, userId: req.user!.id },
    });
    if (!item) {
        return res.status(404).json({ error: "Watchlist item not found" });
    }

    const updated = await prisma.watchlistItem.update({
        where: { id: item.id },
        data: { ...(req.body as UpdateWatchlistInput), updatedAt: new Date() },
        include: { movie: true },
    });
    return res.status(200).json(updated);
};

const removeFromWatchlist = async (req: Request<{ id: string }>, res: Response) => {
    const item = await prisma.watchlistItem.findFirst({
        where: { id: req.params.id, userId: req.user!.id },
    });
    if (!item) {
        return res.status(404).json({ error: "Watchlist item not found" });
    }

    await prisma.watchlistItem.delete({ where: { id: item.id } });
    return res.status(200).json({ message: "Removed from watchlist" });
};

export { getWatchlist, addToWatchlist, updateWatchlistItem, removeFromWatchlist };
