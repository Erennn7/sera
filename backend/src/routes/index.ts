import { Router } from 'express';
import authRoutes from './auth';
import productRoutes from './products';
import serviceRoutes from './services';
import clientRoutes from './clients';
import salesRoutes from './sales';
import expenseRoutes from './expenses';
import analyticsRoutes from './analytics';

const router = Router();

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/services', serviceRoutes);
router.use('/clients', clientRoutes);
router.use('/sales', salesRoutes);
router.use('/expenses', expenseRoutes);
router.use('/analytics', analyticsRoutes);

export default router;
