import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const secret = process.env.SECRET_KEY;

// This verifies JWS tokens (signed, not encrypted)
export const verifyToken = (token) => {
    try {
        const decoded = jwt.verify(token, secret);
        console.log("Token verified successfully:", decoded);
        return decoded;
    } catch (error) {
        console.error("JWT verification error:", error.name, error.message);
        return null;
    }
};

export const authenticate = (req, res, next) => {
    let token = req.headers.token || req.headers.authorization?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ code: 401, message: "Access denied. No token provided." });
    }
    
    const decoded = verifyToken(token);
    
    if (!decoded) {
        return res.status(401).json({ code: 401, message: "Invalid token" });
    }
    
    req.user = decoded;
    next();
};