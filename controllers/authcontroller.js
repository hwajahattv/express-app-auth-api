import pool from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// Get secret from env
const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret";
const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
const ACCESS_TOKEN_EXPIRY = process.env.ACCESS_TOKEN_EXPIRY || "15m";
const REFRESH_TOKEN_EXPIRY = process.env.REFRESH_TOKEN_EXPIRY || "7d";


// Helper: Create tokens
const generateTokens = (user) => {
    const accessToken = jwt.sign(
        { userId: user.id, email: user.email },
        JWT_ACCESS_SECRET,
        { expiresIn: ACCESS_TOKEN_EXPIRY }
    );
    const refreshToken = jwt.sign(
        { userId: user.id, email: user.email },
        JWT_REFRESH_SECRET,
        { expiresIn: REFRESH_TOKEN_EXPIRY }
    );
    return { accessToken, refreshToken };
};

// REGISTER
export const register = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        const existingUser = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [email]
        );
        if (existingUser.rows.length > 0) {
            return res.status(400).json({
                errorCode: "EMAIL_EXISTS",
                message: "Email is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await pool.query(
            "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email",
            [name, email, hashedPassword]
        );

        const tokens = generateTokens(newUser.rows[0]);
        res.status(201).json({
            message: "User registered successfully",
            user: newUser.rows[0],
            ...tokens
        });

    } catch (err) {
        res.status(500).json({ errorCode: "DB_ERROR", message: err.message });
    }
};

// LOGIN
export const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const userResult = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [email]
        );
        if (userResult.rows.length === 0) {
            return res.status(401).json({ errorCode: "INVALID_CREDENTIALS", message: "Invalid email or password." });
        }

        const user = userResult.rows[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ errorCode: "INVALID_CREDENTIALS", message: "Invalid email or password." });
        }

        const tokens = generateTokens(user);
        res.json({ message: "Login successful", ...tokens });

    } catch (err) {
        res.status(500).json({ errorCode: "LOGIN_ERROR", message: err.message });
    }
};

// REFRESH TOKEN
export const refreshToken = (req, res) => {
    const { token } = req.body;
    if (!token) return res.status(401).json({ errorCode: "TOKEN_MISSING", message: "Refresh token required" });

    jwt.verify(token, JWT_REFRESH_SECRET, (err, user) => {
        if (err) return res.status(403).json({ errorCode: "INVALID_TOKEN", message: "Invalid or expired refresh token" });

        const accessToken = jwt.sign(
            { userId: user.userId, email: user.email },
            JWT_ACCESS_SECRET,
            { expiresIn: ACCESS_TOKEN_EXPIRY }
        );
        res.json({ accessToken });
    });
};