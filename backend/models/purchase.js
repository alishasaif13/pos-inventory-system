import mongoose from "mongoose";

const PurchaseSchema = new mongoose.Schema({
  invoice_no: { type: String, required: true, unique: true },
  supplier_id: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", required: true },
  total_amount: { type: Number, required: true },
  paid_status: { type: String, enum: ["Paid", "Partial", "Pending"], default: "Paid" },
  order_date: { type: Date, required: true }
}, { timestamps: true });

export default mongoose.model("Purchase", PurchaseSchema);
