import jwt from 'jsonwebtoken';
import User from "../models/user.js";

const authMiddleware = async (req, res, next) => {

    try {

        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                error: 'Authentication required'
            });
        }

        const token = authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({
                error: 'Token missing'
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const userId = decoded.id || decoded.userId;

        if (!userId) {
            return res.status(401).json({
                error: "User ID missing from token"
            });
        }

        // Actual user MongoDB se nikalo
        const user = await User.findById(userId);

        if (!user) {
            return res.status(401).json({
                error: "User no longer exists"
            });
        }

        // Actual MongoDB user
        req.user = user;

        next();

    } catch (err) {

        console.log('Auth error:', err);

        return res.status(401).json({
            error: 'Invalid or expired token'
        });
    }
};

export default authMiddleware;