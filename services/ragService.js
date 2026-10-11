import { generateEmbedding } from "./embeddingService.js";

import { searchSimilarChunks } from "./vectorSearchService.js";

import getOpenAiAPIResponse from "../utils/openAi.js";

import Document from "../models/document.js";

export async function generateRAGResponse(question, userId, threadId) {
  console.log("========== RAG DEBUG ==========");

  console.log("Question:", question);
  console.log("User ID:", userId);
  console.log("Thread ID:", threadId);

  // =====================================
  // 1. Check PDF for CURRENT THREAD
  // =====================================

  const uploadedDocument = await Document.findOne({
    userId,
    threadId,
  });

  console.log("Document found:", uploadedDocument);

  // =====================================
  // 2. NO PDF IN CURRENT THREAD
  // =====================================

  if (!uploadedDocument) {
    console.log("❌ NO DOCUMENT FOUND FOR THIS THREAD");

    const answer = await getOpenAiAPIResponse(question);

    return {
      answer,
      sources: [],
    };
  }

  // =====================================
  // 3. PDF FOUND
  // =====================================

  console.log("✅ DOCUMENT FOUND");

  console.log("Document ID:", uploadedDocument._id);

  console.log("Document Name:", uploadedDocument.fileName);

  // =====================================
  // 4. Generate question embedding
  // =====================================

  const queryEmbedding = await generateEmbedding(question);

  // =====================================
  // 5. Search chunks
  // =====================================

  const relevantChunks = await searchSimilarChunks(
    queryEmbedding,
    userId,
    uploadedDocument._id,
    3,
  );

  console.log(
    "Relevant chunks:",
    relevantChunks.length
);

const topScore =
    relevantChunks[0]?.score || 0;

console.log(
    "🔥 Top similarity score:",
    topScore
);

  const MIN_SCORE = 0.80;


if (
    !relevantChunks ||
    relevantChunks.length === 0 ||
    topScore < MIN_SCORE
) {

    console.log(
        "⚠️ Low similarity → Normal Gemini"
    );

    const answer =
        await getOpenAiAPIResponse(question);

    return {
        answer,
        sources: []
    };
}

  console.log("✅ RELEVANT CHUNKS FOUND");

  // =====================================
  // 7. Build RAG context
  // =====================================

  const context = relevantChunks
    .map((chunk, index) => {
      return `
Source ${index + 1}

Chunk Index:
${chunk.chunkIndex}

Content:
${chunk.text}
`;
    })
    .join("\n-------------------------\n");

  console.log("RAG Context:", context);

  // =====================================
  // 8. Gemini + RAG Context
  // =====================================

  const answer = await getOpenAiAPIResponse(question, context);

  // =====================================
  // 9. Return
  // =====================================

  return {
    answer,
    sources: relevantChunks,
  };
}
