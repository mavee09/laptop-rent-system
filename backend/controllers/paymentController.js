import { pool } from '../config/database.js';
export async function listPayments(_req, res) {
  const [rows] = await pool.query('SELECT payment_id AS id, rental_id AS rentalId, amount, payment_method AS method, payment_date AS paymentDate, payment_status AS status FROM payment ORDER BY payment_id DESC');
  res.json(rows);
}
