import { pool } from '../config/database.js';
export async function listCategories(_req, res) {
  const [rows] = await pool.query('SELECT category_id AS id, category_name AS name, description FROM category ORDER BY category_id DESC');
  res.json(rows);
}
