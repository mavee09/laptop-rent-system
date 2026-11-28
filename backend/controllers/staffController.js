import { pool } from '../config/database.js';
export async function listStaff(_req, res) {
  const [rows] = await pool.query('SELECT staff_id AS id, user_id AS userId, staff_name AS name, phone, role FROM staff ORDER BY staff_id DESC');
  res.json(rows);
}
