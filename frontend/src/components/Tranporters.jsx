import { useState, useEffect, useMemo } from "react";
import api from "../api/axiosInstance";
import Sidebar from "./Sidebar";
import Swal from "sweetalert2";
import SearchBar from "./SearchBar";
import TableComponent from "./Pagination";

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

export default function Transporters() {
  const [transporters, setTransporters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [currentTransporter, setCurrentTransporter] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [filteredTransporters, setFilteredTransporters] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    cnic: "",
    email: "",
    address: "",
  });

  const dataToPaginate =
    filteredTransporters && filteredTransporters.length > 0
      ? filteredTransporters
      : transporters;

  const totalPages = Math.max(
    Math.ceil(dataToPaginate.length / itemsPerPage),
    1
  );

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return dataToPaginate.slice(start, end);
  }, [currentPage, dataToPaginate, itemsPerPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filteredTransporters]);

  const loadTransporters = async () => {
    try {
      setLoading(true);
      const res = await api.get("/transporters");
      setTransporters(res.data);
      setFilteredTransporters(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransporters();
  }, []);

  const openAddModal = () => {
    setModalMode("add");
    setFormData({ name: "", contact: "", address: "", cnic: "", email: "" });
    setModalOpen(true);
  };

  const openEditModal = (t) => {
    setModalMode("edit");
    setCurrentTransporter(t);
    setFormData({
      name: t.name,
      contact: t.contact,
      address: t.address || "",
      cnic: t.cnic || "",
      email: t.email || "",
    });
    setModalOpen(true);
  };

  const openViewModal = (t) => {
    setModalMode("view");
    setCurrentTransporter(t);
    setModalOpen(true);
  };

  const openDeleteModal = (t) => {
    setModalMode("delete");
    setCurrentTransporter(t);
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const { name, contact, address } = formData;
    if (!name || !contact || !address) {
      Swal.fire("Error", "Name, Contact, and Address are required.", "error");
      return;
    }

    try {
      if (modalMode === "add") {
        await api.post("/transporters", formData);
        Swal.fire("Added!", "Transporter added successfully.", "success");
      } else if (modalMode === "edit") {
        await api.put(`/transporters/${currentTransporter._id}`, formData);
        Swal.fire("Updated!", "Transporter updated successfully.", "success");
      }

      setModalOpen(false);
      loadTransporters();
    } catch (e) {
      Swal.fire("Error", e?.response?.data?.message || "Failed to save.", "error");
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/transporters/${currentTransporter._id}`);
      Swal.fire("Deleted!", "Transporter deleted successfully.", "success");
      setModalOpen(false);
      loadTransporters();
    } catch {
      Swal.fire("Error", "Delete failed.", "error");
    }
  };

  return (
    <div>
      <div className="layout flex min-h-screen">
        <Sidebar />

        <div className="content flex-1 p-6 bg-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-semibold">Transporters</h1>
            <button
              onClick={openAddModal}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              Add Transporter
            </button>
          </div>

          <SearchBar data={transporters} onSearch={setFilteredTransporters} />

          {loading ? (
            <p>Loading...</p>
          ) : (
            <>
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
                    {paginatedRows.map((t, ) => (
                      <tr key={t._id}>
                        <td className="py-3 px-6 border-b">{t.serialId}</td>
                        <td className="py-3 px-6 border-b">{t.name}</td>
                        <td className="py-3 px-6 border-b">{t.contact}</td>
                        <td className="py-3 px-6 border-b">{t.cnic || "-"}</td>
                        <td className="py-3 px-6 border-b flex gap-2">
                          <button
                            onClick={() => openViewModal(t)}
                            className="bg-gray-600 text-white px-3 py-1 rounded hover:bg-gray-700"
                          >
                            View
                          </button>
                          <button
                            onClick={() => openEditModal(t)}
                            className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => openDeleteModal(t)}
                            className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                    {paginatedRows.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center py-4">
                          No transporters found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <TableComponent
  rows={paginatedRows}
  pagination={{
    currentPage,
    totalPages,
    setCurrentPage,
  }}
/>

              {/* FIXED: PAGINATION NOW INSIDE CONTENT */}
 

            </>
          )}

          {/* Add/Edit Modal */}
          {modalOpen &&
            (modalMode === "add" || modalMode === "edit") && (
              <Modal
                title={modalMode === "add" ? "Add Transporter" : "Edit Transporter"}
                onClose={() => setModalOpen(false)}
                onSubmit={handleSubmit}
                submitText={modalMode === "add" ? "Save" : "Update"}
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-medium text-gray-700">Name*</label>
                    <input
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full border border-gray-300 px-3 py-2 rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-gray-700">Contact*</label>
                    <input
                      value={formData.contact}
                      onChange={(e) =>
                        setFormData({ ...formData, contact: e.target.value })
                      }
                      className="w-full border border-gray-300 px-3 py-2 rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-gray-700">CNIC</label>
                    <input
                      value={formData.cnic}
                      onChange={(e) =>
                        setFormData({ ...formData, cnic: e.target.value })
                      }
                      className="w-full border border-gray-300 px-3 py-2 rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-gray-700">Email</label>
                    <input
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full border border-gray-300 px-3 py-2 rounded"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block font-medium text-gray-700">
                      Address*
                    </label>
                    <input
                      value={formData.address}
                      onChange={(e) =>
                        setFormData({ ...formData, address: e.target.value })
                      }
                      className="w-full border border-gray-300 px-3 py-2 rounded"
                    />
                  </div>
                </div>
              </Modal>
            )}

          {/* View Modal */}
          {modalOpen && modalMode === "view" && (
            <Modal
              title={`Transporter #${currentTransporter.serialId}`}
              onClose={() => setModalOpen(false)}
            >
              <div className="text-left text-sm space-y-2">
                <p>
                  <strong>Name:</strong> {currentTransporter.name}
                </p>
                <p>
                  <strong>Contact:</strong> {currentTransporter.contact}
                </p>
                <p>
                  <strong>CNIC:</strong> {currentTransporter.cnic || "-"}
                </p>
                <p>
                  <strong>Email:</strong> {currentTransporter.email || "-"}
                </p>
                <p>
                  <strong>Address:</strong> {currentTransporter.address || "-"}
                </p>
                <p>
                  <strong>Status:</strong>{" "}
                  <span
                    style={{
                      color:
                        currentTransporter.status === "Y"
                          ? "green"
                          : "red",
                    }}
                  >
                    {currentTransporter.status === "Y"
                      ? "Active"
                      : "Inactive"}
                  </span>
                </p>
              </div>
            </Modal>
          )}

          {/* Delete Modal */}
          {modalOpen && modalMode === "delete" && (
            <Modal
              title="Delete Transporter"
              onClose={() => setModalOpen(false)}
              onSubmit={handleDelete}
              submitText="Delete"
            >
              <p>
                Are you sure you want to delete{" "}
                <strong>{currentTransporter.name}</strong>?
              </p>
            </Modal>
          )}
        </div>
      </div>
    </div>
  );
}
