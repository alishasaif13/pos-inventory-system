function Topbar() {
  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <div className="flex justify-between items-center bg-white border-b border-gray-200 px-6 py-4">
      <h1 className="text-xl font-semibold text-[#1E3A8A]">
        Dashboard
      </h1>

      <button
        onClick={logout}
        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition"
      >
        Logout
      </button>
    </div>
  );
}

export default Topbar;
