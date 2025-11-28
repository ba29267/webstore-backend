import express from "express";
import { dailyEarnings, monthlyEarnings, topProducts } from "../controllers/reportController.js";
import { authorizeRoles } from "../middleware/roles.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// admin and advanced users can run reports
router.use(authenticateToken);
router.use(authorizeRoles(["admin", "advanced"]));

router.get("/sales/daily", dailyEarnings);
router.get("/sales/monthly", monthlyEarnings);
router.get("/top-products", topProducts);

export default router;
