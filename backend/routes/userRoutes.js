import express from "express";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import Role from "../models/Roles.js";

const router = express.Router();

// CREATE user
router.post("/", async (req, res) => {
  try {
    const { name, email, contact, password, role } = req.body;
    if (!name || !email || !contact || !password || !role) {
      return res.status(400).json({ message: "All fields required" });
    }
    const existingUser = await User.findOne({ $or: [{ email }, { contact }] });
    if (existingUser) {
      return res.status(400).json({ message: "Email or contact already exists" });
    }
    const roleDoc = await Role.findById(role);
    if (!roleDoc) return res.status(400).json({ message: "Invalid role ID" });
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      name,
      email,
      contact,
      password: hashedPassword,
      role: roleDoc._id,
    });

    res.status(201).json({ message: "User created", data: newUser });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// GET all users 
router.get("/", async (req, res) => {
  try {
    const users = await User.find().populate("role", "name");
    const filteredUsers = users.filter(u => u.role && u.role._id.toString() !== "1");
    res.json(filteredUsers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// UPDATE user
router.put("/:id", async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.role) {
      const roleDoc = await Role.findById(updateData.role);
      if (!roleDoc) return res.status(400).json({ message: "Invalid role ID" });
      updateData.role = roleDoc._id;
    }
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }
    const updatedUser = await User.findByIdAndUpdate(req.params.id, updateData, { new: true }).populate("role", "name");
    res.json(updatedUser);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating user" });
  }
});

// DELETE user
router.delete("/:id", async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

export default router;
