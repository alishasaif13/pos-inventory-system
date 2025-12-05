import express from "express";
import { addStock, getStocks } from "../controllers/stockControllers.js";

const router = express.Router();

// POST stock entry
router.post("/", addStock);

// GET all stock
router.get("/", getStocks);

export default router;
