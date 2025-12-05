import { useEffect, useState } from "react";
import api from "../api/axiosInstance";
import Sidebar from "./Sidebar";
import Swal from "sweetalert2";
import SearchBar from "./SearchBar";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("add"); // add | edit | delete
  const [form, setForm] = useState({ name: "" });
  const [selectedId, setSelectedId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const res = await api.get("/categories");
      setCategories(res.data.filter(c => c.status === "Y"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  // OPEN ADD MODAL
  const openAddModal = () => {
    setModalType("add");
    setSelectedId(null);
    setForm({ name: "" });
    setShowModal(true);
  };

  // OPEN EDIT MODAL
  const openEditModal = (cat) => {
    setModalType("edit");
    setSelectedId(cat._id);
    setForm({ name: cat.name });
    setShowModal(true);
  };

  // OPEN DELETE MODAL
  const openDeleteModal = (cat) => {
    setModalType("delete");
    setSelectedCategory(cat);
    setShowModal(true);
  };

  // SAVE CATEGORY
  const handleSave = async () => {
    if (!form.name.trim()) {
      Swal.fire("Error", "Name is required.", "error");
      return;
    }

    try {
      if (modalType === "add") {
        await api.post("/categories", form);
        Swal.fire("Added!", "Category added successfully.", "success");
      } else if (modalType === "edit") {
        await api.put(`/categories/${selectedId}`, form);
        Swal.fire("Updated!", "Category updated successfully.", "success");
      }
      setShowModal(false);
      loadCategories();
    } catch (e) {
      Swal.fire("Error!", e?.response?.data?.message || "Operation failed", "error");
    }
  };

  // DELETE CATEGORY
  const handleDelete = async () => {
    try {
      await api.delete(`/categories/${selectedCategory._id}`);
      Swal.fire("Deleted!", "Category deleted successfully.", "success");
      setShowModal(false);
      loadCategories();
    } catch {
      Swal.fire("Error!", "Failed to delete category.", "error");
    }
  };

  return (
    <div className="layout flex min-h-screen">
      <Sidebar />

      <div className="content flex-1 p-6 bg-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-semibold">Categories</h1>
          <button
            onClick={openAddModal}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Add Category
          </button>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="overflow-x-auto">
         <table className="min-w-full bg-white border border-gray-300 rounded-lg shadow">
  <thead className="bg-[#1E3A8A] text-white">
    <tr>
      <th className="py-3 px-6 border-b text-left">ID</th>
      <th className="py-3 px-6 border-b text-left">Name</th>
      <th className="py-3 px-6 border-b text-left">Actions</th>
    </tr>
  </thead>
  <tbody>
    {categories.map((cat, i) => (
      <tr key={cat._id} className={i % 2 === 0 ? "bg-gray-50" : "bg-white"}>
        <td className="py-3 px-6 border-b">{cat.serialId}</td>
        <td className="py-3 px-6 border-b">{cat.name}</td>
        <td className="py-3 px-6 border-b flex gap-2">
          <button
            onClick={() => openEditModal(cat)}
            className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
          >
            Edit
          </button>
          <button
            onClick={() => openDeleteModal(cat)}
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
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg w-96 shadow-xl">
            {modalType === "delete" ? (
              <>
                <h2 className="text-xl font-bold mb-4">Delete Category</h2>
                <p>Are you sure you want to delete <strong>{selectedCategory.name}</strong>?</p>
                <div className="flex justify-end gap-3 mt-4">
                  <button className="px-4 py-2 bg-gray-500 text-white rounded" onClick={() => setShowModal(false)}>Cancel</button>
                  <button className="px-4 py-2 bg-red-600 text-white rounded" onClick={handleDelete}>Delete</button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold mb-4">{modalType === "add" ? "Add Category" : "Edit Category"}</h2>
                <input
                  className="w-full border px-3 py-2 rounded mb-3"
                  placeholder="Category Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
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
