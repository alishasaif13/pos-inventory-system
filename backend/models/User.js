import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  contact: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Role",
    required: true
  },
  status: { type: String, enum: ["active", "inactive"], default: "active" }
});

export default mongoose.model("User", userSchema);
