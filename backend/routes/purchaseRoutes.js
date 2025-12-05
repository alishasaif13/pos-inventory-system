import express from "express";
import { savePurchase, getPurchases, getInvoice } from "../controller/purchaseController.js";
import { savePurchaseReturn } from "../controller/purchaseReturnController.js";
const router = express.Router();
router.get("/", getPurchases);  
router.post("/save", savePurchase);
router.post("/purchase-return", savePurchaseReturn);

router.get("/invoice/:invoice_no", getInvoice);

export default router;
