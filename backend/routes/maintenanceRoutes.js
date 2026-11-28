import { Router } from 'express';
import { listMaintenance } from '../controllers/maintenanceController.js';
const router = Router();
router.get('/', listMaintenance);
export default router;
