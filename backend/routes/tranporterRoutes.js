import express from "express";
import {
  getTransporters,
  createTransporter,
  updateTransporter,
  deleteTransporter,
} from "../controller/transporterController.js";

const router = express.Router();

router.get("/", getTransporters);
router.post("/", createTransporter);
router.put("/:id", updateTransporter);
router.delete("/:id", deleteTransporter);

export default router;
