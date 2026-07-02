import { Router } from 'express';
import multer from 'multer';
import { authMiddleware, requireRole } from '../middleware/auth';
import * as upload from '../controllers/upload.controller';
import { Role } from '@prisma/client';

const router = Router();
const uploadMw = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

router.post('/cover', authMiddleware, requireRole(Role.VENDOR, Role.ADMIN), uploadMw.single('file'), upload.uploadCoverImage);
router.post('/ebook', authMiddleware, requireRole(Role.VENDOR, Role.ADMIN), uploadMw.single('file'), upload.uploadEbookFile);

export default router;
