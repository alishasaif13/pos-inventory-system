import Customer from "../models/Customer.js";

// GET all customers
export const getCustomers = async (req, res) => {
  try {
    const data = await Customer.find().sort({ serialId: 1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch customers." });
  }
};

// CREATE customer
export const createCustomer = async (req, res) => {
  try {
    const { name, contact, cnic, email, address } = req.body;

    if (!name || !contact || !address) {
      return res.status(400).json({ message: "Name, Contact and Address are required." });
    }

    // Duplicate check
    const duplicate = await Customer.findOne({
      $or: [
        { contact },
        ...(cnic ? [{ cnic }] : []),
        ...(email ? [{ email }] : []),
        { address }
      ]
    });

    if (duplicate) {
      if (duplicate.contact === contact)
        return res.status(400).json({ message: "Contact already exists." });
      if (cnic && duplicate.cnic === cnic)
        return res.status(400).json({ message: "CNIC already exists." });
      if (email && duplicate.email === email)
        return res.status(400).json({ message: "Email already exists." });
      if (duplicate.address === address)
        return res.status(400).json({ message: "Address already exists." });

      return res.status(400).json({ message: "Duplicate value found." });
    }

    const customer = new Customer(req.body);
    await customer.save();

    res.status(201).json({ message: "Customer added successfully.", customer });
  } catch (err) {
    res.status(500).json({ message: "Failed to create customer." });
  }
};

// UPDATE customer
export const updateCustomer = async (req, res) => {
  try {
    const id = req.params.id;
    const { name, contact, cnic, email, address, status } = req.body;

    if (!name || !contact || !address) {
      return res.status(400).json({ message: "Name, Contact and Address are required." });
    }

    const customer = await Customer.findById(id);
    if (!customer) return res.status(404).json({ message: "Customer not found." });

    // Duplicate check (excluding current record)
    const duplicate = await Customer.findOne({
      _id: { $ne: id },
      $or: [
        { contact },
        ...(cnic ? [{ cnic }] : []),
        ...(email ? [{ email }] : []),
        { address }
      ]
    });

    if (duplicate) {
      if (duplicate.contact === contact)
        return res.status(400).json({ message: "Contact already exists." });
      if (cnic && duplicate.cnic === cnic)
        return res.status(400).json({ message: "CNIC already exists." });
      if (email && duplicate.email === email)
        return res.status(400).json({ message: "Email already exists." });
      if (duplicate.address === address)
        return res.status(400).json({ message: "Address already exists." });

      return res.status(400).json({ message: "Duplicate value found." });
    }

    // Update fields
    customer.name = name;
    customer.contact = contact;
    customer.cnic = cnic || "";
    customer.email = email || "";
    customer.address = address;
    customer.status = status ?? customer.status;

    const updatedCustomer = await customer.save();

    res.json({ message: "Customer updated successfully.", customer: updatedCustomer });
  } catch (err) {
    res.status(500).json({ message: "Failed to update customer." });
  }
};

// DELETE customer
export const deleteCustomer = async (req, res) => {
  try {
    const deleted = await Customer.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Customer not found." });

    res.json({ message: "Customer deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete customer." });
  }
};
