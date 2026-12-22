import { z } from "zod";
import * as Promo from "../models/promo.model.js";

const promoSchema = z.object({
    code: z.string().min(3),
    discountPercent: z.coerce.number().int().min(1).max(100),
    expiresAt: z.coerce.date(),
}); 

// Admin: list all promo codes
export const getPromos = async (req, res, next) => {
    try {
        res.json({ promos: await Promo.findAll() });
    } catch (err) {
        next(err);
    }
};

// Admin: create a promo code
export const createPromo = async (req, res, next) => {
    try {
        const data = promoSchema.parse(req.body);

        if (await Promo.findByCode(data.code)) {
            return res.status(409).json({ message: "Code already exists" });
        }

        const promo = await Promo.create(data);
        res.status(201).json({ promo });
    } catch (err) {
        next(err);
    }
};

// Admin: enable / disable a code
export const togglePromo = async (req, res, next) => {
    try {
        const promo = await Promo.setActive(req.params.id, req.body.isActive);
        if (!promo) return res.status(404).json({ message: "Promo not found" });
        res.json({ promo });
    } catch (err) {
        next(err);
    }
};

// User: validate a code from the cart
export const validatePromo = async (req, res, next) => {
    try {
        const { code } = req.body;
        if (!code) return res.status(400).json({ message: "Code is required" });

        const promo = await Promo.findByCode(code);

        if (!promo) return res.status(404).json({ message: "Promo code does not exist" });
        if (!promo.is_active) return res.status(400).json({ message: "Promo code is not active" });
        if (new Date(promo.expires_at) < new Date()) {
            return res.status(400).json({ message: "Promo code has expired" });
        }

        res.json({
            valid: true,
            code: promo.code,
            discountPercent: promo.discount_percent,
        });
    } catch (err) {
        next(err);
    }
};