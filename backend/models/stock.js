import mongoose from "mongoose";

const StockSchema = new mongoose.Schema({
  invoice_no: { type: String, required: true },
  product_id: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  qty: { type: Number, required: true },
  stock_status: { type: String, enum: ["in", "out"], default: "in" },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model("Stock", StockSchema);
