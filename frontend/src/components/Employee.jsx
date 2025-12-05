import { useState, useEffect } from "react";
import api from "../api/axiosInstance";
import Sidebar from "./Sidebar";
import Swal from "sweetalert2";
import SearchBar from "./SearchBar";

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
        {!isView && (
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
        )}
        {isView && <div className="space-y-2">{children}</div>}
      </div>
    </div>
  );
}

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState(""); // "add", "edit", "view", "delete"
  const [currentEmployee, setCurrentEmployee] = useState(null);
  const [filteredEmployees, setFilteredEmployees] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    contact: "",
    cnic: "",
    address: "",
    type: "worker",
  });

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const res = await api.get("/employees");
      setEmployees(res.data);
    } catch {
      Swal.fire("Error", "Failed to load employees", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  // Open modals
  const openAddModal = () => {
    setModalMode("add");
    setFormData({
      name: "",
      email: "",
      contact: "",
      cnic: "",
      address: "",
      type: "worker",
    });
    setModalOpen(true);
  };

  const openEditModal = (emp) => {
    setCurrentEmployee(emp);
    setModalMode("edit");
    setFormData({
      name: emp.name || "",
      email: emp.email || "",
      contact: emp.contact || "",
      cnic: emp.cnic || "",
      address: emp.address || "",
      type: emp.type || "worker",
    });
    setModalOpen(true);
  };

  const openViewModal = (emp) => {
    setCurrentEmployee(emp);
    setModalMode("view");
    setModalOpen(true);
  };

  const openDeleteModal = (emp) => {
    setCurrentEmployee(emp);
    setModalMode("delete");
    setModalOpen(true);
  };

  // Submit Add/Edit
  const handleSubmit = async () => {
    const { name, contact, address } = formData;
    if (!name || !contact || !address) {
      Swal.fire("Missing fields", "Name, Contact, and Address are required.", "warning");
      return;
    }

    // Check for duplicates
  const duplicate = employees.find(
  (e) =>
    e._id !== currentEmployee?._id &&
    (
      e.contact === formData.contact ||
      (formData.cnic && e.cnic === formData.cnic) ||
      (formData.email && e.email === formData.email)
    )
);

if (duplicate) {
  let msg = "";

  if (duplicate.contact === formData.contact) {
    msg = "Contact already exists.";
  } else if (formData.cnic && duplicate.cnic === formData.cnic) {
    msg = "CNIC already exists.";
  } else if (formData.email && duplicate.email === formData.email) {
    msg = "Email already exists.";
  }

  Swal.fire("Duplicate entry", msg, "error");
  return;
}

    try {
  if (modalMode === "add") {
    await api.post("/employees", formData);
    Swal.fire("Success", "Employee added successfully", "success");
  } else if (modalMode === "edit" && currentEmployee) {
    await api.put(`/employees/${currentEmployee._id}`, formData);
    Swal.fire("Success", "Employee updated successfully", "success");
  }
  setModalOpen(false);
  loadEmployees();
} catch (err) {
  
  const message =
    err.response?.data?.message ||
    (err.response?.data?.code === 11000
      ? "Duplicate entry: Name or Contact already exists"
      : "Something went wrong");
  Swal.fire("Error", message, "error");
}

  };

  const handleDelete = async () => {
    if (!currentEmployee) return;
    try {
      await api.delete(`/employees/${currentEmployee._id}`);
      setModalOpen(false);
      loadEmployees();
      Swal.fire("Deleted", "Employee removed successfully", "success");
    } catch {
      Swal.fire("Error", "Could not delete employee", "error");
    }
  };

  return (
    <div className="layout flex min-h-screen">
      <Sidebar />
      <div className="content flex-1 p-6 bg-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-semibold">Employees</h1>
          <button
            onClick={openAddModal}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Add Employee
          </button>
        </div>
        <SearchBar data={employees} onSearch={setFilteredEmployees} />

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-300 rounded-lg shadow">
              <thead className="bg-[#1E3A8A] text-white">
                <tr>
                  <th className="py-3 px-6 border-b text-center">ID</th>
                  <th className="py-3 px-6 border-b text-left">Name</th>
                  <th className="py-3 px-6 border-b text-left">CNIC</th>
                  <th className="py-3 px-6 border-b text-left">Contact</th>
                  <th className="py-3 px-6 border-b text-left">Type</th>
                  <th className="py-3 px-6 border-b text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((emp, i) => (
                  <tr
                    key={emp._id}
                    className={i % 2 === 0 ? "bg-gray-50" : "bg-white"}
                  >
                    <td className="py-3 px-6 border-b text-center">{i + 1}</td>
                    <td className="py-3 px-6 border-b">{emp.name}</td>
                    <td className="py-3 px-6 border-b">{emp.cnic}</td>
                    <td className="py-3 px-6 border-b">{emp.contact}</td>
                    <td className="py-3 px-6 border-b">{emp.type}</td>
                    <td className="py-3 px-6 border-b flex gap-2">
                      <button
                        onClick={() => openViewModal(emp)}
                        className="bg-gray-600 text-white px-3 py-1 rounded hover:bg-gray-700"
                      >
                        View
                      </button>
                      <button
                        onClick={() => openEditModal(emp)}
                        className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => openDeleteModal(emp)}
                        className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {employees.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-4 text-center text-gray-500">
                      No employees found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Add/Edit Modal */}
        {modalOpen && (modalMode === "add" || modalMode === "edit") && (
          <Modal
            title={modalMode === "add" ? "Add Employee" : "Edit Employee"}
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
                <label className="block font-medium text-gray-700">Email</label>
                <input
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
                <label className="block font-medium text-gray-700">Type</label>
                <div className="flex gap-4 mt-1">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="type"
                      value="worker"
                      checked={formData.type === "worker"}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    />
                    Worker
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="type"
                      value="other"
                      checked={formData.type === "other"}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    />
                    Other
                  </label>
                </div>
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
        {modalOpen && currentEmployee && modalMode === "view" && (
          <Modal title="Employee Details" onClose={() => setModalOpen(false)} isView>
            <p><strong>Name:</strong> {currentEmployee.name}</p>
            <p><strong>Email:</strong> {currentEmployee.email || "-"}</p>
            <p><strong>Contact:</strong> {currentEmployee.contact}</p>
            <p><strong>CNIC:</strong> {currentEmployee.cnic || "-"}</p>
            <p><strong>Address:</strong> {currentEmployee.address}</p>
            <p><strong>Type:</strong> {currentEmployee.type}</p>
          </Modal>
        )}

        {/* Delete Modal */}
        {modalOpen && currentEmployee && modalMode === "delete" && (
          <Modal
            title={`Delete ${currentEmployee.name}?`}
            onClose={() => setModalOpen(false)}
            onSubmit={handleDelete}
            submitText="Delete"
          >
            <p>Are you sure you want to delete this employee? This action cannot be undone.</p>
          </Modal>
        )}
      </div>
    </div>
  );
}
