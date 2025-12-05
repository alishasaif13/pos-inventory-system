// routes/purchaseReturnRoutes.js

import express from "express";
import { savePurchaseReturn ,searchInvoices ,getPurchaseReturnList } from "../controller/purchaseReturnController.js";

const router = express.Router();


router.get("/search", searchInvoices);
router.post("/", savePurchaseReturn);
router.get("/list", getPurchaseReturnList);
export default router;
