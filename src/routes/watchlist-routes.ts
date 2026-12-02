import express from "express"
import { validate } from "../middleware/validate.js"
import { authMiddleware } from "../middleware/authMiddleware.js"
import {
    addToWatchlistSchema,
    updateWatchlistSchema,
    watchlistIdParamSchema,
    watchlistQuerySchema,
} from "../validators/watchlist.schemas.js"
import {
    getWatchlist,
    addToWatchlist,
    updateWatchlistItem,
    removeFromWatchlist,
} from "../controller/watchlistController.js"

const router = express.Router()

// Every watchlist route requires a logged-in user
router.use(authMiddleware)

router.get("/", validate({ query: watchlistQuerySchema }), getWatchlist)
router.post("/", validate({ body: addToWatchlistSchema }), addToWatchlist)
router.put("/:id", validate({ params: watchlistIdParamSchema, body: updateWatchlistSchema }), updateWatchlistItem)
router.delete("/:id", validate({ params: watchlistIdParamSchema }), removeFromWatchlist)

export default router;
