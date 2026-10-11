import mongoose from "mongoose";
import documentQueue from "../queues/documentQueue.js";
import Document from "../models/document.js";

export const uploadDocument = async (req, res) => {
  let document;

  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a PDF document",
      });
    }

    const { threadId } = req.body;

    if (!threadId?.trim()) {
      return res.status(400).json({
        message: "threadId is required",
      });
    }

    // 1. Create document before adding the job
    document = await Document.create({
      userId: req.user._id,
      threadId,
      fileName: req.file.originalname,
      filePath: req.file.path,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      status: "queued",
      totalChunks: 0,
    });

    // 2. Add documentId to the BullMQ job
    const job = await documentQueue.add("process-document", {
      documentId: document._id.toString(),
      file: {
        path: req.file.path,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
      },
      userId: req.user._id.toString(),
      threadId,
    });

    console.log("📥 Document job added:", job.id);
    console.log("📄 Document ID:", document._id);

    // 3. Return documentId immediately
    return res.status(202).json({
      message: "Document processing started",
      jobId: job.id,
      documentId: document._id,
      fileName: document.fileName,
      status: document.status,
    });
  } catch (error) {
    console.error("Queue error:", error);

    // If document was created but enqueueing failed
    if (document?._id) {
      await Document.findByIdAndUpdate(document._id, {
        status: "failed",
        errorMessage: error.message,
      }).catch((updateError) => {
        console.error("Failed to update document status:", updateError);
      });
    }

    return res.status(500).json({
      message: error.message || "Failed to queue document",
    });
  }
};

export const getDocumentStatus = async (req, res) => {
  try {
    const { documentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(documentId)) {
      return res.status(400).json({
        message: "Invalid document ID",
      });
    }

    const document = await Document.findOne({
      _id: documentId,
      userId: req.user._id,
    }).select(
      "fileName status totalChunks errorMessage createdAt updatedAt"
    );

    if (!document) {
      return res.status(404).json({
        message: "Document not found",
      });
    }

    return res.status(200).json({
      documentId: document._id,
      fileName: document.fileName,
      status: document.status,
      totalChunks: document.totalChunks,
      errorMessage: document.errorMessage,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt,
    });
  } catch (error) {
    console.error("Status API error:", error);

    return res.status(500).json({
      message: "Failed to fetch document status",
    });
  }
};