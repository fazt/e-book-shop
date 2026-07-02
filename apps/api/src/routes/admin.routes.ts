import { Router } from 'express';
import { validate } from '../middleware/validate';
import { authMiddleware, requireRole } from '../middleware/auth';
import { updateUserSchema, vendorApprovalSchema, vendorProfileSchema } from '../lib/schemas';
import * as admin from '../controllers/admin.controller';
import { Role } from '@prisma/client';

const router = Router();

router.get('/stats', authMiddleware, requireRole(Role.ADMIN), admin.getStats);
router.get('/users', authMiddleware, requireRole(Role.ADMIN), admin.listUsers);
router.put('/users/:id', authMiddleware, requireRole(Role.ADMIN), validate(updateUserSchema), admin.updateUser);
router.get('/vendors', authMiddleware, requireRole(Role.ADMIN), admin.listVendors);
router.put('/vendors/:id/approve', authMiddleware, requireRole(Role.ADMIN), validate(vendorApprovalSchema), admin.approveVendor);
router.put('/vendor-profile', authMiddleware, requireRole(Role.VENDOR), validate(vendorProfileSchema), admin.updateVendorProfile);
router.get('/sales', authMiddleware, requireRole(Role.VENDOR), admin.getVendorSales);

export default router;
