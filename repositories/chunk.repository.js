import Chunk from "../models/chunk.js";

export const createChunk = async (chunkData) => {
    return await Chunk.create(chunkData);
};


export const searchSimilarChunks = async (
    queryEmbedding,
    userId,
    threadId,
    limit
) => {

    const filter = {
        userId
    };

    if (threadId) {
        filter.threadId = threadId;
    }

    return await Chunk.aggregate([
        {
            $vectorSearch: {
                index: "vector_index",
                path: "embedding",
                queryVector: queryEmbedding,
                numCandidates: 100,
                limit
            }
        },

        {
            $match: filter
        },

        {
            $project: {
                _id: 1,
                documentId: 1,
                text: 1,
                chunkIndex: 1,
                score: {
                    $meta: "vectorSearchScore"
                }
            }
        }
    ]);
};