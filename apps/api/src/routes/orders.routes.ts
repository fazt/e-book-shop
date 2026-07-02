import { Router } from 'express';
import { validate } from '../middleware/validate';
import { authMiddleware, requireRole } from '../middleware/auth';
import { checkoutSchema } from '../lib/schemas';
import * as orders from '../controllers/orders.controller';
import { Role } from '@prisma/client';

const router = Router();

router.post('/checkout', authMiddleware, requireRole(Role.BUYER, Role.ADMIN), validate(checkoutSchema), orders.checkout);
router.get('/', authMiddleware, orders.listOrders);
router.get('/:id', authMiddleware, orders.getOrder);

export default router;
