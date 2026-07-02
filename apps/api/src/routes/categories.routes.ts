import { Router } from 'express';
import { validate } from '../middleware/validate';
import { authMiddleware, requireRole } from '../middleware/auth';
import { categorySchema } from '../lib/schemas';
import * as categories from '../controllers/categories.controller';
import { Role } from '@prisma/client';

const router = Router();

router.get('/', categories.listCategories);
router.post('/', authMiddleware, requireRole(Role.ADMIN), validate(categorySchema), categories.createCategory);
router.put('/:id', authMiddleware, requireRole(Role.ADMIN), validate(categorySchema), categories.updateCategory);
router.delete('/:id', authMiddleware, requireRole(Role.ADMIN), categories.deleteCategory);

export default router;
