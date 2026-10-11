import mongoose from "mongoose";
import Chunk from "../models/chunk.js";

export async function searchSimilarChunks(
  queryEmbedding,
  userId,
  documentId = null,
  limit = 3
) {
  const objectUserId = new mongoose.Types.ObjectId(userId);

  const filter = {
    userId: objectUserId
  };

  if (documentId) {
    filter.documentId = new mongoose.Types.ObjectId(documentId);
  }

  const results = await Chunk.aggregate([
    {
      $vectorSearch: {
        index: "vector_index",
        path: "embedding",
        queryVector: queryEmbedding,
        numCandidates: 50,
        limit,
        filter
      }
    },
    {
      $project: {
        _id: 1,
        text: 1,
        documentId: 1,
        chunkIndex: 1,
        score: {
          $meta: "vectorSearchScore"
        }
      }
    }
  ]);

  return results;
}