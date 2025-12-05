import Supplier from "../models/supplier.js";

// Auto serial ID
const getNextSerialId = async () => {
  const last = await Supplier.findOne().sort({ serialId: -1 });
  return last ? last.serialId + 1 : 1;
};

export const getSuppliers = async (req, res) => {
  try {
    const data = await Supplier.find().sort({ serialId: 1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch suppliers" });
  }
};

export const createSupplier = async (req, res) => {
  try {
    const serialId = await getNextSerialId();
    const supplier = new Supplier({ ...req.body, serialId });
    await supplier.save();
    res.json({ message: "Supplier created", supplier });
  } catch (err) {
    // Handle duplicate key
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      return res.status(400).json({ message: `${field.toUpperCase()} already exists` });
    }
    res.status(400).json({ message: err.message || "Failed to create supplier" });
  }
};

export const updateSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) return res.status(404).json({ message: "Supplier not found" });

    // Update fields
    const { name, contact, cnic, email, address, description, status } = req.body;
    supplier.name = name ?? supplier.name;
    supplier.contact = contact ?? supplier.contact;
    supplier.cnic = cnic ?? supplier.cnic;
    supplier.email = email ?? supplier.email;
    supplier.address = address ?? supplier.address;
    supplier.description = description ?? supplier.description;
    supplier.status = status ?? supplier.status;

    const updated = await supplier.save();
    res.json({ message: "Supplier updated", supplier: updated });
  } catch (err) {
    // Handle duplicate key
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      return res.status(400).json({ message: `${field.toUpperCase()} already exists` });
    }
    res.status(400).json({ message: err.message || "Failed to update supplier" });
  }
};

export const deleteSupplier = async (req, res) => {
  try {
    await Supplier.findByIdAndDelete(req.params.id);
    res.json({ message: "Supplier deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message || "Failed to delete supplier" });
  }
};
