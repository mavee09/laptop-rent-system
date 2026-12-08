import { Router } from 'express';
import { createRental, listRentals, returnRental } from '../controllers/rentalController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
const router = Router();
router.get('/', requireAuth, listRentals);
router.post('/', requireAuth, createRental);
router.post('/:id/return', requireAuth, returnRental);
export default router;
