import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

export const pool = new Pool({
    connectionString: process.env.DATA_BASE_URL,
    ssl: { rejectUnauthorized: false }, // required by Neon
});

const dbConnection = async () => {
    try {
        const client = await pool.connect();
        console.log("Connected to PostgreSQL");
        client.release();
    } catch (error) {
        console.log("Error connecting to PostgreSQL:", error.message);
    }
};

export default dbConnection;