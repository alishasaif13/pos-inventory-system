import mongoose from "mongoose";
const productSchema = new mongoose.Schema({
  serialId: { type: Number, required: true, unique: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
uom: { type: mongoose.Schema.Types.ObjectId, ref: "UOM", required: true },

  productName: { type: String, required: true },
  costPrice: { type: Number, required: true },
  salePrice: { type: Number, required: true },
  qty: { type: Number, default: 0 },
  status: { type: String, enum: ["Y", "N"], default: "Y" }
});


// Auto increment serialId
productSchema.statics.getNextSerialId = async function () {
  const last = await this.findOne().sort({ serialId: -1 });
  return last ? last.serialId + 1 : 1;
};

// 🔹 Auto-populate category and uom on find/findOne
function autoPopulate(next) {
  this.populate("category").populate("uom");
  next();
}
productSchema.pre("find", autoPopulate);
productSchema.pre("findOne", autoPopulate);

export default mongoose.model("Product", productSchema);
