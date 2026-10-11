import redisClient from "../config/redis.js";
import jwt from 'jsonwebtoken';
import User from "../models/user.js";

const rateLimitMiddleware = async (req, res, next) => {
  try {
    const userId = req.user._id.toString();

    const key = `rate:chat:${userId}`;

    const requestCount = await redisClient.incr(key);

    if (requestCount === 1) {
      await redisClient.expire(key, 60);
    }

    console.log("🚦 Rate Limit:", requestCount);

    if (requestCount > 10) {
      return res.status(429).json({
        message: "Too many requests. Please try again after 1 minute."
      });
    }

    next();

  } catch (error) {
    console.error("Rate limit error:", error);

    // Redis down ho to request ko block nahi karna
    next();
  }
};

export default rateLimitMiddleware;