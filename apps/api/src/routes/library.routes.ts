import { Router } from 'express';
import { authMiddleware, requireRole } from '../middleware/auth';
import * as orders from '../controllers/orders.controller';
import { Role } from '@prisma/client';

const router = Router();

router.get('/', authMiddleware, requireRole(Role.BUYER, Role.ADMIN), orders.listLibrary);
router.get('/:bookId/download', authMiddleware, requireRole(Role.BUYER, Role.ADMIN), orders.downloadBook);

export default router;
