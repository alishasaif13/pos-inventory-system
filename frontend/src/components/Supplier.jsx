import { useState, useEffect, useMemo } from "react";
import api from "../api/axiosInstance";
import Sidebar from "./Sidebar";
import Swal from "sweetalert2";
import SearchBar from "./SearchBar";
import TableComponent from "./Pagination"; // Pagination component

function Modal({ title, children, onClose, onSubmit, submitText, isView }) {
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

        {!isView && onSubmit ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit();
            }}
            className="space-y-4"
          >
            {children}
            <div className="flex justify-end space-x-2 mt-4">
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
          <div className="space-y-2">{children}</div>
        )}
      </div>
    </div>
  );
}

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(false);

  const [filteredSuppliers, setFilteredSuppliers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const totalPages = Math.ceil(filteredSuppliers.length / itemsPerPage);

  const currentRows = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return filteredSuppliers.slice(start, end);
  }, [currentPage, filteredSuppliers]);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // add/edit/view/delete
  const [currentSupplier, setCurrentSupplier] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    cnic: "",
    email: "",
    address: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.get("/suppliers");
      setSuppliers(res.data);
      setFilteredSuppliers(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setModalMode("add");
    setFormData({ name: "", contact: "", cnic: "", email: "", address: "" });
    setModalOpen(true);
  };

  const openEditModal = (s) => {
    setModalMode("edit");
    setCurrentSupplier(s);
    setFormData({
      name: s.name,
      contact: s.contact,
      cnic: s.cnic || "",
      email: s.email || "",
      address: s.address || "",
    });
    setModalOpen(true);
  };

  const openViewModal = (s) => {
    setModalMode("view");
    setCurrentSupplier(s);
    setModalOpen(true);
  };

  const openDeleteModal = (s) => {
    setModalMode("delete");
    setCurrentSupplier(s);
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const { name, contact, address } = formData;
    if (!name || !contact || !address) {
      Swal.fire("Error", "Name, Contact and Address are required.", "error");
      return;
    }
    try {
      if (modalMode === "add") {
        await api.post("/suppliers", formData);
        Swal.fire("Added!", "Supplier added successfully.", "success");
      } else if (modalMode === "edit" && currentSupplier) {
        await api.put(`/suppliers/${currentSupplier._id}`, formData);
        Swal.fire("Updated!", "Supplier updated successfully.", "success");
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      Swal.fire("Error", err.response?.data?.message || "Something went wrong", "error");
    }
  };

  const handleDelete = async () => {
    if (!currentSupplier) return;
    try {
      await api.delete(`/suppliers/${currentSupplier._id}`);
      setModalOpen(false);
      loadData();
      Swal.fire("Deleted!", "Supplier removed successfully.", "success");
    } catch (err) {
      Swal.fire("Error", err.response?.data?.message || "Something went wrong", "error");
    }
  };

  return (
    <div className="layout flex min-h-screen">
      <Sidebar />
      <div className="content flex-1 p-6 bg-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-semibold">Suppliers</h1>
          <button
            onClick={openAddModal}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Add Supplier
          </button>
        </div>

        <SearchBar data={suppliers} onSearch={(res) => { setFilteredSuppliers(res); setCurrentPage(1); }} />

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-300 rounded-lg shadow">
              <thead className="bg-[#1E3A8A] text-white">
                <tr>
                  <th className="py-3 px-6 border-b w-10 text-center">ID</th>
                  <th className="py-3 px-6 border-b w-40 text-left">Name</th>
                  <th className="py-3 px-6 border-b w-40 text-left">CNIC</th>
                  <th className="py-3 px-6 border-b w-40 text-left">Contact</th>
                  <th className="py-3 px-6 border-b w-40 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentRows.map((s, i) => (
                  <tr key={s._id} className={i % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                    <td className="py-3 px-6 border-b text-center">{i + 1}</td>
                    <td className="py-3 px-6 border-b">{s.name}</td>
                    <td className="py-3 px-6 border-b">{s.cnic || "-"}</td>
                    <td className="py-3 px-6 border-b">{s.contact}</td>
                    <td className="py-3 px-6 border-b flex gap-2">
                      <button onClick={() => openViewModal(s)} className="bg-gray-600 text-white px-2 py-1 rounded hover:bg-gray-700">
                        View
                      </button>
                      <button onClick={() => openEditModal(s)} className="bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700">
                        Edit
                      </button>
                      <button onClick={() => openDeleteModal(s)} className="bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <TableComponent
              rows={currentRows}
              pagination={{ currentPage, totalPages, setCurrentPage }}
            />
          </div>
        )}

        {modalOpen && currentSupplier && modalMode === "view" && (
          <Modal title="Supplier Details" onClose={() => setModalOpen(false)} isView>
            <p><strong>Name:</strong> {currentSupplier.name}</p>
            <p><strong>CNIC:</strong> {currentSupplier.cnic || "-"}</p>
            <p><strong>Contact:</strong> {currentSupplier.contact}</p>
            <p><strong>Email:</strong> {currentSupplier.email || "-"}</p>
            <p><strong>Address:</strong> {currentSupplier.address}</p>
          </Modal>
        )}

        {modalOpen && currentSupplier && modalMode === "delete" && (
          <Modal
            title={`Delete ${currentSupplier.name}?`}
            onClose={() => setModalOpen(false)}
            onSubmit={handleDelete}
            submitText="Delete"
          >
            <p>
              Are you sure you want to delete this supplier? This action cannot be undone.
            </p>
          </Modal>
        )}

        {modalOpen && (modalMode === "add" || modalMode === "edit") && (
          <Modal
            title={modalMode === "add" ? "Add Supplier" : "Edit Supplier"}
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
      </div>
    </div>
  );
}
