import jwt from "jsonwebtoken";

export default (req, res, next) => {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ message: "Not authenticated" });

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET); // { id, role }
        next();
    } catch {
        res.status(401).json({ message: "Invalid or expired token" });
    }
};