import mongoose from "mongoose";

const roleSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  status: { type: String, enum: ["active", "inactive"], default: "active" }
});

export default mongoose.model("Role", roleSchema);

