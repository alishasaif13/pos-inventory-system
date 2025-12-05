import mongoose from "mongoose";

const UOMSchema = new mongoose.Schema({
  serialId: { type: Number, required: true }, // removed unique to avoid conflicts
  name: { type: String, required: true, unique: true, trim: true },
  status: { type: String, enum: ["Y", "N"], default: "Y" }
}, { timestamps: true });

// Auto increment serialId safely
UOMSchema.statics.getNextSerialId = async function () {
  // Only active UOMs
  const activeUOMs = await this.find({ status: "Y" }).sort({ serialId: 1 });
  let expected = 1;
  for (let u of activeUOMs) {
    if (u.serialId !== expected) break;
    expected++;
  }
  return expected;
};

export default mongoose.model("UOM", UOMSchema);
