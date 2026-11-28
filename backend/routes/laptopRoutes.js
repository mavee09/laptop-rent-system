import { Router } from 'express';
import { listLaptops } from '../controllers/laptopController.js';
const router = Router();
router.get('/', listLaptops);
export default router;
