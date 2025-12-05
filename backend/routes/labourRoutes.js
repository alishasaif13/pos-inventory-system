import express from "express";
import {
  getLabours,
  createLabour,
  updateLabour,
  deleteLabour,
} from "../controller/labourControllers.js";

const router = express.Router();

router.get("/", getLabours);
router.post("/", createLabour);
router.put("/:id", updateLabour);
router.delete("/:id", deleteLabour);

export default router;
