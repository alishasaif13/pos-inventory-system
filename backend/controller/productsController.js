import Product from "../models/products.js";
import Stock from "../models/stock.js";

// GET all active products
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find({ status: "Y" })
      .populate("category", "name")
      .populate("uom", "name");

    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch products" });
  }
};


// ADD product
// ADD product
export const addProduct = async (req, res) => {
  try {
    const { productName, category, uom, costPrice, salePrice, qty, invoice_no } = req.body;

    if (!productName || !category || !uom || !costPrice || !salePrice) {
      return res.status(400).json({ message: "All fields except qty are required" });
    }

    // Duplicate check
    const duplicate = await Product.findOne({
      productName: productName.trim(),
      category,
      uom,
      status: "Y"
    });

    if (duplicate) {
      return res.status(400).json({ message: "This product already exists" });
    }

    const serialId = await Product.getNextSerialId();

    const newProduct = await Product.create({
      serialId,
      productName: productName.trim(),
      category,
      uom,
      costPrice,
      salePrice,
      qty: qty || 0
    });

    // If qty > 0, create stock entry
    if (qty && qty > 0) {
      await Stock.create({
        invoice_no: invoice_no || "N/A", // agar invoice number available hai to use karo
        product_id: newProduct._id,
        qty: qty,
        stock_status: "in",
        date: new Date()
      });
    }

    res.json({ message: "Product added successfully", product: newProduct });
  } catch (err) {
    console.error("ADD PRODUCT ERROR:", err);
    res.status(500).json({ message: "Failed to add product", error: err.message });
  }
};

// UPDATE product
// UPDATE product
export const updateProduct = async (req, res) => {
  try {
    const id = req.params.id;
    const { productName, category, uom, costPrice, salePrice } = req.body;

    if (!productName || !category || !uom || !costPrice || !salePrice) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Duplicate check excluding the same record
    const duplicate = await Product.findOne({
      productName: productName.trim(),
      category,
      uom,
      _id: { $ne: id },
      status: "Y"
    });

    if (duplicate) {
      return res.status(400).json({ message: "This product already exists" });
    }

    await Product.findByIdAndUpdate(id, {
      productName: productName.trim(),
      category,
      uom,
      costPrice,
      salePrice
    });

    res.json({ message: "Product updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update product" });
  }
};


// DELETE product
export const deleteProduct = async (req, res) => {
  try {
    const id = req.params.id;
    await Product.findByIdAndUpdate(id, { status: "N" });
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete product" });
  }
};

export const removeItem = (req, res) => {
  const { id } = req.params;

  if (!req.session.cart) req.session.cart = [];

  req.session.cart = req.session.cart.filter((i) => i.id !== id);

  res.json({ cart: req.session.cart });
};
