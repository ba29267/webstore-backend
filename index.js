import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import sequelize from "./config/db.js";
import "./models/associations.js";


// import routes
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

import { authenticateToken } from "./middleware/auth.js";

const app = express();
app.use(cors());
app.use(express.json());

// public
app.use("/auth", authRoutes);

// protected routes
app.use("/products", (req, res, next) => {
  if (["GET"].includes(req.method)) return next(); // allow GET for all
  authenticateToken(req, res, next); // protect non-GET
}, productRoutes);
app.use("/orders", authenticateToken, orderRoutes);

// admin-only routes (role middleware applied in router)
app.use("/admin", authenticateToken, adminRoutes);

// reports (admin & advanced)
app.use("/reports", authenticateToken, reportRoutes);

app.get("/", (req, res) => res.send("Webstore API"));

const PORT = process.env.PORT || 3000;
  
(async () => {
  try {
    await sequelize.sync({ alter: true }); 
    console.log("Database connected & tables synced.");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error("DB sync error:", err);
  }
})();
