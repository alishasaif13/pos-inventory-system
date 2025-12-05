// models/PurchaseDetail.js
import mongoose from "mongoose";

const PurchaseDetailSchema = new mongoose.Schema({
  invoice_no: { type: String, required: true },
  product_id: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  qty: { type: Number, required: true },
  cost: { type: Number, required: true },
  subtotal: { type: Number, required: true },
}, { timestamps: true });

export default mongoose.model("PurchaseDetail", PurchaseDetailSchema);
