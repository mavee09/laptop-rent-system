import { pool } from '../config/database.js';

export async function recordAuditLog({ userId = null, email = null, role = null, action, entityType, entityId = null, details = null, ipAddress = null }, connection = pool) {
  await connection.execute(
    `INSERT INTO audit_log (user_id, user_email, user_role, action, entity_type, entity_id, details, ip_address)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, email, role, action, entityType, entityId, details ? JSON.stringify(details) : null, ipAddress],
  );
}
