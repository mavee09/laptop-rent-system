import { Router } from 'express';
import { listAuditLogs } from '../controllers/auditLogController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();
router.get('/', requireAuth, requireRole('admin'), listAuditLogs);
export default router;
