import mongoose from "mongoose";

// Counter schema for auto-increment
const counterSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  seq: { type: Number, default: 0 }
});

const Counter = mongoose.models.Counter || mongoose.model("Counter", counterSchema);

// Transporter schema
const transporterSchema = new mongoose.Schema({
  serialId: { type: Number, unique: true },
  name: { type: String, required: true },
  cnic: { type: String, unique: true, sparse: true },
  contact: { type: String, required: true, unique: true },
  email: { type: String },
  address: { type: String, sparse: true },
  status: { type: String, enum: ["Y", "N"], default: "Y" }
}, { timestamps: true });

// Auto-increment serialId
transporterSchema.pre("save", async function(next) {
  if (!this.serialId) {
    const counter = await Counter.findOneAndUpdate(
      { name: "transporter" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    this.serialId = counter.seq;
  }
  next();
});

export default mongoose.models.Transporter || mongoose.model("Transporter", transporterSchema);
