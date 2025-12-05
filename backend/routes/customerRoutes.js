
import express from "express";
import mongoose from "mongoose";
import Customer from "../models/Customer.js";
const router = express.Router();
// CREATE 
router.post("/", async (req, res) => {
  try {
    const { name, cnic, contact, email, address } = req.body;

    if (!name || !contact) {
      return res.status(400).json({ message: "Name and contact are required" });
    }
    const duplicateCheck = await Customer.findOne({
      $or: [
        { cnic: cnic || null },
        { contact },
        { address: address || null }
      ]
    });

    if (duplicateCheck) {
      return res.status(400).json({ message: "Duplicate cnic, contact or address found" });
    }
    const newCustomer = await Customer.create({
      name,
      cnic: cnic || null,
      contact,
      email: email || null,
      address: address || null,
      status: "Y"
    });
    res.status(201).json({ message: "Customer created", data: newCustomer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// READ all
router.get("/", async (req, res) => {
  try {
    const customers = await Customer.find({ status: "Y" });
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get("/:id", async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer || customer.status === "N") return res.status(404).json({ message: "Customer not found" });
    res.json(customer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE 
router.put("/:id", async (req, res) => {
  try {
    const { name, cnic, contact, email, address } = req.body;
    const updateData = { name, cnic, contact, email, address };
    const duplicateCheck = await Customer.findOne({
      _id: { $ne: req.params.id },
      $or: [
        { cnic: cnic || null },
        { contact },
        { address: address || null }
      ]
    });
    if (duplicateCheck) return res.status(400).json({ message: "Duplicate cnic, contact or address found" });
    const updatedCustomer = await Customer.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!updatedCustomer) return res.status(404).json({ message: "Customer not found" });
    res.json({ message: "Customer updated", data: updatedCustomer });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// DELETE 
router.delete("/:id", async (req, res) => {
  try {
    const deletedCustomer = await Customer.findByIdAndUpdate(
      req.params.id,
      { status: "N" },
      { new: true }
    );
    if (!deletedCustomer) return res.status(404).json({ message: "Customer not found" });
    res.json({ message: "Customer deleted (soft delete)", data: deletedCustomer });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
export default router;
