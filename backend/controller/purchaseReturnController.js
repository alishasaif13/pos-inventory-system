// controller/purchaseReturnController.js
import PurchaseReturn from "../models/purchaseReturn.js";
import PurchaseReturnDetails from "../models/purchaseReturnDetails.js";
import Stock from "../models/stock.js";
import Product from "../models/products.js";

async function getNextReturnInvoiceNo() {
  const last = await PurchaseReturn.findOne().sort({ purchase_return_invoice_no: -1 });
  return last ? last.purchase_return_invoice_no + 1 : 1;
}

// Save Purchase Return
export const savePurchaseReturn = async (req, res) => {
  try {
    const { purchase_invoice_no, supplier_id, items, total_amount } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "No items to return" });
    }

    // Generate return invoice no
    const purchase_return_invoice_no = await getNextReturnInvoiceNo();

    // Save main return header
    const header = await PurchaseReturn.create({
      purchase_return_invoice_no,
      purchase_invoice_no,
      supplier_id,
      total_amount
    });

    // Loop through items
    for (const item of items) {
      if (!item.product_id) continue;

      // Save return detail
      await PurchaseReturnDetails.create({
        purchase_invoice_no,
        purchase_return_invoice_no,
        product_id: item.product_id,
        product_name: item.product_name,
        return_qty: item.return_qty,
        price: item.price,
        subtotal: item.subtotal
      });

      // Add stock OUT entry
      await Stock.create({
        invoice_no: String(purchase_return_invoice_no),
        product_id: item.product_id,
        qty: item.return_qty,
        stock_status: "out", // stock going out
        date: new Date()
      });

      // Update product quantity
    await Product.findByIdAndUpdate(item.product_id, {
  $inc: { qty: -item.return_qty }
});

    }

    res.status(201).json({ message: "Purchase Return saved", header });
  } catch (err) {
    console.error("SAVE RETURN ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get Purchase Return List
export const getPurchaseReturnList = async (req, res) => {
  try {
    const list = await PurchaseReturn.find()
      .sort({ createdAt: -1 })
      .populate("supplier_id", "name");

    // Format for frontend table
    const formattedList = list.map((item, index) => ({
      sr: index + 1,
      date: item.createdAt,
      invoice_no: item.purchase_return_invoice_no,
      purchase_invoice_no: item.purchase_invoice_no,
      supplier_name: item.supplier_id?.name || "",
      total_amount: item.total_amount
    }));

    res.json(formattedList);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch purchase return list" });
  }
};

// Search Invoices (placeholder)
export const searchInvoices = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) return res.json([]);
    const results = await PurchaseReturn.find({
      $where: function () {
        return String(this.purchase_return_invoice_no).includes(query) ||
               String(this.purchase_invoice_no).includes(query);
      }
    }).populate("supplier_id", "name");

    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Search failed" });
  }
};
