import mongoose from "mongoose";

// Counter schema
const counterSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  seq: { type: Number, default: 0 }
});

// ✅ Guard against redefinition
const Counter = mongoose.models.Counter || mongoose.model("Counter", counterSchema);

// Labour schema
const labourSchema = new mongoose.Schema({
  serialId: { type: Number, unique: true },
  name: { type: String, required: true },
  cnic: { type: String, unique: true, sparse: true },
  contact: { type: String, required: true, unique: true },
  email: { type: String, unique: true },
  address: { type: Number, sparse: true },
  status: { type: String, enum: ["Y", "N"], default: "Y" }
}, { timestamps: true });

// Auto-increment serialId before save
labourSchema.pre("save", async function (next) {
  if (!this.serialId) {
    const counter = await Counter.findOneAndUpdate(
      { name: "labour" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    this.serialId = counter.seq;
  }
  next();
});

// Export model
export default mongoose.models.Labour || mongoose.model("Labour", labourSchema);
