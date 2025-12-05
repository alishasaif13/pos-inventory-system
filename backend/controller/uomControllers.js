import UOM from "../models/uom.js";

// GET ALL ACTIVE
export const getUOMs = async (req, res) => {
  try {
    const data = await UOM.find({ status: "Y" }).sort({ serialId: 1 });
    res.json(data);
  } catch (err) {
    console.error("GET UOMs error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ADD
export const addUOM = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: "UOM name required" });

    const exists = await UOM.findOne({ name: name.trim() });
    if (exists) return res.status(400).json({ message: "UOM already exists" });

    const serialId = await UOM.getNextSerialId();
    const newUOM = new UOM({ serialId, name: name.trim(), status: "Y" });
    await newUOM.save();

    res.json({ message: "UOM added", data: newUOM });
  } catch (err) {
    console.error("ADD UOM error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// UPDATE
export const updateUOM = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const exists = await UOM.findOne({ name: name.trim(), _id: { $ne: id } });
    if (exists) return res.status(400).json({ message: "UOM already exists" });

    const updated = await UOM.findByIdAndUpdate(id, { name: name.trim() }, { new: true });
    if (!updated) return res.status(404).json({ message: "UOM not found" });

    res.json({ message: "UOM updated", data: updated });
  } catch (err) {
    console.error("UPDATE UOM error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// SOFT DELETE
export const deleteUOM = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await UOM.findByIdAndUpdate(id, { status: "N" }, { new: true });
    if (!deleted) return res.status(404).json({ message: "UOM not found" });

    res.json({ message: "UOM deleted", data: deleted });
  } catch (err) {
    console.error("DELETE UOM error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
