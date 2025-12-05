
import Category from "../models/category.js";

// Example: categories controller
export const getCategories = async (req, res) => {
  try {
    const data = await Category.find({ status: "Y" }).sort({ serialId: 1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch categories" });
  }
};


export const addCategory = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: "Name required" });

    const exists = await Category.findOne({ name: name.trim() });
    if (exists) return res.status(400).json({ message: "Category exists" });

    const serialId = await Category.getNextSerialId();
    const newCat = new Category({ serialId, name: name.trim(), status: "Y" });
    await newCat.save();

    res.json({ message: "Category added", data: newCat });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};


// UPDATE
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const exists = await Category.findOne({ name: name.trim(), _id: { $ne: id } });
    if (exists) return res.status(400).json({ message: "Category already exists" });

    const updated = await Category.findByIdAndUpdate(id, { name: name.trim() }, { new: true });
    if (!updated) return res.status(404).json({ message: "Category not found" });

    res.json({ message: "Category updated", data: updated });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// SOFT DELETE
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Category.findByIdAndUpdate(id, { status: "N" }, { new: true });
    if (!deleted) return res.status(404).json({ message: "Category not found" });

    res.json({ message: "Category deleted", data: deleted });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
