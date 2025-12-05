import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import axios from "../api/axiosInstance";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function PurchaseReturn() {
  const [invoice, setInvoice] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [returnQty, setReturnQty] = useState(0);

  const [searchResults, setSearchResults] = useState([]);

  // Fetch invoice suggestions while typing
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!invoice) {
        setSearchResults([]);
        return;
      }
      try {
        const res = await axios.get(`/purchase-return/search?q=${invoice}`);
        setSearchResults(res.data.map((i) => i.invoice_no));
      } catch (err) {
        console.error(err);
      }
    };
    fetchSuggestions();
  }, [invoice]);

  // Fetch invoice details
  const fetchInvoice = async (invNo) => {
    try {
      setLoading(true);
      const res = await axios.get(`/purchase/invoice/${invNo}`);
   const mappedItems = res.data.items.map((it, index) => ({
  _id: index,                  // UI row id
  product_id: it.product_id,   // real id
  product_name: it.product,    // because invoice items uses "product"
  qty: it.qty,
  price: it.cost,              // your invoice uses cost as price
  subtotal: it.subtotal,
  return_qty: 0
}));


      setItems(mappedItems);
      setSupplierId(res.data.supplier?._id || "");
      setInvoice(res.data.invoice_no);
      setSearchResults([]);
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Invoice not found", "error");
      setItems([]);
      setSupplierId("");
    } finally {
      setLoading(false);
    }
  };

  const openQtyModal = (item) => {
    setCurrentItem(item);
    setReturnQty(item.return_qty || 0);
    setModalOpen(true);
  };

  const saveQty = () => {
    if (returnQty > currentItem.qty) {
      Swal.fire("Error", "Return qty cannot exceed purchase qty", "warning");
      return;
    }
    setItems(
      items.map((i) =>
        i._id === currentItem._id ? { ...i, return_qty: returnQty } : i
      )
    );
    setModalOpen(false);
  };

  const deleteRow = (id) => setItems(items.filter((i) => i._id !== id));

  const total = items.reduce(
    (acc, i) => acc + (i.return_qty || 0) * (i.price || 0),
    0
  );

  const saveReturn = async () => {
    const user = JSON.parse(localStorage.getItem("user"));
if (!user) {
  Swal.fire("Error", "User not logged in", "error");
  return;
}

    if (!invoice) {
      Swal.fire("Error", "Select an invoice", "error");
      return;
    }
    if (items.filter((i) => i.return_qty > 0).length === 0) {
      Swal.fire("Error", "No return quantity entered", "error");
      return;
    }
    try {
  await axios.post("/purchase-return", {
  purchase_invoice_no: invoice,
  supplier_id: supplierId,
  total_amount: total,
  items: items
    .filter((i) => i.return_qty > 0)
    .map((i) => ({
      product_id: i.product_id || i._id || null,
      product_name: i.product_name,
      return_qty: i.return_qty,
      price: i.price,
      subtotal: i.return_qty * i.price,
    })),
});


      Swal.fire("Success", "Purchase return saved successfully", "success");
      setItems([]);
      setInvoice("");
      setSupplierId("");
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to save purchase return", "error");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />
        <div className="p-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            Purchase Return
          </h1>

          <div className="mb-4 relative">
            <input
              className="border p-2 rounded w-64"
              placeholder="Search Invoice No"
              value={invoice}
              onChange={(e) => setInvoice(e.target.value)}
            />
            <button
              onClick={() => fetchInvoice(invoice)}
              className="bg-blue-600 text-white px-4 py-2 rounded ml-2"
            >
              Search
            </button>
            {searchResults.length > 0 && (
              <ul className="absolute bg-white border w-64 mt-1 max-h-40 overflow-auto shadow rounded z-10">
                {searchResults.map((inv, idx) => (
                  <li
                    key={idx}
                    className="p-2 hover:bg-gray-200 cursor-pointer"
                    onClick={() => fetchInvoice(inv)}
                  >
                    {inv}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white p-4 rounded shadow">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b">
                  <th className="p-2">Product</th>
                  <th className="p-2">Purchase Qty</th>
                  <th className="p-2">Return Qty</th>
                  <th className="p-2">Price</th>
                  <th className="p-2">Subtotal</th>
                  <th className="p-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i._id} className="border-b">
                    <td className="p-2">{i.product_name}</td>
                    <td className="p-2">{i.qty}</td>
                    <td
                      className="p-2 text-blue-600 cursor-pointer"
                      onClick={() => openQtyModal(i)}
                    >
                      {i.return_qty || 0}
                    </td>
                    <td className="p-2">{i.price}</td>
                    <td className="p-2">
                      {(i.return_qty || 0) * (i.price || 0)}
                    </td>
                    <td className="p-2">
                      <button
                        className="bg-red-500 text-white px-3 py-1 rounded"
                        onClick={() => deleteRow(i._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center p-2">
                      No items found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="mt-4 text-right text-xl font-semibold">
              Total: {total}
            </div>

            <button
              onClick={saveReturn}
              className="mt-4 bg-green-600 text-white px-6 py-2 rounded"
            >
              Save Return
            </button>
          </div>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center">
          <div className="bg-white p-6 rounded shadow w-80">
            <h2 className="text-xl font-semibold mb-3">Edit Return Qty</h2>
            <input
              type="number"
              value={returnQty}
              onChange={(e) => setReturnQty(Number(e.target.value))}
              className="border p-2 rounded w-full mb-4"
            />
            <button
              onClick={saveQty}
              className="bg-blue-600 text-white px-4 py-2 rounded w-full"
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
