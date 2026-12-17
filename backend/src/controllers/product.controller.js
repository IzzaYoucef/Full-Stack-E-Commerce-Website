import { z } from "zod";
import * as Product from "../models/product.model.js";

const productSchema = z.object({
    productName: z.string().min(1),
    description: z.string().optional().default(""),
    price: z.coerce.number().min(0),
    quantity: z.coerce.number().int().min(0),
    category: z.string().optional(),
    size: z.string().optional(),
    imageUrl: z.string().optional(),
});

export const getProducts = async (req, res, next) => {
    try {
        const products = await Product.findAll(req.query);
        res.json({ products });
    } catch (err) {
        next(err);
    }
};

export const getProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: "Product not found" });
        res.json({ product });
    } catch (err) {
        next(err);
    }
};

export const createProduct = async (req, res, next) => {
    try {
        const data = productSchema.parse(req.body);
        const product = await Product.create(data);
        res.status(201).json({ product });
    } catch (err) {
        next(err);
    }
};

export const updateProduct = async (req, res, next) => {
    try {
        const data = productSchema.parse(req.body);
        const product = await Product.update(req.params.id, data);
        if (!product) return res.status(404).json({ message: "Product not found" });
        res.json({ product });
    } catch (err) {
        next(err);
    }
};

export const deleteProduct = async (req, res, next) => {
    try {
        const deleted = await Product.remove(req.params.id);
        if (!deleted) return res.status(404).json({ message: "Product not found" });
        res.json({ message: "Product deleted" });
    } catch (err) {
        next(err);
    }
};