import express from "express";
import { getUOMs, addUOM, updateUOM, deleteUOM } from "../controller/uomControllers.js";

const router = express.Router();

router.get("/", getUOMs);
router.post("/", addUOM);
router.put("/:id", updateUOM);
router.delete("/:id", deleteUOM);

export default router;
