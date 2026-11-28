import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import staffRoutes from './routes/staffRoutes.js';
import laptopRoutes from './routes/laptopRoutes.js';
import rentalRoutes from './routes/rentalRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import maintenanceRoutes from './routes/maintenanceRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import { ensureDemoUsers } from './controllers/authController.js';
import { ensureDemoLaptops } from './controllers/laptopController.js';

const app = express();
app.use(cors());
app.use(express.json());
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/laptops', laptopRoutes);
app.use('/api/rentals', rentalRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/categories', categoryRoutes);

const port = process.env.PORT || 5000;
ensureDemoUsers()
  .then(() => ensureDemoLaptops())
  .then(() => app.listen(port, () => console.log(`API listening on port ${port}`)))
  .catch((error) => { console.error('Database initialization failed:', error.message); process.exit(1); });
