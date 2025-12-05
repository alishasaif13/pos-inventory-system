import { useEffect, useState } from "react";
import api from "../api/axiosInstance";
import Sidebar from "./Sidebar";
import Swal from "sweetalert2";

export default function UOM() {
  const [uoms, setUOMs] = useState([]);
  const [loading, setLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("add");
  const [form, setForm] = useState({ name: "" });
  const [selectedId, setSelectedId] = useState(null);
  const [selectedUOM, setSelectedUOM] = useState(null);

  const loadUOMs = async () => {
    try {
      setLoading(true);
      const res = await api.get("/uom");
      setUOMs(res.data.filter(u => u.status === "Y"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUOMs();
  }, []);

  const openAddModal = () => { setModalType("add"); setSelectedId(null); setForm({ name: "" }); setShowModal(true); };
  const openEditModal = (u) => { setModalType("edit"); setSelectedId(u._id); setForm({ name: u.name }); setShowModal(true); };
  const openDeleteModal = (u) => { setModalType("delete"); setSelectedUOM(u); setShowModal(true); };

  const handleSave = async () => {
    if (!form.name.trim()) { Swal.fire("Error", "Name is required.", "error"); return; }
    try {
      if (modalType === "add") { await api.post("/uom", form); Swal.fire("Added!", "UOM added.", "success"); }
      else if (modalType === "edit") { await api.put(`/uom/${selectedId}`, form); Swal.fire("Updated!", "UOM updated.", "success"); }
      setShowModal(false); loadUOMs();
    } catch (e) { Swal.fire("Error!", e?.response?.data?.message || "Operation failed", "error"); }
  };

  const handleDelete = async () => {
    try { await api.delete(`/uom/${selectedUOM._id}`); Swal.fire("Deleted!", "UOM deleted.", "success"); setShowModal(false); loadUOMs(); }
    catch { Swal.fire("Error!", "Failed to delete UOM.", "error"); }
  };

  return (
    <div className="layout flex min-h-screen">
      <Sidebar />
      <div className="content flex-1 p-6 bg-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-semibold">UOM</h1>
          <button onClick={openAddModal} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Add UOM</button>
        </div>

        {loading ? <p>Loading...</p> : (
          <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-300 rounded-lg shadow table-fixed">
  <thead className="bg-[#1E3A8A] text-white">
    <tr>
      <th className="w-1/12 py-3 px-6 border-b text-left">ID</th>
      <th className="w-7/12 py-3 px-6 border-b text-left">Name</th>
      <th className="w-4/12 py-3 px-6 border-b text-left">Actions</th>
    </tr>
  </thead>
  <tbody>
    {uoms.map((u, i) => (
      <tr key={u._id} className={i % 2 === 0 ? "bg-gray-50" : "bg-white"}>
        <td className="py-3 px-6 border-b">{u.serialId}</td>
        <td className="py-3 px-6 border-b">{u.name}</td>
        <td className="py-3 px-6 border-b">
          <div className="flex gap-2">
            <button onClick={() => openEditModal(u)} className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">Edit</button>
            <button onClick={() => openDeleteModal(u)} className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700">Delete</button>
          </div>
        </td>
      </tr>
    ))}
  </tbody>
</table>

          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg w-96 shadow-xl">
            {modalType === "delete" ? (
              <>
                <h2 className="text-xl font-bold mb-4">Delete UOM</h2>
                <p>Are you sure you want to delete <strong>{selectedUOM.name}</strong>?</p>
                <div className="flex justify-end gap-3 mt-4">
                  <button className="px-4 py-2 bg-gray-500 text-white rounded" onClick={() => setShowModal(false)}>Cancel</button>
                  <button className="px-4 py-2 bg-red-600 text-white rounded" onClick={handleDelete}>Delete</button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold mb-4">{modalType === "add" ? "Add UOM" : "Edit UOM"}</h2>
                <input className="w-full border px-3 py-2 rounded mb-3" placeholder="UOM Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <div className="flex justify-end gap-3">
                  <button className="px-4 py-2 bg-gray-500 text-white rounded" onClick={() => setShowModal(false)}>Cancel</button>
                  <button className="px-4 py-2 bg-green-600 text-white rounded" onClick={handleSave}>Save</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
