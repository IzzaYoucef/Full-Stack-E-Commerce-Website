import { Router } from "express";
import {
    createOrder, getMyOrders, getAllOrders, updateOrderStatus,
} from "../controllers/order.controller.js";
import auth from "../middleware/auth.js";
import isAdmin from "../middleware/isAdmin.js";

const router = Router();

router.post("/", auth, createOrder);
router.get("/my", auth, getMyOrders);

router.get("/", auth, isAdmin, getAllOrders);
router.patch("/:id/status", auth, isAdmin, updateOrderStatus);

export default router;