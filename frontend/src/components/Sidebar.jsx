import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

export default function Sidebar() {
  const location = useLocation();

  const [openUsers, setOpenUsers] = useState(false);
  const [openPeople, setOpenPeople] = useState(false);
  const [openCatalog, setOpenCatalog] = useState(false);
  const [openPurchase, setOpenPurchase] = useState(false);

  useEffect(() => {
    setOpenUsers(
      location.pathname.startsWith("/users") || location.pathname.startsWith("/roles")
    );
    setOpenPeople(
      ["/customers", "/suppliers", "/employees", "/tranporters", "/labours"].some((path) =>
        location.pathname.startsWith(path)
      )
    );
    setOpenCatalog(
      ["/categories", "/uoms", "/products"].some((path) =>
        location.pathname.startsWith(path)
      )
    );
    setOpenPurchase(
      ["/addpurchase", "/purchaselist" ,"/purchasereturn" ,"/purchasereturnlist",].some((path) =>
        location.pathname.startsWith(path)
      )
    );
  }, [location.pathname]);

  const baseItem = "block px-4 py-2 rounded-md text-sm transition";
  const activeItem = "bg-[#1E3A8A] text-white";
  const hoverItem = "hover:bg-gray-100 text-gray-800";

  const renderSubMenu = (items) =>
    items.map(({ to, label }) => (
      <li key={to}>
        <Link
          to={to}
          className={`${baseItem} ${
            location.pathname === to ? activeItem : hoverItem
          }`}
        >
          {label}
        </Link>
      </li>
    ));

  return (
    <div className="w-64 bg-white border-r border-gray-200 text-gray-800 min-h-screen flex flex-col">
    
      <Link
        to="/dashboard"
        className="p-6 text-2xl font-bold text-[#1E3A8A] border-b border-gray-200 hover:text-[#3749c5]"
      >
        CorePOS
      </Link>

      <ul className="flex-1 p-4 space-y-3">
        {/* System Users */}
        <li>
          <button
            onClick={() => setOpenUsers((p) => !p)}
            className="w-full text-left px-4 py-2 font-medium rounded-md hover:bg-gray-100"
          >
            System Users
          </button>
          {openUsers && (
            <ul className="pl-4 mt-1 space-y-1">
              {renderSubMenu([
                { to: "/users", label: "Users" },
                { to: "/roles", label: "Roles" },
              ])}
            </ul>
          )}
        </li>

        {/* People */}
        <li>
          <button
            onClick={() => setOpenPeople((p) => !p)}
            className="w-full text-left px-4 py-2 font-medium rounded-md hover:bg-gray-100"
          >
            People
          </button>
          {openPeople && (
            <ul className="pl-4 mt-1 space-y-1">
              {renderSubMenu([
                { to: "/customers", label: "Customers" },
                { to: "/suppliers", label: "Suppliers" },
                { to: "/employees", label: "Employees" },
                { to: "/tranporters", label: "Transporter" },
                { to: "/labours", label: "Labour" },
              ])}
            </ul>
          )}
        </li>

        {/* Catalog */}
        <li>
          <button
            onClick={() => setOpenCatalog((p) => !p)}
            className="w-full text-left px-4 py-2 font-medium rounded-md hover:bg-gray-100"
          >
            Catalog
          </button>
          {openCatalog && (
            <ul className="pl-4 mt-1 space-y-1">
              {renderSubMenu([
                { to: "/categories", label: "Category" },
                { to: "/uoms", label: "UOM" },
                { to: "/products", label: "Products" },
              ])}
            </ul>
          )}
        </li>

        {/* Purchase */}
        <li>
          <button
            onClick={() => setOpenPurchase((p) => !p)}
            className="w-full text-left px-4 py-2 font-medium rounded-md hover:bg-gray-100"
          >
            Purchase
          </button>
          {openPurchase && (
            <ul className="pl-4 mt-1 space-y-1">
              {renderSubMenu([
                { to: "/addpurchase", label: "Add Purchase" },
                { to: "/purchaselist", label: "Purchase List" },
                  { to: "/purchasereturn", label: "Purchase Return" },
                    { to: "/purchasereturnlist", label: "Purchase Return List" },
              ])}
            </ul>
          )}
        </li>
      </ul>
    </div>
  );
}
