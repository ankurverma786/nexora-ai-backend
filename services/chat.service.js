import redisClient from "../config/redis.js";

import getOpenAiAPIResponse from "../utils/openAi.js";

import { generateRAGResponse } from "./ragService.js";

import {
    findThreadsByUser,
    findThreadByIdAndUser,
    findThreadById,
    createThread,
    saveThread,
    deleteThreadByIdAndUser
} from "../repositories/thread.repository.js";


export const getUserThreads = async (userId) => {

    return await findThreadsByUser(userId);

};


export const getUserThreadMessages = async (
    threadId,
    userId
) => {

    const thread = await findThreadByIdAndUser(
        threadId,
        userId
    );

    if (!thread) {

        const error = new Error("Thread not found");

        error.statusCode = 404;

        throw error;
    }

    return thread.messages;
};


export const deleteUserThread = async (
    threadId,
    userId
) => {

    const deletedThread =
        await deleteThreadByIdAndUser(
            threadId,
            userId
        );

    if (!deletedThread) {

        const error = new Error("Thread not found");

        error.statusCode = 404;

        throw error;
    }

    return deletedThread;
};


export const processChat = async ({
    threadId,
    message,
    userId
}) => {

    if (!threadId || !message) {

        const error = new Error(
            "Missing required fields"
        );

        error.statusCode = 400;

        throw error;
    }


    // Find existing thread
    let thread = await findThreadById(threadId);


    // Check ownership
    if (
        thread &&
        thread.userId.toString() !== userId.toString()
    ) {

        const error = new Error(
            "You do not have access to this thread"
        );

        error.statusCode = 403;

        throw error;
    }


    // Create new thread
    if (!thread) {

        thread = await createThread({
            threadId,
            userId,
            title: message,
            messages: [
                {
                    role: "user",
                    content: message
                }
            ]
        });

    } else {

        thread.messages.push({
            role: "user",
            content: message
        });
    }


    // Redis cache key
    const cacheKey =
        `chat:${userId}:${threadId}:${message.trim().toLowerCase()}`;


    // Check cache
    const cachedResponse =
        await redisClient.get(cacheKey);


    if (cachedResponse) {

        console.log("⚡ CHAT CACHE HIT");

        const cachedData =
            JSON.parse(cachedResponse);

        thread.messages.push({
            role: "assistant",
            content: cachedData.answer
        });

        thread.updatedAt = new Date();

        await saveThread(thread);

        return {
            reply: cachedData.answer,
            cached: true
        };
    }


    console.log("❌ CHAT CACHE MISS");


    // Generate RAG response
    const ragResponse =
        await generateRAGResponse(
            message,
            userId,
            threadId
        );


    const assistantReply =
        ragResponse.answer;


    // Store response in Redis
    await redisClient.setEx(
        cacheKey,
        300,
        JSON.stringify({
            answer: assistantReply
        })
    );


    console.log(
        "💾 CHAT RESPONSE STORED IN REDIS"
    );


    // Save assistant response
    thread.messages.push({
        role: "assistant",
        content: assistantReply
    });


    thread.updatedAt = new Date();

    await saveThread(thread);


    return {
        reply: assistantReply
    };
};


export const processGuestChat = async (message) => {

    if (!message) {

        const error = new Error(
            "Message is required"
        );

        error.statusCode = 400;

        throw error;
    }


    const assistantReply =
        await getOpenAiAPIResponse(
            message,
            ""
        );


    return {
        reply: assistantReply
    };
};