import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import session from "express-session";

import roleRoutes from "./routes/roleRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import supplierRoutes from "./routes/supplierRoutes.js"
import employeesRoutes from "./routes/employeeRoutes.js";
import labourRoutes from "./routes/labourRoutes.js";
import transporterRoutes from "./routes/tranporterRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import uomRoutes from "./routes/uomRoutes.js";
import productRoutes from "./routes/productsRoutes.js";
import purchaseRoutes from "./routes/purchaseRoutes.js";
import purchaseReturnRoutes from "./routes/purchaseReturnRoutes.js"; 

dotenv.config();
connectDB();

const app = express();
app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// SINGLE session only
app.use(
  session({
    secret: "supersecretkey",
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 24 * 60 * 60 * 1000 }
  })
);

app.use("/api/roles", roleRoutes);
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/employees", employeesRoutes);
app.use("/api/labours", labourRoutes);
app.use("/api/transporters", transporterRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/uom", uomRoutes);
app.use("/api/products", productRoutes);
app.use("/api/purchase", purchaseRoutes);
app.use("/api/purchase-return", purchaseReturnRoutes);



app.listen(5000, () => console.log("Server running on port 5000"));
