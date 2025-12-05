import Stock from "../models/stock.js";

// ADD STOCK ENTRY
export const addStock = async (req, res) => {
  try {
    const { invoice_no, product_id, qty } = req.body;

    if (!invoice_no || !product_id || !qty || qty <= 0)
      return res.status(400).json({ message: "Invalid input or qty must be > 0" });

    const newStock = new Stock({
      invoice_no,
      product_id,
      qty,
      stock_status: "in", // default
      date: new Date()
    });

    await newStock.save();
    res.json({ message: "Stock added", data: newStock });
  } catch (err) {
    console.error("ADD STOCK error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET ALL STOCK ENTRIES
export const getStocks = async (req, res) => {
  try {
    const stocks = await Stock.find()
      .populate("product_id", "name") // join product name
      .sort({ date: -1 });
    res.json(stocks);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
