// components/PurchaseList.jsx
import { useState, useEffect } from "react";
import axios from "../api/axiosInstance";
import Sidebar from "./Sidebar";

export default function PurchaseList() {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [invoiceData, setInvoiceData] = useState(null);

  useEffect(() => {
    loadPurchases();
  }, []);

  const loadPurchases = async () => {
    try {
      const res = await axios.get("/purchase");
      setPurchases(res.data);
    } catch (err) {
      console.error(err);
      alert("Purchases load nahi ho sake");
    } finally {
      setLoading(false);
    }
  };

  const viewInvoice = async (invoice_no) => {
    try {
      const res = await axios.get(`/purchase/invoice/${invoice_no}`);
      setInvoiceData(res.data);
      setShowModal(true);
    } catch (err) {
      console.error(err);
      alert("Invoice fetch nahi ho saka");
    }
  };

  const printInvoice = () => {
    const content = document.getElementById("invoice-card").innerHTML;
    const printWindow = window.open("", "_blank", "width=900,height=700");
    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice ${invoiceData.invoice_no}</title>
          <style>
            body { font-family: 'Arial', sans-serif; padding: 40px; }
            .invoice-card { width: 100%; max-width: 800px; margin: auto; }
            h2 { font-size: 28px; margin-bottom: 20px; }
            .flex { display: flex; justify-content: space-between; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #000; padding: 12px; }
            th { background-color: #1E3A8A; color: #fff; }
            .total { text-align: right; font-size: 20px; margin-top: 10px; font-weight: bold; }
            .footer { font-size: 12px; margin-top: 40px; color: #555; }
          </style>
        </head>
        <body>
          <div class="invoice-card">
            ${content}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 p-6 bg-gray-100">
        <h2 className="text-2xl font-bold mb-4">Purchase List</h2>

        {loading ? (
          <p>Loading...</p>
        ) : purchases.length === 0 ? (
          <p>Koi purchases nahi mili.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-300 rounded-lg shadow">
              <thead className="bg-[#1E3A8A] text-white">
                <tr>
                  <th className="py-3 px-6 border-b">Sr#</th>
                  <th className="py-3 px-6 border-b">Date</th>
                  <th className="py-3 px-6 border-b">Invoice No</th>
                  <th className="py-3 px-6 border-b">Supplier</th>
                  <th className="py-3 px-6 border-b">Total Amount</th>
                  <th className="py-3 px-6 border-b">Action</th>
                </tr>
              </thead>
              <tbody>
                {purchases.map((p, idx) => (
                  <tr key={p._id} className="text-center border-b">
                    <td className="py-2 px-4">{idx + 1}</td>
                    <td className="py-2 px-4">{new Date(p.order_date).toLocaleDateString()}</td>
                    <td className="py-2 px-4">{p.invoice_no}</td>
                    <td className="py-2 px-4">{p.supplier_id?.name || "N/A"}</td>
                    <td className="py-2 px-4">{p.total_amount.toFixed(2)}</td>
                    <td className="py-2 px-4">
                      <button
                        onClick={() => viewInvoice(p.invoice_no)}
                        className="bg-[#1E3A8A] text-white px-3 py-1 rounded hover:bg-[#163270]"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Professional Invoice Modal */}
        {showModal && invoiceData && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
  <div className="bg-white rounded-lg w-full max-w-2xl p-8 overflow-y-auto max-h-[90vh] shadow-2xl border border-gray-200">

              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-[#1E3A8A]">Invoice</h2>
                <div className="space-x-2 flex">
                  <button
                    onClick={printInvoice}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                  >
                    Print
                  </button>
                  <button
                    onClick={() => setShowModal(false)}
                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div id="invoice-card">
                {/* Logo and invoice info */}
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <p className="font-bold">YOUR INFORMATION</p>
                    <p>{invoiceData.supplier?.name}</p>
                    <p>{invoiceData.supplier?.address || "Address not available"}</p>
                    <p>{invoiceData.supplier?.email || ""}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">CLIENT INFORMATION</p>
                    <p>Client Name</p>
                    <p>Client Address</p>
                   
                  </div>
                </div>

                <div className="flex justify-between mb-4">
                  <div>
                    <p><strong>Invoice No:</strong> {invoiceData.invoice_no}</p>
                    <p><strong>Issued On:</strong> {new Date(invoiceData.order_date).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p><strong>Due Date:</strong> {new Date(invoiceData.due_date || invoiceData.order_date).toLocaleDateString()}</p>
                  </div>
                </div>

                <table className="w-full border border-gray-300 border-collapse mb-6">
                  <thead className="bg-[#1E3A8A] text-white">
                    <tr>
                      <th className="border px-4 py-2 text-left">Item Description</th>
                      <th className="border px-4 py-2 text-center">Quantity</th>
                      <th className="border px-4 py-2 text-right">Unit Price</th>
                      <th className="border px-4 py-2 text-right">Total Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoiceData.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="border px-4 py-2">{item.product}</td>
                        <td className="border px-4 py-2 text-center">{item.qty}</td>
                        <td className="border px-4 py-2 text-right">{item.cost.toFixed(2)}</td>
                        <td className="border px-4 py-2 text-right">{item.subtotal.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="text-right font-bold text-xl mb-8">
                  Total Amount Due: {invoiceData.total_amount.toFixed(2)}
                </div>

                <div className="flex justify-between items-center mb-6">
                  <div>
                    <p>Thank you for choosing our services!</p>
                  </div>
                  <div className="text-center">
                    <p className="font-bold">Authorized Signature</p>
                    <div className="border-t w-32 mt-4"></div>
                  </div>
                </div>

                <div className="text-sm text-gray-500">
                  Please make the payment within 30 days of receiving this invoice. Contact support@example.com for questions.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
