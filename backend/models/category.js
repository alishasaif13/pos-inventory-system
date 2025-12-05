import mongoose from "mongoose";

const CategorySchema = new mongoose.Schema({
  serialId: { type: Number, required: true, unique: true },
  name: { type: String, required: true, unique: true, trim: true },
  status: { type: String, enum: ["Y", "N"], default: "Y" }
});


// Auto increment serialId
CategorySchema.statics.getNextSerialId = async function () {
  const last = await this.findOne().sort({ serialId: -1 });
  return last ? last.serialId + 1 : 1;
};

export default mongoose.model("Category", CategorySchema);
