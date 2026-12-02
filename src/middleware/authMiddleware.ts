import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../config/db.js";
import { env } from "../config/env.js";

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Not authorized, no token" });
    }

    try {
        const token = header.split(" ")[1] as string;
        const decoded = jwt.verify(token, env.JWT_SECRET) as { id: string };

        const user = await prisma.user.findUnique({ where: { id: decoded.id } });
        if (!user) {
            return res.status(401).json({ error: "User no longer exists" });
        }

        req.user = user; // available in protected handlers
        next();
    } catch {
        return res.status(401).json({ error: "Invalid or expired token" });
    }
};
