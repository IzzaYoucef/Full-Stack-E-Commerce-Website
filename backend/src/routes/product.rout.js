import { Router } from "express";
import {
    getProducts, getProduct, createProduct, updateProduct, deleteProduct,
} from "../controllers/product.controller.js";
import auth from "../middleware/auth.js";
import isAdmin from "../middleware/isAdmin.js";

const router = Router();

router.get("/", getProducts);
router.get("/:id", getProduct);

router.post("/", auth, isAdmin, createProduct);
router.put("/:id", auth, isAdmin, updateProduct);
router.delete("/:id", auth, isAdmin, deleteProduct);

export default router;