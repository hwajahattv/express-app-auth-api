import jwt from "jsonwebtoken";
const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;

export const authenticateToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) return res.status(401).json({ errorCode: "TOKEN_MISSING", message: "Access token is required" });

    jwt.verify(token, JWT_ACCESS_SECRET, (err, user) => {
        if (err) return res.status(403).json({ errorCode: "INVALID_TOKEN", message: "Invalid or expired access token" });
        req.user = user;
        next();
    });
};
