import express from "express"
import swaggerUi from "swagger-ui-express"
import { env } from "./config/env.js"
import { openApiDocument } from "./docs/openapi.js"
import movieRoutes from "./routes/movie-routes.js"
import authRoutes from "./routes/authRoutes.js"
import watchlistRoutes from "./routes/watchlist-routes.js"
import { connectDB, disconnectDB } from "./config/db.js"

connectDB()

const app = express()
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument))
app.use("/movies", movieRoutes)
app.use("/auth", authRoutes)
app.use("/watchlist", watchlistRoutes)

const server = app.listen(env.PORT, () => {
    console.log("Server running on port " + env.PORT)
})

const shutdown = async (reason: string, exitCode: number) => {
    console.log(`${reason} received: closing server`)
    server.close(async () => {
        await disconnectDB()
        process.exit(exitCode)
    })
    // Don't hang forever if connections stay open
    setTimeout(() => process.exit(exitCode), 5000).unref()
}

process.on("unhandledRejection", (err) => {
    console.error("Unhandled Rejection:", err)
    shutdown("unhandledRejection", 1)
})

process.on("uncaughtException", (err) => {
    console.error("Uncaught Exception:", err)
    shutdown("uncaughtException", 1)
})

process.on("SIGTERM", () => shutdown("SIGTERM", 0))
process.on("SIGINT", () => shutdown("SIGINT", 0))
