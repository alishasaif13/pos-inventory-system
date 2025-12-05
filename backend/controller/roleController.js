import Role from "../models/Roles.js";

export const getRoles = async (req, res) => {
  try {
    const roles = await Role.find();
    res.json(roles);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch roles" });
  }
};

export const createRole = async (req, res) => {
  try {
    const { name } = req.body;
    const exists = await Role.findOne({ name });
    if (exists) return res.status(400).json({ message: "Role already exists" });
    const role = await Role.create({ name });
    res.json(role);
  } catch (err) {
    res.status(500).json({ message: "Failed to create role" });
  }
};

// Update role
export const updateRole = async (req, res) => {
  try {
    const { name } = req.body;
    const role = await Role.findByIdAndUpdate(req.params.id, { name }, { new: true });
    res.json(role);
  } catch (err) {
    res.status(500).json({ message: "Failed to update role" });
  }
};

// Delete role
export const deleteRole = async (req, res) => {
  try {
    await Role.findByIdAndDelete(req.params.id);
    res.json({ message: "Role deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete role" });
  }
};
