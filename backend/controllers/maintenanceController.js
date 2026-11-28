import { pool } from '../config/database.js';
export async function listMaintenance(_req, res) {
  const [rows] = await pool.query('SELECT m.maintenance_id AS id, CONCAT(l.brand, " ", l.model) AS laptop, m.maintenance_date AS maintenanceDate, m.description, m.cost, m.maintenance_status AS status FROM maintenance m JOIN laptop l ON l.laptop_id = m.laptop_id ORDER BY m.maintenance_id DESC');
  res.json(rows);
}
