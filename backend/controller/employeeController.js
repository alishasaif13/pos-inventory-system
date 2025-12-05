import Employee from "../models/employee.js";


// GET all employees
export const getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find();
    res.json(employees);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch employees" });
  }
};

// POST add new employee
export const addEmployee = async (req, res) => {
  try {
    const { name, email, contact, address, type, cnic } = req.body;

    // Check required fields
    if (!name || !contact || !address || !type)
      return res.status(400).json({ message: "Required fields missing" });

    const newEmployee = new Employee({ name, email, contact, address, type, cnic });
    const saved = await newEmployee.save();
    res.status(201).json(saved);
  } catch (err) {
    // Handle duplicate key error
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      return res.status(400).json({ message: `${field.toUpperCase()} already exists` });
    }
    res.status(500).json({ message: err.message || "Failed to add employee" });
  }
};

// PUT update employee
export const updateEmployee = async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) return res.status(404).json({ message: "Employee not found" });

    const { name, email, contact, address, type, status, cnic } = req.body;

    // Check duplicate contact in other employees
    if (contact !== emp.contact) {
      const exists = await Employee.findOne({ contact });
      if (exists) return res.status(400).json({ message: "CONTACT already exists" });
    }

    // Check duplicate CNIC in other employees
    if (cnic && cnic !== emp.cnic) {
      const exists = await Employee.findOne({ cnic });
      if (exists) return res.status(400).json({ message: "CNIC already exists" });
    }
    // Check duplicate EMAIL in other employees
if (email && email !== emp.email) {
  const exists = await Employee.findOne({ email });
  if (exists) return res.status(400).json({ message: "EMAIL already exists" });
}


    // Apply updates
    emp.name = name ?? emp.name;
    emp.email = email ?? emp.email;
    emp.contact = contact ?? emp.contact;
    emp.address = address ?? emp.address;
    emp.type = type ?? emp.type;
    emp.status = status ?? emp.status;
    emp.cnic = cnic ?? emp.cnic;

    const updated = await emp.save();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update employee" });
  }
};



// DELETE employee
export const deleteEmployee = async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) return res.status(404).json({ message: "Employee not found" });

    await emp.deleteOne();
    res.json({ message: "Employee deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to delete employee" });
  }
};
