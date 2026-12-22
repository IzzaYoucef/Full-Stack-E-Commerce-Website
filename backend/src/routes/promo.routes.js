import { Router } from "express";
import {
    getPromos, createPromo, togglePromo, validatePromo,
} from "../controllers/promo.controller.js";
import auth from "../middleware/auth.js";
import isAdmin from "../middleware/isAdmin.js";

const router = Router();

router.post("/validate", auth, validatePromo);

router.get("/", auth, isAdmin, getPromos);
router.post("/", auth, isAdmin, createPromo);
router.patch("/:id", auth, isAdmin, togglePromo);

export default router;