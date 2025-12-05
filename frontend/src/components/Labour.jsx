import { useState, useEffect } from "react";
import api from "../api/axiosInstance";
import Sidebar from "./Sidebar";
import Swal from "sweetalert2";
import SearchBar from "./SearchBar";

// Generic Modal Component (same as before)
function Modal({ title, children, onClose, onSubmit, submitText }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-lg w-[600px] max-w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 font-bold text-xl"
          >
            &times;
          </button>
        </div>

        {onSubmit ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit();
            }}
          >
            {children}
            <div className="flex justify-end space-x-2 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700"
              >
                {submitText}
              </button>
            </div>
          </form>
        ) : (
          <div>{children}</div>
        )}
      </div>
    </div>
  );
}

export default function Labour() {
  const [labours, setLabours] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); 
  const [currentLabour, setCurrentLabour] = useState(null);
  const [filtereLabours, setFilteredLabours] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    cnic: "",
    email:"",
    address: "",
  });

  // Load labours
  const loadLabours = async () => {
    try {
      setLoading(true);
      const res = await api.get("/labours");
      setLabours(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLabours();
  }, []);

  // Open modals
  const openAddModal = () => {
    setModalMode("add");
    setFormData({ name: "", contact: "", cnic: "", email:"",address: "" });
    setModalOpen(true);
  };

  const openEditModal = (l) => {
    setModalMode("edit");
    setCurrentLabour(l);
    setFormData({
      name: l.name,
      contact: l.contact,
      cnic: l.cnic || "",
      email:l.email||"",
      address: l.address || "",
    });
    setModalOpen(true);
  };

  const openViewModal = (l) => {
    setModalMode("view");
    setCurrentLabour(l);
    setModalOpen(true);
  };

  const openDeleteModal = (l) => {
    setModalMode("delete");
    setCurrentLabour(l);
    setModalOpen(true);
  };

  // Add/Edit submit
  const handleSubmit = async () => {
    const { name, contact, address } = formData;
    if (!name || !contact || !address) {
      Swal.fire("Error", "Name, Contact and Address are required.", "error");
      return;
    }

    try {
      if (modalMode === "add") {
        await api.post("/labours", formData);
        Swal.fire("Added!", "Labour added successfully.", "success");
      } else if (modalMode === "edit") {
        await api.put(`/labours/${currentLabour._id}`, formData);
        Swal.fire("Updated!", "Labour updated successfully.", "success");
      }

      setModalOpen(false);
      loadLabours();
    } catch (e) {
      Swal.fire("Error", e?.response?.data?.message || "Failed to save.", "error");
    }
  };

  // Delete handler
  const handleDelete = async () => {
    try {
      await api.delete(`/labours/${currentLabour._id}`);
      Swal.fire("Deleted!", "Labour deleted successfully.", "success");
      setModalOpen(false);
      loadLabours();
    } catch {
      Swal.fire("Error", "Delete failed.", "error");
    }
  };

  return (
    <div className="layout flex min-h-screen">
      <Sidebar />
      <div className="content flex-1 p-6 bg-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-semibold">Labours</h1>
          <button
            onClick={openAddModal}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Add Labour
          </button>
        </div>
 <SearchBar data={labours} onSearch={setFilteredLabours} />
        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-300 rounded-lg shadow">
              <thead className="bg-[#1E3A8A] text-white">
                <tr>
                  <th className="py-3 px-6 border-b text-center">ID</th>
                  <th className="py-3 px-6 border-b text-left">Name</th>
                  <th className="py-3 px-6 border-b text-left">Contact</th>
                  <th className="py-3 px-6 border-b text-left">CNIC</th>
                  <th className="py-3 px-6 border-b text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtereLabours.map((l, i) => (
                  <tr key={l._id} className={i % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                    <td className="py-3 px-6 border-b">{l.serialId}</td>
                    <td className="py-3 px-6 border-b">{l.name}</td>
                    <td className="py-3 px-6 border-b">{l.contact}</td>
                    <td className="py-3 px-6 border-b">{l.cnic || "-"}</td>
                    <td className="py-3 px-6 border-b flex gap-2">
                      <button
                        onClick={() => openViewModal(l)}
                        className="bg-gray-600 text-white px-3 py-1 rounded hover:bg-gray-700"
                      >
                        View
                      </button>
                      <button
                        onClick={() => openEditModal(l)}
                        className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => openDeleteModal(l)}
                        className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Add/Edit Modal */}
        {modalOpen && (modalMode === "add" || modalMode === "edit") && (
          <Modal
            title={modalMode === "add" ? "Add Labour" : "Edit Labour"}
            onClose={() => setModalOpen(false)}
            onSubmit={handleSubmit}
            submitText={modalMode === "add" ? "Save" : "Update"}
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-medium text-gray-700">Name*</label>
                <input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border border-gray-300 px-3 py-2 rounded"
                />
              </div>
              <div>
                <label className="block font-medium text-gray-700">Contact*</label>
                <input
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  className="w-full border border-gray-300 px-3 py-2 rounded"
                />
              </div>
              <div>
                <label className="block font-medium text-gray-700">CNIC</label>
                <input
                  value={formData.cnic}
                  onChange={(e) => setFormData({ ...formData, cnic: e.target.value })}
                  className="w-full border border-gray-300 px-3 py-2 rounded"
                />
              </div>
               <div>
                <label className="block font-medium text-gray-700">Email</label>
                <input
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full border border-gray-300 px-3 py-2 rounded"
                />
              </div>
              <div className="col-span-2">
                <label className="block font-medium text-gray-700">Address*</label>
                <input
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full border border-gray-300 px-3 py-2 rounded"
                />
              </div>
            </div>
          </Modal>
        )}

        {/* View Modal */}
        {modalOpen && modalMode === "view" && (
          <Modal title={`Labour #${currentLabour.serialId}`} onClose={() => setModalOpen(false)}>
            <div className="text-left text-sm space-y-2">
              <p><strong>Name:</strong> {currentLabour.name}</p>
              <p><strong>CNIC:</strong> {currentLabour.cnic || "-"}</p>
              <p><strong>Contact:</strong> {currentLabour.contact}</p>
               <p><strong>Email:</strong> {currentLabour.email || "-"}</p>
               <p><strong>Address:</strong> {currentLabour.address || "-"}</p>
             
              <p>
                <strong>Status:</strong>{" "}
                <span style={{ color: currentLabour.status === "Y" ? "green" : "red" }}>
                  {currentLabour.status === "Y" ? "Active" : "Inactive"}
                </span>
              </p>
            </div>
          </Modal>
        )}

        {/* Delete Modal */}
        {modalOpen && modalMode === "delete" && (
          <Modal
            title={`Delete Labour`}
            onClose={() => setModalOpen(false)}
            onSubmit={handleDelete}
            submitText="Delete"
          >
            <p>
              Are you sure you want to delete <strong>{currentLabour.name}</strong>?
            </p>
          </Modal>
        )}
      </div>
    </div>
  );
}
