import redisClient from "../config/redis.js";

import {
    generateEmbedding
} from "./embeddingService.js";

import {
    searchSimilarChunks
} from "../repositories/chunk.repository.js";


export const searchChunks = async ({
    query,
    userId
}) => {

    if (!query) {

        const error = new Error(
            "Query is required"
        );

        error.statusCode = 400;

        throw error;
    }


    // Redis cache key
    const cacheKey =
        `search:${userId}:${query.trim().toLowerCase()}`;


    // Check Redis
    const cachedResults =
        await redisClient.get(cacheKey);


    if (cachedResults) {

        console.log("⚡ CACHE HIT");

        return {
            query,
            results: JSON.parse(cachedResults),
            cached: true
        };
    }


    console.log("❌ CACHE MISS");


    // Generate query embedding
    const queryEmbedding =
        await generateEmbedding(query);


    // Vector search
    const results =
        await searchSimilarChunks(
            queryEmbedding,
            userId,
            null,
            3
        );


    // Store results in Redis
    if (results.length > 0) {

        await redisClient.setEx(
            cacheKey,
            300,
            JSON.stringify(results)
        );

        console.log(
            "💾 Stored in Redis"
        );
    }


    return {
        query,
        results,
        cached: false
    };
};