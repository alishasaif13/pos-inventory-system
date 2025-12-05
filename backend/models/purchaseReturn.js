import mongoose from "mongoose";

const purchaseReturnSchema = new mongoose.Schema({
  purchase_return_invoice_no: { type: Number, required: true, unique: true },
  purchase_invoice_no: { type: String, required: true }, // number se string me change
  supplier_id: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", required: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false }, // optional
  total_amount: { type: Number, required: true },
  date: { type: Date, default: Date.now }
});

export default mongoose.model("PurchaseReturn", purchaseReturnSchema);
