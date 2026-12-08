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
import auditLogRoutes from './routes/auditLogRoutes.js';
import { ensureDemoUsers } from './controllers/authController.js';
import { ensureDemoLaptops } from './controllers/laptopController.js';
import { initializeDatabase } from './config/database.js';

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
app.use('/api/audit-logs', auditLogRoutes);

const port = process.env.PORT || 5000;
initializeDatabase()
  .then(() => ensureDemoUsers())
  .then(() => ensureDemoLaptops())
  .then(() => app.listen(port, () => console.log(`API listening on port ${port}`)))
  .catch((error) => {
    console.error('Database initialization failed:', error.message);
    console.error('Check MySQL is running and backend/.env contains the correct DB_HOST, DB_USER, DB_PASSWORD, and DB_NAME values.');
    process.exit(1);
  });
