import express from "express";

import {
    getThreads,
    getThreadMessages,
    deleteThread,
    chat,
    guestChat
} from "../controllers/chat.controller.js";

import authMiddleware from "../middleware/authMiddleware.js";
import rateLimitMiddleware from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

router.get("/thread", authMiddleware, getThreads);

router.get(
    "/thread/:threadId",
    authMiddleware,
    getThreadMessages
);

router.delete(
    "/thread/:threadId",
    authMiddleware,
    deleteThread
);

router.post(
    "/chat",
    authMiddleware,
    rateLimitMiddleware,
    chat
);

router.post("/guest-chat", guestChat);

export default router;