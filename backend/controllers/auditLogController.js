import { pool } from '../config/database.js';

export async function listAuditLogs(_req, res) {
  const [rows] = await pool.query(
    `SELECT audit_log_id AS id, user_email AS userEmail, user_role AS userRole,
      action, entity_type AS entityType, entity_id AS entityId, details,
      ip_address AS ipAddress, created_at AS createdAt
     FROM audit_log ORDER BY audit_log_id DESC LIMIT 500`,
  );
  res.json(rows);
}
