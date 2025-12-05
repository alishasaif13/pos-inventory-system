import bcrypt from "bcryptjs";
import User from "./models/User.js";
import connectDB from "./config/db.js";
import dotenv from "dotenv";
dotenv.config();
const createSuperAdmin = async () => {
  await connectDB();
  const exists = await User.findOne({ role: 1 });
  if (exists) {
    console.log("Superadmin already exists");
    process.exit();
  }
  const hashed = await bcrypt.hash("12345678", 10);
  await User.create({
    name: "Super Admin",
    email: "superadmin@gmail.com",
    contact: "03470618790",
    password: hashed,
    role: 1,
    status: "active"
  });
  console.log("Superadmin created");
  process.exit();
};
createSuperAdmin();
