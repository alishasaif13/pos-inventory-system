import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      trim: true,
      unique: true,  
      lowercase: true
    },
      cnic: {
      type: String,
      trim: true,
      unique: true,  
      sparse: true   
    },
    contact: {
     type: String, required: true, unique: true
    },
    address: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ["worker", "other"],
      required: true
    },
    status: {
      type: String,
      default: "active"
    }
  },
  { timestamps: true }
);

export default mongoose.model("Employee", employeeSchema);
