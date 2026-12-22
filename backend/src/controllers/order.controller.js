import { z } from "zod";
import * as Order from "../models/order.model.js";
import * as Promo from "../models/promo.model.js";

const orderSchema = z.object({
    items: z.array(z.object({
        productId: z.coerce.number().int().positive(),
        quantity: z.coerce.number().int().positive(),
    })).min(1),
    promoCode: z.string().optional(),
    paymentMethod: z.string().default("card"),
    shipping: z.object({
        address: z.string().min(1),
        city: z.string().min(1),
        country: z.string().min(1),
        postalCode: z.string().min(1),
    }),
});

const statusSchema = z.object({
    status: z.enum(["pending", "paid", "processing", "shipped", "delivered", "cancelled"]),
});

export const createOrder = async (req, res, next) => {
    try {
        const data = orderSchema.parse(req.body);

        // Validate the promo again on the server
        let promo = null;
        if (data.promoCode) {
            promo = await Promo.findByCode(data.promoCode);
            if (!promo) return res.status(404).json({ message: "Promo code does not exist" });
            if (!promo.is_active) return res.status(400).json({ message: "Promo code is not active" });
            if (new Date(promo.expires_at) < new Date()) {
                return res.status(400).json({ message: "Promo code has expired" });
            }
        }

        const order = await Order.create({
            userId: req.user.id,
            items: data.items,
            promo,
            shipping: data.shipping,
            paymentMethod: data.paymentMethod,
        });

        res.status(201).json({ order });
    } catch (err) {
        next(err);
    }
};

export const getMyOrders = async (req, res, next) => {
    try {
        res.json({ orders: await Order.findByUser(req.user.id) });
    } catch (err) {
        next(err);
    }
};

export const getAllOrders = async (req, res, next) => {
    try {
        res.json({ orders: await Order.findAll() });
    } catch (err) {
        next(err);
    }
};

export const updateOrderStatus = async (req, res, next) => {
    try {
        const { status } = statusSchema.parse(req.body);
        const order = await Order.updateStatus(req.params.id, status);
        if (!order) return res.status(404).json({ message: "Order not found" });
        res.json({ order });
    } catch (err) {
        next(err);
    }
};