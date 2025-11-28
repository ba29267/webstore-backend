import express from "express";
import {
  createCategory, listCategories, createBrand, listBrands,
  createSize, listSizes, createColor, listColors,
  createGender, listGenders, updateBrand, updateCategory ,updateColor,
  updateGender, updateSize, deleteBrand, deleteCategory, deleteColor,
  deleteGender, deleteSize
} from "../controllers/adminController.js";

import { authorizeRoles } from "../middleware/roles.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Only admin can manage
router.use(authenticateToken);
router.use(authorizeRoles(["admin"]));

// categories
router.post("/categories", createCategory);
router.get("/categories", listCategories);

// brands
router.post("/brands", createBrand);
router.get("/brands", listBrands);

// sizes
router.post("/sizes", createSize);
router.get("/sizes", listSizes);

// colors
router.post("/colors", createColor);
router.get("/colors", listColors);

// genders
router.post("/genders", createGender);
router.get("/genders", listGenders);

// update
router.put("/categories/:id", updateCategory);
router.put("/brands/:id", updateBrand);
router.put("/sizes/:id", updateSize);
router.put("/colors/:id", updateColor);
router.put("/genders/:id", updateGender);

// delete
router.delete("/categories/:id", deleteCategory);
router.delete("/brands/:id", deleteBrand);
router.delete("/sizes/:id", deleteSize);
router.delete("/colors/:id", deleteColor);
router.delete("/genders/:id", deleteGender);


export default router;
