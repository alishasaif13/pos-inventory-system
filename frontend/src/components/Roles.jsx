import { useState, useEffect } from "react";
import api from "../api/axiosInstance";
import Sidebar from "./Sidebar";
import Swal from "sweetalert2";


export default function Roles() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("add"); // add | edit | delete
  const [roleName, setRoleName] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null); // for delete modal

  const loadRoles = async () => {
    try {
      setLoading(true);
      const res = await api.get("/roles");
      setRoles(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoles();
  }, []);

  // OPEN MODAL (ADD)
  const openAddModal = () => {
    setModalType("add");
    setRoleName("");
    setSelectedId(null);
    setShowModal(true);
  };

  // OPEN MODAL (EDIT)
  const openEditModal = (role) => {
    setModalType("edit");
    setRoleName(role.name);
    setSelectedId(role._id);
    setShowModal(true);
  };

  // OPEN MODAL (DELETE)
  const openDeleteModal = (role) => {
    setModalType("delete");
    setSelectedRole(role);
    setShowModal(true);
  };

  // SAVE ROLE (ADD/EDIT)
  const handleSave = async () => {
    if (!roleName.trim()) {
      Swal.fire("Error", "Role name is required", "error");
      return;
    }

    try {
      if (modalType === "add") {
        await api.post("/roles", { name: roleName });
        Swal.fire("Added!", "Role added successfully", "success");
      } else if (modalType === "edit") {
        await api.put(`/roles/${selectedId}`, { name: roleName });
        Swal.fire("Updated!", "Role updated successfully", "success");
      }

      setShowModal(false);
      loadRoles();
    } catch (error) {
      console.log(error);
      Swal.fire("Error", "Operation failed", "error");
    }
  };

  // DELETE ROLE
  const handleDelete = async () => {
    try {
      await api.delete(`/roles/${selectedRole._id}`);
      Swal.fire("Deleted", "Role deleted successfully", "success");
      setShowModal(false);
      loadRoles();
    } catch {
      Swal.fire("Error", "Failed to delete role", "error");
    }
  };

 

  return (
    <div className="layout flex min-h-screen">
      <Sidebar />

      <div className="content flex-1 p-6 bg-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-semibold">Roles</h1>
          <button
            onClick={openAddModal}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Add Role
          </button>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-300 rounded-lg shadow">
           <thead className="bg-[#1E3A8A] text-white">
  <tr>
    <th className="py-3 px-6 border-b w-16 text-center">ID</th>
    <th className="py-3 px-6 border-b w-64 text-left">Role</th>
    <th className="py-3 px-6 border-b w-48 text-left">Actions</th>
  </tr>
</thead>
<tbody>
  {roles.map((r, i) => (
    <tr
      key={r._id}
      className={`${i % 2 === 0 ? "bg-gray-50" : "bg-white"} hover:bg-gray-100 transition`}
    >
      <td className="py-3 px-6 border-b text-center">{i + 1}</td>
      <td className="py-3 px-6 border-b">{r.name}</td>
      <td className="py-3 px-6 border-b space-x-2">
        <button className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">Edit</button>
        <button className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700">Delete</button>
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
                <h2 className="text-xl font-bold mb-4">Delete Role</h2>
                <p>
                  Are you sure you want to delete <strong>{selectedRole.name}</strong>?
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
                  {modalType === "add" ? "Add Role" : "Edit Role"}
                </h2>

                <input
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  className="w-full border px-3 py-2 rounded mb-4"
                  placeholder="Role name"
                />

                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-gray-500 text-white rounded"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="px-4 py-2 bg-green-600 text-white rounded"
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
