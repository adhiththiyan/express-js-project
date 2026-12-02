import type { Request, Response } from "express";
import { prisma } from "../config/db.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/generateToken.js";
import type { RegisterInput, LoginInput } from "../validators/auth.schemas.js";

const register = async (req: Request, res: Response) => {
    const { email, password, name } = req.body as RegisterInput;

    const userExists = await prisma.user.findUnique({
        where: { email },
    });

    if (userExists) {
        return res.status(400).json({ error: "Email already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
        data: {
            email,
            password: hashedPassword,
            name
        }
    });

    return res.status(201).json({
        user: { id: user.id, email: user.email, name: user.name },
    });
};

const login = async (req: Request, res: Response) => {
    const { email, password } = req.body as LoginInput;

    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        return res.status(400).json({ error: "Invalid credentials" });
    }

    const token = generateToken(user.id);

    return res.status(200).json({
        token,
        user: { id: user.id, email: user.email, name: user.name },
    });
};

export { register, login };
