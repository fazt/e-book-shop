import { Router } from 'express';
import { validate } from '../middleware/validate';
import { authMiddleware, optionalAuth, requireRole } from '../middleware/auth';
import { bookSchema, bookUpdateSchema, bookStatusSchema } from '../lib/schemas';
import * as books from '../controllers/books.controller';
import { Role } from '@prisma/client';

const router = Router();

router.get('/', optionalAuth, books.listBooks);
router.get('/pending', authMiddleware, requireRole(Role.ADMIN), books.listPendingBooks);
router.get('/:slug', optionalAuth, books.getBook);
router.post('/', authMiddleware, requireRole(Role.VENDOR), validate(bookSchema), books.createBook);
router.put('/:id', authMiddleware, requireRole(Role.VENDOR, Role.ADMIN), validate(bookUpdateSchema), books.updateBook);
router.delete('/:id', authMiddleware, requireRole(Role.VENDOR, Role.ADMIN), books.deleteBook);
router.post('/:id/submit', authMiddleware, requireRole(Role.VENDOR), books.submitForReview);
router.put('/:id/moderate', authMiddleware, requireRole(Role.ADMIN), validate(bookStatusSchema), books.moderateBook);

export default router;
