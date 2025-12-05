import Purchase from "../models/purchase.js";
import PurchaseDetail from "../models/purchaseDetail.js";
import Stock from "../models/stock.js";
import Product from "../models/products.js";

export const savePurchase = async (req, res) => {
  try {
    const { supplierId, paid_status, items } = req.body;

    if (!items || items.length === 0)
      return res.status(400).json({ message: "Items missing" });

    const invoice_no = "INV-" + Date.now();

    // total
    const total_amount = items.reduce((sum, it) => sum + it.qty * it.cost, 0);

    // Purchase main entry
    await Purchase.create({
      invoice_no,
      supplier_id: supplierId,
      order_date: new Date(),
      total_amount,
      paid_status,
    });

    // loop items for details + stock + product qty
    for (const item of items) {
      const subtotal = item.qty * item.cost;

      await PurchaseDetail.create({
        invoice_no,
        product_id: item.productId,
        qty: item.qty,
        cost: item.cost,
        subtotal,
      });

      await Stock.create({
  invoice_no: invoice_no,   // purchase ka invoice_no
  product_id: item.productId,
  qty: item.qty,
  stock_status: "in",       // purchase me stock in hona chahiye
  date: new Date()
});

   await Product.findByIdAndUpdate(item.productId, {
  $inc: {  qty: item.qty }  // purchase me quantity increase
});


    }

    res.json({ message: "Purchase saved", invoice_no });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getPurchases = async (req, res) => {
  try {
    const data = await Purchase.find()
      .populate("supplier_id", "name")
      .sort({ order_date: -1 });

    res.json(data);
  } catch {
    res.status(500).json({ message: "Error loading purchases" });
  }
};

export const getInvoice = async (req, res) => {
  try {
    const invoice_no = req.params.invoice_no;

    const purchase = await Purchase.findOne({ invoice_no }).populate(
      "supplier_id",
      "name phone"
    );

    if (!purchase)
      return res.status(404).json({ message: "Invoice not found" });

    const items = await PurchaseDetail.find({ invoice_no }).populate(
      "product_id",
      "productName uom costPrice"
    );

    const itemList = items.map((i) => ({
      product: i.product_id.productName,
      qty: i.qty,
      cost: i.cost,
      subtotal: i.subtotal,
    }));

    res.json({
      invoice_no,
      supplier: purchase.supplier_id,
      total_amount: purchase.total_amount,
      order_date: purchase.order_date,
      items: itemList,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Invoice fetch failed" });
  }
};
