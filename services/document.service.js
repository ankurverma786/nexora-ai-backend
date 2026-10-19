import fs from "fs";
import { PDFParse } from "pdf-parse";
import Document from "../models/document.js";

import { createChunks } from "./ChunkService.js";
import { generateEmbedding } from "./embeddingService.js";
import redisClient from "../config/redis.js";
import { createChunk } from "../repositories/chunk.repository.js";

export const processDocument = async ({
  file,
  userId,
  threadId,
  documentId,
}) => {
  if (!file || !documentId || !threadId) {
    throw new Error("file, documentId and threadId are required");
  }

  console.log("🔥 UPLOAD SERVICE STARTED");

  // Reuse the document created by the controller
  const document = await Document.findOneAndUpdate(
    {
      _id: documentId,
      userId,
    },
    {
      status: "processing",
      errorMessage: null,
    },
    { new: true }
  );

  if (!document) {
    throw new Error("Document record not found");
  }

  try {
    // 1. Read PDF
    const pdfBuffer = fs.readFileSync(file.path);
    console.log("✅ PDF read");

    // 2. Extract text
    const parser = new PDFParse({ data: pdfBuffer });

    let result;

    try {
      result = await parser.getText();
    } finally {
      await parser.destroy();
    }

    const text = result.text;

    console.log("✅ Text extracted:", text.length);

    if (!text.trim()) {
      throw new Error("No readable text found in PDF");
    }

    // 3. Create chunks
    const chunks = createChunks(text);
    console.log("📄 Extracted PDF text:", text);
console.log("🧩 First chunk:", chunks[0]?.text);
console.log("📏 Chunk count:", chunks.length);

    if (!chunks.length) {
      throw new Error("No chunks generated from PDF");
    }

    // 4. Generate embeddings and save chunks
    for (const chunk of chunks) {
      console.log(
        `🔥 Processing chunk ${chunk.chunkIndex + 1}/${chunks.length}`
      );

      const embedding = await generateEmbedding(chunk.text);

      await createChunk({
        documentId: document._id,
        userId,
        text: chunk.text,
        embedding,
        chunkIndex: chunk.chunkIndex,
      });

      console.log(`✅ Chunk ${chunk.chunkIndex} saved`);
    }

    // 5. Invalidate chat cache
    const pattern = `chat:${userId}:${threadId}:*`;

    for await (const keys of redisClient.scanIterator({
      MATCH: pattern,
      COUNT: 100,
    })) {
      if (keys.length > 0) {
        await redisClient.del(...keys);
        console.log("🗑️ Deleted cache keys:", keys);
      }
    }

    // 6. Mark completed
    await Document.findByIdAndUpdate(document._id, {
      status: "completed",
      totalChunks: chunks.length,
      errorMessage: null,
    });

    console.log("✅ Document processing completed:", document._id);

    return {
      documentId: document._id.toString(),
      fileName: document.fileName,
      totalChunks: chunks.length,
    };
  } catch (error) {
    // Do not mark failed here: BullMQ may retry the job.
    // The worker will mark it failed after the final attempt.
    console.error("❌ Document processing error:", error.message);
    throw error;
  }
};