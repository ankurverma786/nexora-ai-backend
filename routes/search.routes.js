import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
    search
} from "../controllers/search.controller.js";


const router = express.Router();


router.post(
    "/search",
    authMiddleware,
    search
);


export default router;