import express from "express"
import { validate } from "../middleware/validate.js"
import { authMiddleware } from "../middleware/authMiddleware.js"
import { movieInputSchema, movieIdParamSchema, moviesQuerySchema } from "../validators/movie.schemas.js"
import {
    getMovies,
    getMovie,
    createMovie,
    updateMovie,
    deleteMovie,
} from "../controller/movieController.js"

const router = express.Router()

// Public
router.get("/", validate({ query: moviesQuerySchema }), getMovies)
router.get("/:id", validate({ params: movieIdParamSchema }), getMovie)

// Protected (JWT required)
router.post("/", authMiddleware, validate({ body: movieInputSchema }), createMovie)
router.put("/:id", authMiddleware, validate({ params: movieIdParamSchema, body: movieInputSchema }), updateMovie)
router.delete("/:id", authMiddleware, validate({ params: movieIdParamSchema }), deleteMovie)

export default router;
