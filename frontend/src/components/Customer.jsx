import { useState, useEffect, useMemo } from "react";
import api from "../api/axiosInstance";
import Sidebar from "./Sidebar";
import Swal from "sweetalert2";
import SearchBar from "./SearchBar";
import TableComponent from "./Pagination";

// Generic Modal Component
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

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // add/edit/view/delete
  const [currentCustomer, setCurrentCustomer] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    cnic: "",
    contact: "",
    email: "",
    address: "",
  });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);

  const currentRows = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return filteredCustomers.slice(start, end);
  }, [currentPage, filteredCustomers]);

  // Load customers
  const loadCustomers = async () => {
    try {
      setLoading(true);
      const res = await api.get("/customers");
      setCustomers(res.data);
      setFilteredCustomers(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  // Modals
  const openAddModal = () => {
    setModalMode("add");
    setFormData({ name: "", cnic: "", contact: "", email: "", address: "" });
    setModalOpen(true);
  };

  const openEditModal = (c) => {
    setModalMode("edit");
    setCurrentCustomer(c);
    setFormData({
      name: c.name,
      cnic: c.cnic || "",
      contact: c.contact,
      email: c.email || "",
      address: c.address || "",
    });
    setModalOpen(true);
  };

  const openViewModal = (c) => {
    setModalMode("view");
    setCurrentCustomer(c);
    setModalOpen(true);
  };

  const openDeleteModal = (c) => {
    setModalMode("delete");
    setCurrentCustomer(c);
    setModalOpen(true);
  };

  // Submit handler
  const handleSubmit = async () => {
    const { name, contact, address } = formData;
    if (!name || !contact || !address) {
      Swal.fire("Error", "Name, Contact and Address are required.", "error");
      return;
    }

    try {
      if (modalMode === "add") {
        await api.post("/customers", formData);
        Swal.fire("Added!", "Customer added successfully.", "success");
      } else if (modalMode === "edit") {
        await api.put(`/customers/${currentCustomer._id}`, formData);
        Swal.fire("Updated!", "Customer updated successfully.", "success");
      }
      setModalOpen(false);
      loadCustomers();
    } catch (e) {
      Swal.fire("Error", e.response?.data?.message ?? "Failed to save.", "error");
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/customers/${currentCustomer._id}`);
      Swal.fire("Deleted!", "Customer deleted successfully.", "success");
      setModalOpen(false);
      loadCustomers();
    } catch {
      Swal.fire("Error", "Delete failed.", "error");
    }
  };

  return (
    <div className="layout flex min-h-screen">
      <Sidebar />
      <div className="content flex-1 p-6 bg-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-semibold">Customers</h1>
          <button
            onClick={openAddModal}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Add Customer
          </button>
        </div>

        <SearchBar
          data={customers}
          onSearch={(data) => {
            setFilteredCustomers(data);
            setCurrentPage(1);
          }}
        />

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-300 rounded-lg shadow">
              <thead className="bg-[#1E3A8A] text-white">
                <tr>
                  <th className="py-3 px-6 border-b text-center w-16">ID</th>
                  <th className="py-3 px-6 border-b text-left">Name</th>
                  <th className="py-3 px-6 border-b text-left">CNIC</th>
                  <th className="py-3 px-6 border-b text-left">Contact</th>
                  <th className="py-3 px-6 border-b text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentRows.map((c, i) => (
                  <tr
                    key={c._id}
                    className={`${i % 2 === 0 ? "bg-gray-50" : "bg-white"} hover:bg-gray-100 transition`}
                  >
                    <td className="py-3 px-6 border-b text-center">{i + 1}</td>
                    <td className="py-3 px-6 border-b">{c.name}</td>
                    <td className="py-3 px-6 border-b">{c.cnic || "-"}</td>
                    <td className="py-3 px-6 border-b">{c.contact}</td>
                    <td className="py-3 px-6 border-b flex gap-2">
                      <button
                        onClick={() => openViewModal(c)}
                        className="bg-gray-600 text-white px-3 py-1 rounded hover:bg-gray-700"
                      >
                        View
                      </button>
                      <button
                        onClick={() => openEditModal(c)}
                        className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => openDeleteModal(c)}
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
        {modalOpen && ["add", "edit"].includes(modalMode) && (
          <Modal
            title={modalMode === "add" ? "Add Customer" : "Edit Customer"}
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
          <Modal title={`Customer #${currentCustomer.serialId}`} onClose={() => setModalOpen(false)}>
            <div className="text-left text-sm space-y-2">
              <p><strong>Name:</strong> {currentCustomer.name}</p>
              <p><strong>CNIC:</strong> {currentCustomer.cnic || "-"}</p>
              <p><strong>Contact:</strong> {currentCustomer.contact}</p>
              <p><strong>Email:</strong> {currentCustomer.email || "-"}</p>
              <p><strong>Address:</strong> {currentCustomer.address || "-"}</p>
              <p>
                <strong>Status:</strong>{" "}
                <span style={{ color: currentCustomer.status === "Y" ? "green" : "red" }}>
                  {currentCustomer.status === "Y" ? "Active" : "Inactive"}
                </span>
              </p>
            </div>
          </Modal>
        )}

        {/* Delete Modal */}
        {modalOpen && modalMode === "delete" && (
          <Modal
            title={`Delete Customer`}
            onClose={() => setModalOpen(false)}
            onSubmit={handleDelete}
            submitText="Delete"
          >
            <p>
              Are you sure you want to delete <strong>{currentCustomer.name}</strong>?
            </p>
          </Modal>
        )}

        {/* Pagination */}
        <TableComponent
          rows={currentRows}
          pagination={{ currentPage, totalPages, setCurrentPage }}
        />
      </div>
    </div>
  );
}
