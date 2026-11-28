import { Router } from 'express';
import { listRentals } from '../controllers/rentalController.js';
const router = Router();
router.get('/', listRentals);
export default router;
