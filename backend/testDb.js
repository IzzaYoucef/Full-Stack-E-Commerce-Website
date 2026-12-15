import {pool} from "./src/config/db.js"; 
try {
  const { rows } = await pool.query('SELECT NOW() AS now, current_database() AS db');
  console.log('Connected:', rows[0]);
} catch (err) {
  console.error('Connection failed:', err.message);
} finally {
  await pool.end();
}