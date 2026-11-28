import { Router } from 'express';
import { listStaff } from '../controllers/staffController.js';
const router = Router();
router.get('/', listStaff);
export default router;
