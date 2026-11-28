import { pool } from '../config/database.js';
export async function listRentals(_req, res) {
  const [rows] = await pool.query('SELECT r.rental_id AS id, c.customer_name AS customer, s.staff_name AS staff, r.rental_date AS rentalDate, r.expected_return_date AS expectedReturnDate, r.actual_return_date AS actualReturnDate, r.rental_status AS status FROM rental r JOIN customer c ON c.customer_id = r.customer_id JOIN staff s ON s.staff_id = r.staff_id ORDER BY r.rental_id DESC');
  res.json(rows);
}
