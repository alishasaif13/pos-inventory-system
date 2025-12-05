import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import axios from "../api/axiosInstance";
import Sidebar from "./Sidebar";

export default function AddPurchase() {
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([]);

  const [purchaseDate] = useState(new Date().toISOString().slice(0, 10));
  const [supplierId, setSupplierId] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("Paid");

  const [searchTerm, setSearchTerm] = useState("");
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [qty, setQty] = useState("");
  const [unitPrice, setUnitPrice] = useState("");

  useEffect(() => {
    loadSuppliers();
    loadProducts();
  }, []);

  const loadSuppliers = async () => {
    try {
      const res = await axios.get("/suppliers");
      setSuppliers(res.data);
    } catch {
      Swal.fire("Error", "Failed to load suppliers", "error");
    }
  };

  const loadProducts = async () => {
    try {
      const res = await axios.get("/products");
      setProducts(res.data);
    } catch {
      Swal.fire("Error", "Failed to load products", "error");
    }
  };

  useEffect(() => {
    if (searchTerm) {
      setFilteredProducts(
        products.filter((p) =>
          p.productName.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    } else {
      setFilteredProducts([]);
    }
  }, [searchTerm, products]);

  const selectProduct = (product) => {
    setSelectedProduct(product);
    setSearchTerm(product.productName);
    setFilteredProducts([]);
    setUnitPrice(product.retailPrice || "");
  };

  const addItem = () => {
    if (!selectedProduct || !qty || !unitPrice) {
      Swal.fire("Missing Fields", "Please fill all fields", "warning");
      return;
    }

    const newItem = {
      productId: selectedProduct._id,
      productName: selectedProduct.productName,
      qty: Number(qty),
      cost: Number(unitPrice),
      unit: selectedProduct.unit || "-",
      retailPrice: selectedProduct.retailPrice || 0,
    };

    setItems([...items, newItem]);

    setSelectedProduct(null);
    setSearchTerm("");
    setQty("");
    setUnitPrice("");
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const savePurchase = async () => {
    if (!supplierId) {
      Swal.fire("Error", "Select a supplier", "error");
      return;
    }
    if (items.length === 0) {
      Swal.fire("Error", "Add at least one product", "error");
      return;
    }
    try {
      await axios.post("/purchase/save", {
        supplierId,
        paid_status: paymentStatus,
        items,
      });
      Swal.fire("Success", "Purchase saved", "success");
      setItems([]);
      setSupplierId("");
      setPaymentStatus("Paid");
    } catch {
      Swal.fire("Error", "Failed to save purchase", "error");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 p-6">
        <h2 className="text-3xl font-bold mb-6 text-gray-800">Add Purchase</h2>

        {/* Date + Supplier + Payment */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block font-medium text-gray-700 mb-1">Date</label>
            <input type="date" value={purchaseDate} disabled className="w-full border px-3 py-2 rounded" />
          </div>

          <div>
            <label className="block font-medium text-gray-700 mb-1">Supplier</label>
            <select
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              className="w-full border px-3 py-2 rounded"
            >
              <option value="">Select Supplier</option>
              {suppliers.map((s) => (
                <option key={s._id} value={s._id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-medium text-gray-700 mb-1">Payment Status</label>
            <select
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value)}
              className="w-full border px-3 py-2 rounded"
            >
              <option>Paid</option>
              <option>Partial</option>
              <option>Pending</option>
            </select>
          </div>
        </div>

        {/* Product Search + Details */}
        <div className="mb-4 relative">
          <label className="block font-medium text-gray-700 mb-1">Search Product</label>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border px-3 py-2 rounded"
            placeholder="Type product name..."
          />
          {filteredProducts.length > 0 && (
            <ul className="absolute bg-white border w-full mt-1 max-h-40 overflow-auto shadow rounded z-10">
              {filteredProducts.map((p) => (
                <li
                  key={p._id}
                  className="p-2 hover:bg-gray-200 cursor-pointer"
                  onClick={() => selectProduct(p)}
                >
                  <div className="flex justify-between">
                    <span>{p.productName}</span>
                    <span className="text-gray-500 text-sm">₹{p.retailPrice}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Selected Product Block */}
        {selectedProduct && (
          <div className="grid grid-cols-5 gap-4 mb-4 bg-white p-4 rounded shadow">
            <div>
              <label className="block font-medium text-gray-700 mb-1">Product</label>
              <input value={selectedProduct.productName} disabled className="w-full border px-3 py-2 rounded" />
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-1">Qty</label>
              <input type="number" value={qty} onChange={(e) => setQty(e.target.value)} className="w-full border px-3 py-2 rounded" />
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-1">Unit Price</label>
              <input type="number" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} className="w-full border px-3 py-2 rounded" />
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-1">Unit</label>
              <input value={selectedProduct.unit || "-"} disabled className="w-full border px-3 py-2 rounded" />
            </div>
            <button onClick={addItem} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded self-end">
              Add
            </button>
          </div>
        )}

        {/* Items Table */}
        <table className="w-full bg-white shadow rounded mb-4">
          <thead className="bg-[#1E3A8A] text-white">
            <tr>
              <th className="border px-3 py-2 w-12">Sr.#</th>
              <th className="border px-3 py-2">Product</th>
              <th className="border px-3 py-2">Unit</th>
              <th className="border px-3 py-2">Qty</th>
              <th className="border px-3 py-2">Unit Price</th>
              <th className="border px-3 py-2">Total</th>
              <th className="border px-3 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {items.length > 0 ? (
              items.map((i, index) => (
                <tr key={index} className={index % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                  <td className="border px-3 py-2 text-center">{index + 1}</td>
                  <td className="border px-3 py-2">{i.productName}</td>
                  <td className="border px-3 py-2">{i.unit}</td>
                  <td className="border px-3 py-2">{i.qty}</td>
                  <td className="border px-3 py-2">{i.cost}</td>
                  <td className="border px-3 py-2">{i.qty * i.cost}</td>
                  <td className="border px-3 py-2">
                    <button onClick={() => removeItem(index)} className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded">
                      X
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="border px-3 py-2 text-center" colSpan="7">No items added</td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="text-right text-xl font-bold mb-6">
          Total: {items.reduce((sum, i) => sum + i.qty * i.cost, 0)}
        </div>

        <button onClick={savePurchase} className="bg-indigo-600 hover:bg-blue-700 text-white px-6 py-2 rounded">
          Save Purchase
        </button>
      </div>
    </div>
  );
}
