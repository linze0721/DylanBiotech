import { Router } from 'express';

// Import Routes
import authRoutes from '../../auth/auth.routes';
import userRoutes from '../../users/user.routes';
import productRoutes from '../../products/product.routes';
import categoryRoutes from '../../categories/category.routes';
import adminRoutes from '../../admin/admin.routes';
import tagCategoryRoutes from '../../tag-categories/tag-category.routes';
import orderRoutes from '../../orders/order.routes';
import couponRoutes from '../../promotions/coupon.routes';
import inventoryRoutes from '../../inventory/inventory.routes';
import analyticsRoutes from '../../analytics/analytics.routes';
import settingsRoutes from '../../settings/settings.routes';
import paymentRoutes from '../../payments/payment.routes';
import reviewRoutes from '../../reviews/review.routes';
import searchRoutes from '../../search/search.routes';
import layoutRoutes from '../../layout/layout.routes';
import uploadRoutes from '../../upload/upload.routes';
import healthRoutes from '../health.routes';
import adminRoleRoutes from '../../admin/admin-role.routes';
import auditRoutes from '../../audit/audit.routes';
import communicationRoutes from '../../communications/communication.routes';

const router = Router();

// Define Routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/tag-categories', tagCategoryRoutes);
router.use('/orders', orderRoutes);
router.use('/coupons', couponRoutes);
router.use('/admin/roles', adminRoleRoutes);
router.use('/admin', adminRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/settings', settingsRoutes);
router.use('/payment', paymentRoutes);
router.use('/reviews', reviewRoutes);
router.use('/search', searchRoutes);
router.use('/layout', layoutRoutes);
router.use('/upload', uploadRoutes);
router.use('/health', healthRoutes);
router.use('/audit', auditRoutes);
router.use('/communications', communicationRoutes);

export default router;
