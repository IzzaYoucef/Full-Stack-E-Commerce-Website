import { pool } from "../config/db.js";

const httpError = (status, message) => Object.assign(new Error(message), { status });
const round = (n) => Math.round(n * 100) / 100;

export const create = async ({ userId, items, promo, shipping, paymentMethod }) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        // 1. Read real prices and lock the rows so nobody else buys the same stock at the same time
        let subtotal = 0;
        const lines = [];
        const sorted = [...items].sort((a, b) => a.productId - b.productId);

        for (const item of sorted) {
            const { rows } = await client.query(
                "SELECT * FROM products WHERE id = $1 FOR UPDATE",
                [item.productId]
            );
            const product = rows[0];

            if (!product) throw httpError(404, `Product ${item.productId} not found`);
            if (product.quantity < item.quantity) {
                throw httpError(400, `Not enough stock for "${product.product_name}" (${product.quantity} left)`);
            }

            subtotal += Number(product.price) * item.quantity;
            lines.push({ productId: product.id, quantity: item.quantity, unitPrice: product.price });

            await client.query(
                "UPDATE products SET quantity = quantity - $1 WHERE id = $2",
                [item.quantity, product.id]
            );
        }

        // 2. Totals (computed only on the server)
        subtotal = round(subtotal);
        const discount = promo ? round((subtotal * promo.discount_percent) / 100) : 0;
        const afterDiscount = subtotal - discount;
        const deliveryFee = afterDiscount >= 100 ? 0 : 5.99; // free delivery from 100
        const total = round(afterDiscount + deliveryFee);

        // 3. Save the order
        const { rows } = await client.query(
            `INSERT INTO orders
             (user_id, payment_method, promo_code_id, subtotal, discount, delivery_fee, total,
              shipping_address, shipping_city, shipping_country, shipping_postal_code)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
            [userId, paymentMethod, promo?.id || null, subtotal, discount, deliveryFee, total,
             shipping.address, shipping.city, shipping.country, shipping.postalCode]
        );
        const order = rows[0];

        // 4. Save the items (price frozen at purchase time)
        for (const line of lines) {
            await client.query(
                `INSERT INTO order_items (order_id, product_id, quantity, unit_price)
                 VALUES ($1,$2,$3,$4)`,
                [order.id, line.productId, line.quantity, line.unitPrice]
            );
        }

        await client.query("COMMIT");
        return order;
    } catch (err) {
        await client.query("ROLLBACK"); // nothing is saved if anything failed
        throw err;
    } finally {
        client.release();
    }
};

const itemsJson = `
    COALESCE(
        json_agg(json_build_object(
            'productId', p.id,
            'productName', p.product_name,
            'quantity', oi.quantity,
            'unitPrice', oi.unit_price
        )) FILTER (WHERE oi.id IS NOT NULL), '[]'
    ) AS items`;

export const findByUser = async (userId) => {
    const { rows } = await pool.query(
        `SELECT o.*, ${itemsJson}
         FROM orders o
         LEFT JOIN order_items oi ON oi.order_id = o.id
         LEFT JOIN products p ON p.id = oi.product_id
         WHERE o.user_id = $1
         GROUP BY o.id
         ORDER BY o.created_at DESC`,
        [userId]
    );
    return rows;
};

export const findAll = async () => {
    const { rows } = await pool.query(
        `SELECT o.*, u.email, u.first_name, u.last_name, ${itemsJson}
         FROM orders o
         JOIN users u ON u.id = o.user_id
         LEFT JOIN order_items oi ON oi.order_id = o.id
         LEFT JOIN products p ON p.id = oi.product_id
         GROUP BY o.id, u.id
         ORDER BY o.created_at DESC`
    );
    return rows;
};

export const updateStatus = async (id, status) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const { rows } = await client.query(
            "SELECT status FROM orders WHERE id = $1 FOR UPDATE",
            [id]
        );
        if (!rows[0]) {
            await client.query("ROLLBACK");
            return null;
        }

        // Cancelling an order puts the products back in stock
        if (status === "cancelled" && rows[0].status !== "cancelled") {
            await client.query(
                `UPDATE products p SET quantity = p.quantity + oi.quantity
                 FROM order_items oi
                 WHERE oi.order_id = $1 AND oi.product_id = p.id`,
                [id]
            );
        }

        const result = await client.query(
            "UPDATE orders SET status = $1 WHERE id = $2 RETURNING *",
            [status, id]
        );
        await client.query("COMMIT");
        return result.rows[0];
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};