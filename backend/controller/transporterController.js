import Transporter from "../models/transporter.js";

// Auto SerialId
const getNextSerialId = async () => {
  const last = await Transporter.findOne().sort({ serialId: -1 });
  return last ? last.serialId + 1 : 1;
};

// GET ALL Transporters (only active)
export const getTransporters = async (req, res) => {
  try {
    const data = await Transporter.find({ status: "Y" }).sort({ serialId: 1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch transporters" });
  }
};

// CREATE Transporter
export const createTransporter = async (req, res) => {
  try {
    const { name, contact, cnic, email, address } = req.body;

    if (!name || !contact || !address) {
      return res.status(400).json({ message: "Name, Contact, and Address are required" });
    }

    const duplicate = await Transporter.findOne({
      $or: [
        { contact },
        ...(cnic ? [{ cnic }] : []),
        ...(email ? [{ email }] : [])
      ],
      status: "Y"
    });

    if (duplicate) {
      if (duplicate.contact === contact) return res.status(400).json({ message: "Contact already exists" });
      if (cnic && duplicate.cnic === cnic) return res.status(400).json({ message: "CNIC already exists" });
      if (email && duplicate.email === email) return res.status(400).json({ message: "Email already exists" });
    }

    const serialId = await getNextSerialId();
    const transporter = new Transporter({ ...req.body, serialId, status: "Y" });
    await transporter.save();

    res.json({ message: "Transporter created", transporter });
  } catch (err) {
    res.status(400).json({ message: err.message || "Failed to create transporter" });
  }
};

// UPDATE Transporter
export const updateTransporter = async (req, res) => {
  try {
    const transporter = await Transporter.findById(req.params.id);
    if (!transporter || transporter.status === "N") return res.status(404).json({ message: "Transporter not found" });

    const { name, contact, cnic, email, address, status } = req.body;

    const duplicate = await Transporter.findOne({
      _id: { $ne: transporter._id },
      $or: [
        { contact },
        ...(cnic ? [{ cnic }] : []),
        ...(email ? [{ email }] : [])
      ],
      status: "Y"
    });

    if (duplicate) {
      if (duplicate.contact === contact) return res.status(400).json({ message: "Contact already exists" });
      if (cnic && duplicate.cnic === cnic) return res.status(400).json({ message: "CNIC already exists" });
      if (email && duplicate.email === email) return res.status(400).json({ message: "Email already exists" });
    }

    transporter.name = name ?? transporter.name;
    transporter.contact = contact ?? transporter.contact;
    transporter.cnic = cnic ?? transporter.cnic;
    transporter.email = email ?? transporter.email;
    transporter.address = address ?? transporter.address;
    transporter.status = status ?? transporter.status;

    const updated = await transporter.save();
    res.json({ message: "Transporter updated", transporter: updated });
  } catch (err) {
    res.status(400).json({ message: err.message || "Failed to update transporter" });
  }
};

// SOFT DELETE Transporter
export const deleteTransporter = async (req, res) => {
  try {
    const transporter = await Transporter.findById(req.params.id);
    if (!transporter || transporter.status === "N") return res.status(404).json({ message: "Transporter not found" });

    transporter.status = "N";
    await transporter.save();

    res.json({ message: "Transporter deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message || "Failed to delete transporter" });
  }
};
