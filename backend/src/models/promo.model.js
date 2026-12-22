import { pool } from "../config/db.js";

export const findAll = async () => {
    const { rows } = await pool.query("SELECT * FROM promo_codes ORDER BY id DESC");
    return rows;
};

export const findByCode = async (code) => {
    const { rows } = await pool.query(
        "SELECT * FROM promo_codes WHERE code = $1",
        [code.toUpperCase()]
    );
    return rows[0];
};

export const create = async ({ code, discountPercent, expiresAt }) => {
    const { rows } = await pool.query(
        `INSERT INTO promo_codes (code, discount_percent, expires_at)
         VALUES ($1, $2, $3) RETURNING *`,
        [code.toUpperCase(), discountPercent, expiresAt]
    );
    return rows[0];
};

export const setActive = async (id, isActive) => {
    const { rows } = await pool.query(
        "UPDATE promo_codes SET is_active = $1 WHERE id = $2 RETURNING *",
        [isActive, id]
    );
    return rows[0];
};