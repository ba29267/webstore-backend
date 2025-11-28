import express from "express";
import {
  getProducts, getProductById, createProduct, updateProduct, deleteProduct,
  applyDiscount, searchProducts, getProductQuantity, filterProducts, sortProducts
} from "../controllers/productController.js";
import { authorizeRoles } from "../middleware/roles.js";

const router = express.Router();

// IMPORTANT: Specific routes must come BEFORE parameterized routes
router.get("/search", searchProducts);
router.get("/filter", filterProducts);
router.get("/sort", sortProducts);

// General get all products
router.get("/", getProducts);

// Parameterized routes come after specific ones
router.get("/:id", getProductById);
router.get("/:id/quantity", getProductQuantity);

// Protected actions
router.post("/", authorizeRoles(["admin", "advanced"]), createProduct);
router.put("/:id", authorizeRoles(["admin", "advanced"]), updateProduct);
router.delete("/:id", authorizeRoles(["admin"]), deleteProduct);
router.post("/:id/discount", authorizeRoles(["admin"]), applyDiscount);

export default router;