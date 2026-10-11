
import "dotenv/config";
import mongoose from "mongoose";
import { Worker } from "bullmq";

import Document from "../models/document.js";

import dns from "dns";

dns.setServers([
  "1.1.1.1",
  "8.8.8.8"
]);

import { processDocument } from "../services/document.service.js";

const documentWorker = new Worker(
  "document-processing",

  
async (job) => {
  console.log("🚀 Processing document job:", job.id);

  const { file, userId, threadId, documentId } = job.data;

  const result = await processDocument({
    file,
    userId,
    threadId,
    documentId,
  });

  console.log("✅ Document processing completed:", job.id);

  return result;
},

  {
    connection: {
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
      username: process.env.REDIS_USERNAME,
      password: process.env.REDIS_PASSWORD,
    },
    concurrency: 2,
  }
);

documentWorker.on("completed", (job) => {
  console.log(`✅ Job ${job.id} completed`);
});


documentWorker.on("failed", async (job, error) => {
  console.error(`❌ Job ${job?.id} failed:`, error.message);

  if (!job) return;

  const maxAttempts = job.opts.attempts ?? 1;

  if (job.attemptsMade >= maxAttempts) {
    try {
      await Document.findByIdAndUpdate(job.data.documentId, {
        status: "failed",
        errorMessage: error.message,
      });

      console.log(
        "❌ Document marked as failed:",
        job.data.documentId
      );
    } catch (dbError) {
      console.error("Status update failed:", dbError.message);
    }
  }
});


documentWorker.on("error", (error) => {
  console.error("Worker error:", error);
});

console.log("Redis host:", process.env.REDIS_HOST);
console.log("Redis port:", process.env.REDIS_PORT);
console.log("Redis username loaded:", !!process.env.REDIS_USERNAME);

async function startWorker() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Worker connected to MongoDB");

    await documentWorker.waitUntilReady();
    console.log("👷 Document worker is ready");
  } catch (error) {
    console.error("❌ Worker startup failed:", error);
    process.exit(1);
  }
}

startWorker();
