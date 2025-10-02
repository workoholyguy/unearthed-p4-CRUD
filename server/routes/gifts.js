import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { getGifts } from "../controllers/gifts.js";
import { getGiftById } from "../controllers/gifts.js";

// const __fileName = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__fileName);

const router = express.Router();

router.get("/", getGifts);

router.get("/:giftId", getGiftById);

export default router;
