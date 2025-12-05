import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./components/LoginPage";
import Dashboard from "./components/Dashboard";
import Users from "./components/Users";
import Roles from "./components/Roles";
import Customers from "./components/Customer";
import Suppliers from "./components/Supplier";
import Employees from "./components/Employee";
import Transporters from "./components/Tranporters";
import Labour from "./components/Labour";
import Categories from "./components/Category";
import UOM from "./components/UOM";
import Products from "./components/Products";
import AddPurchase from "./components/AddPurchase";
import PurchaseList from "./components/PurchaseList";
import PurchaseReturn from "./components/ReturnPurchase";
import PurchaseReturnList from "./components/PurchaseReturnList";


function PrivateRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
}
export default function App() {
  const token = localStorage.getItem("token");
  return (
    <Routes>
      <Route
        path="/"
        element={
          token ? (
            <Navigate to="/login" replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/users"
        element={
          <PrivateRoute>
            <Users />
          </PrivateRoute>
        }
      />
      <Route
        path="/roles"
        element={
          <PrivateRoute>
            <Roles />
          </PrivateRoute>
        }
      />
      <Route
        path="/customers"
        element={
          <PrivateRoute>
            <Customers />
          </PrivateRoute>
        }
      />
      <Route
        path="/suppliers"
        element={
          <PrivateRoute>
            <Suppliers />
          </PrivateRoute>
        }
      />
      <Route
        path="/employees"
        element={
          <PrivateRoute>
            <Employees />
          </PrivateRoute>
        }
      />
      <Route
        path="/tranporters"
        element={
          <PrivateRoute>
            <Transporters />
          </PrivateRoute>
        }
      />
      <Route
        path="/labours"
        element={
          <PrivateRoute>
            <Labour />
          </PrivateRoute>
        }
      />
       <Route
        path="/categories"
        element={
          <PrivateRoute>
         <Categories/>
          </PrivateRoute>
        }
      />
        <Route
        path="/uoms"
        element={
          <PrivateRoute>
        <UOM/>
          </PrivateRoute>
        }
      />
        <Route
        path="/products"
        element={
          <PrivateRoute>
       <Products/>
          </PrivateRoute>
        }
      />
        <Route
        path="/addpurchase"
        element={
          <PrivateRoute>
       <AddPurchase/>
          </PrivateRoute>
        }
      />
      <Route
        path="/purchaselist"
        element={
          <PrivateRoute>
      <PurchaseList/>
          </PrivateRoute> 
        }
      />
        <Route
        path="/purchasereturn"
        element={
          <PrivateRoute>
       <PurchaseReturn/>
          </PrivateRoute>
        }
      />
       <Route
        path="/purchasereturnlist"
        element={
          <PrivateRoute>
      <PurchaseReturnList/>
          </PrivateRoute>
        }
      />
    </Routes>
  );
}
