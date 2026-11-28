import { pool } from '../config/database.js';
export async function listCustomers(_req, res) {
  const [rows] = await pool.query(`SELECT c.customer_id AS id, c.user_id AS userId, c.customer_name AS name,
    u.first_name AS firstName, u.surname AS familyName, c.phone, c.email, c.address,
    DATE_FORMAT(COALESCE(u.created_at, c.customer_id), '%Y-%m-%d') AS registeredDate
    FROM customer c LEFT JOIN users u ON u.id = c.user_id ORDER BY c.customer_id DESC`);
  res.json(rows);
}
