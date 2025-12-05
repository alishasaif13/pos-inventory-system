import { useEffect, useState } from "react";
import axios from "../api/axiosInstance";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function PurchaseReturnList() {
  const [returns, setReturns] = useState([]);

  useEffect(() => {
    fetchReturns();
  }, []);

  const fetchReturns = async () => {
    try {
      const res = await axios.get("/purchase-return/list");
      setReturns(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />
        <div className="p-6">
          <h1 className="text-3xl font-bold mb-6">Purchase Return List</h1>

          <div className="bg-white p-4 rounded shadow">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b">
                  <th className="p-2">Sr#</th>
                  <th className="p-2">Return Invoice No</th>
                  <th className="p-2">Purchase Invoice No</th>
                  <th className="p-2">Amount</th>
                  <th className="p-2">Date</th>
                </tr>
              </thead>

              <tbody>
                {returns.map((r) => (
                  <tr key={r.invoice_no} className="border-b">
                    <td className="p-2">{r.sr}</td>
                    <td className="p-2">{r.invoice_no}</td>
                    <td className="p-2">{r.purchase_invoice_no}</td>
                    <td className="p-2">{r.amount}</td>
                    <td className="p-2">{new Date(r.date).toLocaleString()}</td>
                  </tr>
                ))}

                {returns.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center p-2">
                      No returns found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
