import { Router } from 'express';
import { login, register, listRoles } from '../controllers/authController.js';
const router = Router();
router.post('/login', login);
router.post('/register', register);
router.get('/roles', listRoles);
export default router;
