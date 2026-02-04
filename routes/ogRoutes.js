import express from "express";
import { handleGetProductOG } from "../controllers/ogController.js";

const router = express.Router();

// OG preview for a single product
router.get("/products/:productId/og", handleGetProductOG);

export default router;
