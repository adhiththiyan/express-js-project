import type { User } from "@prisma/client";

// Adds req.user (set by authMiddleware) to Express's Request type
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

export {};
