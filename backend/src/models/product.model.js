import { pool } from "../config/db.js";

export const findAll = async ({ category, size, minPrice, maxPrice }) => {
    const conditions = [];
    const values = [];

    if (category) {
        values.push(category);
        conditions.push(`category = $${values.length}`);
    }
    if (size) {
        values.push(size);
        conditions.push(`size = $${values.length}`);
    }
    if (minPrice) {
        values.push(Number(minPrice));
        conditions.push(`price >= $${values.length}`);
    }
    if (maxPrice) {
        values.push(Number(maxPrice));
        conditions.push(`price <= $${values.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const { rows } = await pool.query(
        `SELECT * FROM products ${where} ORDER BY created_at DESC`,
        values
    );
    return rows;
};

export const findById = async (id) => {
    const { rows } = await pool.query("SELECT * FROM products WHERE id = $1", [id]);
    return rows[0];
};

export const create = async (p) => {
    const { rows } = await pool.query(
        `INSERT INTO products (product_name, description, price, quantity, category, size, image_url)
         VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
        [p.productName, p.description, p.price, p.quantity, p.category, p.size, p.imageUrl]
    );
    return rows[0];
};

export const update = async (id, p) => {
    const { rows } = await pool.query(
        `UPDATE products
         SET product_name = $1, description = $2, price = $3, quantity = $4,
             category = $5, size = $6, image_url = $7
         WHERE id = $8 RETURNING *`,
        [p.productName, p.description, p.price, p.quantity, p.category, p.size, p.imageUrl, id]
    );
    return rows[0];
};

export const remove = async (id) => {
    const { rowCount } = await pool.query("DELETE FROM products WHERE id = $1", [id]);
    return rowCount > 0;
};