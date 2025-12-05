import { useEffect, useState } from "react";
import api from "../api/axiosInstance";
import Sidebar from "./Sidebar";
import Swal from "sweetalert2";
import SearchBar from "./SearchBar";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);

  // MODAL STATES
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("add"); // add | edit | delete
  const [form, setForm] = useState({
    name: "",
    email: "",
    contact: "",
    password: "",
    role: ""
  });
  const [selectedId, setSelectedId] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null); // for delete modal

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get("/users");
      setUsers(res.data.filter((u) => u.role._id !== "1"));
    } finally {
      setLoading(false);
    }
  };

  const loadRoles = async () => {
    try {
      const res = await api.get("/roles");
      setRoles(res.data);
    } catch {
      console.error("Failed to load roles");
    }
  };

  useEffect(() => {
    loadUsers();
    loadRoles();
  }, []);

  // OPEN ADD MODAL
  const openAddModal = () => {
    setModalType("add");
    setSelectedId(null);
    setForm({
      name: "",
      email: "",
      contact: "",
      password: "",
      role: roles[0]?._id || ""
    });
    setShowModal(true);
  };

  // OPEN EDIT MODAL
  const openEditModal = (user) => {
    setModalType("edit");
    setSelectedId(user._id);
    setForm({
      name: user.name,
      email: user.email,
      contact: user.contact,
      password: "",
      role: user.role._id
    });
    setShowModal(true);
  };

  // OPEN DELETE MODAL
  const openDeleteModal = (user) => {
    setModalType("delete");
    setSelectedUser(user);
    setShowModal(true);
  };

  // SAVE USER (ADD / EDIT)
  const handleSave = async () => {
    if (!form.name || !form.email || !form.contact || !form.role) {
      Swal.fire("Error", "All fields except password are required.", "error");
      return;
    }

    try {
      if (modalType === "add") {
        if (!form.password.trim()) {
          Swal.fire("Error", "Password is required for new user", "error");
          return;
        }
        await api.post("/users", form);
        Swal.fire("Added!", "User added successfully", "success");
      } else if (modalType === "edit") {
        await api.put(`/users/${selectedId}`, form);
        Swal.fire("Updated!", "User updated successfully", "success");
      }

      setShowModal(false);
      loadUsers();
    } catch (e) {
      Swal.fire(
        "Error!",
        e?.response?.data?.message || "Operation failed",
        "error"
      );
    }
  };

  // DELETE USER
  const handleDelete = async () => {
    try {
      await api.delete(`/users/${selectedUser._id}`);
      Swal.fire("Deleted!", "User deleted successfully.", "success");
      setShowModal(false);
      loadUsers();
    } catch {
      Swal.fire("Error!", "Failed to delete user.", "error");
    }
  };

  // VIEW USER
  const handleView = (user) => {
    Swal.fire({
      title: `User Details`,
      html: `
        <div style="text-align: left; line-height: 1.6; font-size: 16px;">
          <p><strong>Name:</strong> ${user.name}</p>
          <p><strong>Email:</strong> ${user.email || "-"}</p>
          <p><strong>Contact:</strong> ${user.contact}</p>
          <p><strong>Role:</strong> ${user.role?.name}</p>
          <p><strong>Status:</strong> ${user.status || "-"}</p>
        </div>
      `,
      showCloseButton: true,
      showConfirmButton: false,
      width: 400
    });
  };

  return (
    <div className="layout flex min-h-screen">
      <Sidebar />

      <div className="content flex-1 p-6 bg-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-semibold">Users</h1>
          <button
            onClick={openAddModal}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Add User
          </button>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-300 rounded-lg shadow">
           <thead className="bg-[#1E3A8A] text-white">
  <tr>
    <th className="py-3 px-6 border-b">ID</th>
    <th className="py-3 px-6 border-b">Name</th>
    <th className="py-3 px-6 border-b">Email</th>
    <th className="py-3 px-6 border-b">Contact</th>
    <th className="py-3 px-6 border-b">Role</th>
    <th className="py-3 px-6 border-b">Actions</th>
  </tr>
</thead>
<tbody>
  {users.map((u, i) => (
    <tr
      key={u._id}
      className={`${
        i % 2 === 0 ? "bg-gray-50" : "bg-white"
      } hover:bg-gray-100 transition`}
    >
      <td className="py-3 px-6 border-b">{i + 1}</td>
      <td className="py-3 px-6 border-b">{u.name}</td>
      <td className="py-3 px-6 border-b">{u.email}</td>
      <td className="py-3 px-6 border-b">{u.contact}</td>
      <td className="py-3 px-6 border-b">{u.role.name}</td>
      <td className="py-3 px-6 border-b flex gap-2">
        <button className="bg-gray-600 text-white px-3 py-1 rounded hover:bg-gray-700">
          View
        </button>
        <button className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">
          Edit
        </button>
        <button className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700">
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
                <h2 className="text-xl font-bold mb-4">Delete User</h2>
                <p>
                  Are you sure you want to delete <strong>{selectedUser.name}</strong>?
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
            ) : (
              <>
                <h2 className="text-xl font-bold mb-4">
                  {modalType === "add" ? "Add User" : "Edit User"}
                </h2>

                <input
                  className="w-full border px-3 py-2 rounded mb-3"
                  placeholder="Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                <input
                  className="w-full border px-3 py-2 rounded mb-3"
                  placeholder="Email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                <input
                  className="w-full border px-3 py-2 rounded mb-3"
                  placeholder="Contact"
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                />
                <input
                  type="password"
                  className="w-full border px-3 py-2 rounded mb-3"
                  placeholder="Password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <select
                  className="w-full border px-3 py-2 rounded mb-4"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  {roles.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.name}
                    </option>
                  ))}
                </select>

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
  );
}
