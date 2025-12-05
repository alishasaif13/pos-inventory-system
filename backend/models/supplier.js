import mongoose from "mongoose";

const supplierSchema = new mongoose.Schema(
  {
    serialId: {
      type: Number,
      unique: true,
    },

    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },

    contact: {
      type: String,
      required: [true, "Contact is required"],
      unique: true,
      trim: true,
    },

    email: {
      type: String,
      unique: true,
      sparse: true, // allows optional but still checks duplicates
    },

    cnic: {
      type: String,
      unique: true,
      sparse: true,
    },

    address: {
      type: String,
      required: [true, "Address is required"],
    },

    description: {
      type: String,
    },

    status: {
      type: String,
      default: "Y", // active
    },
  },
  { timestamps: true }
);

// Auto serialId
supplierSchema.pre("save", async function (next) {
  if (!this.serialId) {
    const last = await mongoose
      .model("Supplier")
      .findOne({})
      .sort({ serialId: -1 });

    this.serialId = last ? last.serialId + 1 : 1;
  }
  next();
});

export default mongoose.model("Supplier", supplierSchema);
