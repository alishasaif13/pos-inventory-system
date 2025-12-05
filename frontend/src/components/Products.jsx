import { useEffect, useState } from "react";
import api from "../api/axiosInstance";
import Sidebar from "./Sidebar";
import Swal from "sweetalert2";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [uoms, setUoms] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("add");
  const [selectedId, setSelectedId] = useState(null);

  const [form, setForm] = useState({
    productName: "",
    category: "",
    uom: "",
    costPrice: "",
    salePrice: "",
    qty: 0,
  });

  // Load products
  const loadProducts = async () => {
    const res = await api.get("/products");
    setProducts(res.data);
  };

  // Load categories
  const loadCategories = async () => {
    const res = await api.get("/categories");
    setCategories(res.data.filter((c) => c.status === "Y"));
  };

  // Load UOM
  const loadUoms = async () => {
    const res = await api.get("/uom");
    setUoms(res.data.filter((u) => u.status === "Y"));
  };

  useEffect(() => {
    loadProducts();
    loadCategories();
    loadUoms();
  }, []);

  // OPEN MODALS
  const openAddModal = () => {
    setModalType("add");
    setSelectedId(null);
    setForm({
      productName: "",
      category: "",
      uom: "",
      costPrice: "",
      salePrice: "",
      qty: 0,
    });
    setShowModal(true);
  };

  const openEditModal = (p) => {
    setModalType("edit");
    setSelectedId(p._id);
    setForm({
      productName: p.productName,
      category: p.category?._id || "",
      uom: p.uom?._id || "",
      costPrice: p.costPrice,
      salePrice: p.salePrice,
      qty: p.qty,
    });
    setShowModal(true);
  };

  const openDeleteModal = (p) => {
    setModalType("delete");
    setSelectedId(p._id);
    setForm({ productName: p.productName });
    setShowModal(true);
  };

  const openViewModal = (p) => {
    setModalType("view");
    setForm({
      productName: p.productName,
      category: p.category?.name,
      uom: p.uom?.name,
      costPrice: p.costPrice,
      salePrice: p.salePrice,
      qty: p.qty,
    });
    setShowModal(true);
  };

  // SAVE PRODUCT
  const handleSave = async () => {
    if (
      !form.productName ||
      !form.category ||
      !form.uom ||
      !form.costPrice ||
      !form.salePrice
    ) {
      Swal.fire("Error", "All fields except qty are required.", "error");
      return;
    }
    try {
      if (modalType === "add") {
        await api.post("/products", form);
        Swal.fire("Added!", "Product added successfully", "success");
      } else {
        await api.put(`/products/${selectedId}`, form);
        Swal.fire("Updated!", "Product updated successfully", "success");
      }
      setShowModal(false);
      loadProducts();
    } catch (e) {
      Swal.fire(
        "Error",
        e?.response?.data?.message || "Operation failed",
        "error"
      );
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/products/${selectedId}`);
      Swal.fire("Deleted!", "Product deleted", "success");
      setShowModal(false);
      loadProducts();
    } catch {
      Swal.fire("Error", "Failed to delete product", "error");
    }
  };

  return (
    <div className="layout flex min-h-screen">
      <Sidebar />
      <div className="content flex-1 p-6 bg-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-semibold">Products</h1>
          <button
            onClick={openAddModal}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Add Product
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-300 rounded-lg shadow">
  <thead className="bg-[#1E3A8A] text-white">
    <tr>
      <th className="py-3 px-4 border-b text-left">ID</th>
      <th className="py-3 px-4 border-b text-left">Name</th>
      <th className="py-3 px-4 border-b text-left">Category</th>
      <th className="py-3 px-4 border-b text-left">Sale</th>
      <th className="py-3 px-4 border-b text-left">Qty</th>
      <th className="py-3 px-4 border-b text-left">Actions</th>
    </tr>
  </thead>
  <tbody>
    {products.map((p, i) => (
      <tr key={p._id} className={i % 2 === 0 ? "bg-gray-50" : "bg-white"}>
        <td className="py-3 px-4 border-b">{i + 1}</td>
        <td className="py-3 px-4 border-b">{p.productName}</td>
        <td className="py-3 px-4 border-b">{p.category?.name}</td>
        <td className="py-3 px-4 border-b">{p.salePrice}</td>
        <td className="py-3 px-4 border-b">{p.qty}</td>
        <td className="py-3 px-4 border-b flex gap-2">
          <button onClick={() => openViewModal(p)} className="bg-gray-600 text-white px-3 py-1 rounded">View</button>
          <button onClick={() => openEditModal(p)} className="bg-blue-600 text-white px-3 py-1 rounded">Edit</button>
          <button onClick={() => openDeleteModal(p)} className="bg-red-600 text-white px-3 py-1 rounded">Delete</button>
        </td>
      </tr>
    ))}
  </tbody>
</table>

        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
            <div className="bg-white p-6 rounded-lg w-[600px] shadow-xl">
              {/* DELETE MODAL */}
              {modalType === "delete" && (
                <>
                  <h2 className="text-xl font-bold mb-4">Delete Product</h2>
                  <p>
                    Are you sure you want to delete{" "}
                    <strong>{form.productName}</strong>?
                  </p>
                  <div className="flex justify-end gap-3 mt-4">
                    <button
                      className="px-4 py-2 bg-gray-500 text-white rounded"
                      onClick={() => setShowModal(false)}
                    >
                      Cancel
                    </button>
                    <button
                      className="px-4 py-2 bg-red-600 text-white rounded"
                      onClick={handleDelete}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}

              {/* VIEW MODAL */}
              {modalType === "view" && (
                <>
                  <h2 className="text-2xl font-bold mb-4">Product Details</h2>

                  <div className="mb-2">
                    <strong>Name:</strong> {form.productName}
                  </div>
                  <div className="mb-2">
                    <strong>Category:</strong> {form.category}
                  </div>
                  <div className="mb-2">
                    <strong>UOM:</strong> {form.uom}
                  </div>
                  <div className="mb-2">
                    <strong>Cost Price:</strong> {form.costPrice}
                  </div>
                  <div className="mb-2">
                    <strong>Sale Price:</strong> {form.salePrice}
                  </div>
                  <div className="mb-2">
                    <strong>Quantity:</strong> {form.qty}
                  </div>

                  <div className="flex justify-end mt-4">
                    <button
                      className="px-4 py-2 bg-gray-600 text-white rounded"
                      onClick={() => setShowModal(false)}
                    >
                      Close
                    </button>
                  </div>
                </>
              )}

              {/* ADD + EDIT MODAL */}
              {(modalType === "add" || modalType === "edit") && (
                <>
                  <h2 className="text-xl font-bold mb-4">
                    {modalType === "add" ? "Add Product" : "Edit Product"}
                  </h2>

                  <label className="block mb-1 font-medium">Product Name</label>
                  <input
                    className="w-full border px-3 py-2 mb-3 rounded"
                    value={form.productName}
                    onChange={(e) =>
                      setForm({ ...form, productName: e.target.value })
                    }
                  />

                  <label className="block mb-1 font-medium">Category</label>
                  <select
                    className="w-full p-2 border rounded mb-3"
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>

                  <label className="block mb-1 font-medium">UOM</label>
                  <select
                    className="w-full border px-3 py-2 mb-3 rounded"
                    value={form.uom}
                    onChange={(e) => setForm({ ...form, uom: e.target.value })}
                  >
                    <option value="">Select UOM</option>
                    {uoms.map((u) => (
                      <option key={u._id} value={u._id}>
                        {u.name}
                      </option>
                    ))}
                  </select>

                  <label className="block mb-1 font-medium">Cost Price</label>
                  <input
                    className="w-full border px-3 py-2 mb-3 rounded"
                    value={form.costPrice}
                    onChange={(e) =>
                      setForm({ ...form, costPrice: e.target.value })
                    }
                  />

                  <label className="block mb-1 font-medium">Sale Price</label>
                  <input
                    className="w-full border px-3 py-2 mb-3 rounded"
                    value={form.salePrice}
                    onChange={(e) =>
                      setForm({ ...form, salePrice: e.target.value })
                    }
                  />

                  <label className="block mb-1 font-medium">Quantity</label>
                  <input
                    className="w-full border px-3 py-2 mb-3 rounded"
                    value={form.qty}
                    onChange={(e) => setForm({ ...form, qty: e.target.value })}
                    disabled={modalType === "edit"}
                  />

                  <div className="flex justify-end gap-3">
                    <button
                      className="px-4 py-2 bg-gray-500 text-white rounded"
                      onClick={() => setShowModal(false)}
                    >
                      Cancel
                    </button>
                    <button
                      className="px-4 py-2 bg-green-600 text-white rounded"
                      onClick={handleSave}
                    >
                      Save
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
