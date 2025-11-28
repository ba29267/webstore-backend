import express from "express";
import { createOrder, updateOrderStatus, getOrders, getMyOrders, getOrderById, deleteOrder } from "../controllers/orderController.js";
import { authorizeRoles } from "../middleware/roles.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

router.post("/", createOrder);
router.get("/", authorizeRoles(["admin","advanced"]), getOrders);
router.get("/my", authenticateToken, getMyOrders);
router.put("/:id/status", authorizeRoles(["admin","advanced"]), updateOrderStatus);
router.get("/:id", authenticateToken, getOrderById);
router.delete("/:id", authorizeRoles(["admin"]), deleteOrder);

export default router;
