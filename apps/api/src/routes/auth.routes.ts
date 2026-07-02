import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { validate } from '../middleware/validate';
import { authMiddleware } from '../middleware/auth';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
  changePasswordSchema,
} from '../lib/schemas';
import * as auth from '../controllers/auth.controller';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Demasiados intentos, intenta más tarde' },
});

router.post('/register', authLimiter, validate(registerSchema), auth.register);
router.post('/login', authLimiter, validate(loginSchema), auth.login);
router.post('/logout', auth.logout);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), auth.forgotPassword);
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), auth.resetPassword);
router.get('/me', authMiddleware, auth.me);
router.put('/profile', authMiddleware, validate(updateProfileSchema), auth.updateProfile);
router.put('/change-password', authMiddleware, validate(changePasswordSchema), auth.changePassword);
router.post('/avatar', authMiddleware, upload.single('avatar'), auth.updateAvatar);

export default router;
