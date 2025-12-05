import Labour from "../models/labour.js";

// Auto SerialId
const getNextSerialId = async () => {
  const last = await Labour.findOne().sort({ serialId: -1 });
  return last ? last.serialId + 1 : 1;
};

// GET ALL ACTIVE Labours
export const getLabours = async (req, res) => {
  try {
    const data = await Labour.find({ status: "Y" }).sort({ serialId: 1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch labours" });
  }
};

// CREATE Labour
export const createLabour = async (req, res) => {
  try {
    const { name, contact, cnic, email, address } = req.body;

    // Required fields check
    if (!name || !contact || !cnic) {
      return res.status(400).json({ message: "Name, Contact, and CNIC are required" });
    }

    // Check duplicates
    const duplicate = await Labour.findOne({
      $or: [
        { contact },
        { cnic },
        ...(email ? [{ email }] : [])
      ]
    });
    if (duplicate) {
      if (duplicate.contact === contact) return res.status(400).json({ message: "Contact already exists" });
      if (duplicate.cnic === cnic) return res.status(400).json({ message: "CNIC already exists" });
      if (email && duplicate.email === email) return res.status(400).json({ message: "Email already exists" });
    }

    const serialId = await getNextSerialId();
    const labour = new Labour({ ...req.body, serialId });
    await labour.save();
    res.json({ message: "Labour created", labour });
  } catch (err) {
    res.status(400).json({ message: err.message || "Failed to create labour" });
  }
};

// UPDATE Labour
export const updateLabour = async (req, res) => {
  try {
    const labour = await Labour.findById(req.params.id);
    if (!labour) return res.status(404).json({ message: "Labour not found" });

    const { name, contact, cnic, email, address, status } = req.body;

    // Check duplicates excluding self
   // Check duplicates
const duplicate = await Labour.findOne({
  _id: { $ne: labour ? labour._id : undefined }, // exclude self if updating
  $or: [
    { contact: req.body.contact },
    { cnic: req.body.cnic },
    ...(req.body.email ? [{ email: req.body.email }] : [])
  ]
});

if (duplicate) {
  if (duplicate.contact === req.body.contact) return res.status(400).json({ message: "Contact already exists" });
  if (duplicate.cnic === req.body.cnic) return res.status(400).json({ message: "CNIC already exists" });
  if (req.body.email && duplicate.email === req.body.email) return res.status(400).json({ message: "Email already exists" });
}


    // Update fields
    labour.name = name ?? labour.name;
    labour.contact = contact ?? labour.contact;
    labour.cnic = cnic ?? labour.cnic;
    labour.email = email ?? labour.email;
    labour.address = address ?? labour.address;
    labour.status = status ?? labour.status;

    const updated = await labour.save();
    res.json({ message: "Labour updated", labour: updated });
  } catch (err) {
    res.status(400).json({ message: err.message || "Failed to update labour" });
  }
};

// SOFT DELETE Labour
export const deleteLabour = async (req, res) => {
  try {
    const labour = await Labour.findById(req.params.id);
    if (!labour) return res.status(404).json({ message: "Labour not found" });

    labour.status = "N"; // soft delete
    await labour.save();

    res.json({ message: "Labour deleted (status set to N)" });
  } catch (err) {
    res.status(400).json({ message: err.message || "Failed to delete labour" });
  }
};
