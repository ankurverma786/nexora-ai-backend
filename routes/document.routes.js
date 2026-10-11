import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

import {
    uploadDocument,
  getDocumentStatus,
} from "../controllers/document.controller.js";

const router = express.Router();

router.post(
    "/upload",
    authMiddleware,
    upload.single("document"),
    uploadDocument
);

router.get(
  "/status/:documentId",
  authMiddleware,
  getDocumentStatus
);

export default router;