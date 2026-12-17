import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { pool } from "../config/db.js";

const registerSchema = z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(8),
    phoneNumber: z.string().optional(),
    address: z.string().optional(),
    country: z.string().optional(),
    city: z.string().optional(),
    postalCode: z.string().optional(),
});

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
});

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

const signToken = (user) => 
    jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET , {
        expiresIn: "7d",
    })
const publicUser = (u) => ({
    id: u.id,
    firstName: u.first_name,
    lastName: u.last_name,
    email: u.email,
    phoneNumber: u.phone_number,
    address: u.address,
    country: u.country,
    city: u.city,
    postalCode: u.postal_code,
    role: u.role,
});

export const register = async (req, res, next) => {
    try {
        const data = registerSchema.parse(req.body);

        const exists = await pool.query("SELECT id FROM users WHERE email = $1", [
            data.email.toLowerCase(),
        ]);
        if (exists.rows.length > 0) {
            return res.status(409).json({ message: "Email already in use" });
        }

        const passwordHash = await bcrypt.hash(data.password, 10);

        const { rows } = await pool.query(
            `INSERT INTO users
             (first_name, last_name, email, password_hash, phone_number, address, country, city, postal_code)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
             RETURNING *`,
            [
                data.firstName,
                data.lastName,
                data.email.toLowerCase(),
                passwordHash,
                data.phoneNumber || null,
                data.address || null,
                data.country || null,
                data.city || null,
                data.postalCode || null,
            ]
        );

        const user = rows[0];
        res.cookie("token", signToken(user), cookieOptions);
        res.status(201).json({ user: publicUser(user) });
    } catch (err) {
        next(err);
    }
};

export const login = async (req, res, next) => {
    try {
        const { email, password } = loginSchema.parse(req.body);

        const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [
            email.toLowerCase(),
        ]);
        const user = rows[0];

        // same message for both cases: don't reveal which one failed
        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        res.cookie("token", signToken(user), cookieOptions);
        res.json({ user: publicUser(user)  , message: "Logged in successfully" });
    } catch (err) {
        next(err);
    }
};

export const logout = (req, res) => {
    res.clearCookie("token", { ...cookieOptions, maxAge: undefined });
    res.json({ message: "Logged out" });
};

export const me = async (req, res, next) => {
    try {
        const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [
            req.user.id,
        ]);
        if (!rows[0]) return res.status(404).json({ message: "User not found" });
        res.json({ user: publicUser(rows[0]) });
    } catch (err) {
        next(err);
    }
};