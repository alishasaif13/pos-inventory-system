import mongoose from "mongoose";

const purchaseReturnDetailsSchema = new mongoose.Schema({
  purchase_invoice_no: { type: String, required: true },
  purchase_return_invoice_no: { type: Number, required: true },
  product_id: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  product_name: { type: String, required: true },
  return_qty: { type: Number, required: true },
  price: { type: Number, required: true },
  subtotal: { type: Number, required: true }
});

export default mongoose.model("PurchaseReturnDetails", purchaseReturnDetailsSchema);
