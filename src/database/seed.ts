import bcrypt from "bcryptjs";
import { prisma, disconnectDB } from "../config/db.js";

const SEED_EMAIL = "adhi@example.com";
const SEED_PASSWORD = "secret123";
const COUNT = 100;

const GENRES = ["Action", "Comedy", "Drama", "Sci-Fi", "Thriller", "Horror", "Romance", "Animation", "Fantasy", "Documentary"];
const WORDS = ["Last", "Silent", "Dark", "Golden", "Lost", "Hidden", "Final", "Broken", "Endless", "Crimson", "Midnight", "Wild", "Secret", "Frozen", "Rising"];
const NOUNS = ["Horizon", "Empire", "Garden", "Signal", "Kingdom", "Voyage", "Echo", "Machine", "Island", "Promise", "Storm", "Mirror", "Journey", "Legacy", "Code"];

const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)] as T;
const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const main = async () => {
    const user = await prisma.user.upsert({
        where: { email: SEED_EMAIL },
        update: {},
        create: {
            email: SEED_EMAIL,
            name: "Seed User",
            password: await bcrypt.hash(SEED_PASSWORD, 10),
        },
    });

    // Re-running replaces the previous seeded movies instead of duplicating them
    await prisma.movie.deleteMany({ where: { createdBy: user.id } });

    const movies = Array.from({ length: COUNT }, (_, i) => ({
        title: `${pick(WORDS)} ${pick(NOUNS)} ${i + 1}`,
        overview: `Dummy movie number ${i + 1} generated for testing.`,
        genre: [...new Set([pick(GENRES), pick(GENRES)])],
        runtime: rand(80, 180),
        posterUrl: `https://picsum.photos/seed/movie${i + 1}/300/450`,
        releaseDate: new Date(rand(1990, 2025), rand(0, 11), rand(1, 28)),
        createdBy: user.id,
    }));

    const result = await prisma.movie.createMany({ data: movies });
    console.log(`Seeded ${result.count} movies for ${SEED_EMAIL} (password: ${SEED_PASSWORD})`);
};

main()
    .catch((err) => {
        console.error("Seeding failed:", err);
        process.exitCode = 1;
    })
    .finally(() => disconnectDB());
