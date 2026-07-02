import { Response } from 'express';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { Role } from '@prisma/client';
import { prisma } from '../lib/prisma';
import {
  signAccessToken,
  signRefreshToken,
  COOKIE_OPTIONS,
  ACCESS_COOKIE,
  REFRESH_COOKIE,
} from '../lib/jwt';
import { sendWelcomeEmail, sendResetPasswordEmail } from '../services/resend';
import { AuthRequest } from '../middleware/auth';

function setAuthCookies(res: Response, user: { id: string; email: string; role: Role }) {
  const payload = { userId: user.id, email: user.email, role: user.role };
  const access = signAccessToken(payload);
  const refresh = signRefreshToken(payload);
  res.cookie(ACCESS_COOKIE, access, { ...COOKIE_OPTIONS, maxAge: 15 * 60 * 1000 });
  res.cookie(REFRESH_COOKIE, refresh, { ...COOKIE_OPTIONS, maxAge: 7 * 24 * 60 * 60 * 1000 });
}

export async function register(req: AuthRequest, res: Response) {
  const { email, password, name, role, storeName, storeDescription } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ error: 'El email ya está registrado' });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const userRole = role === Role.VENDOR ? Role.VENDOR : Role.BUYER;

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name,
      role: userRole,
      ...(userRole === Role.VENDOR && storeName
        ? {
            vendorProfile: {
              create: {
                storeName,
                description: storeDescription,
                isApproved: false,
              },
            },
          }
        : {}),
    },
    select: { id: true, email: true, name: true, role: true, avatarUrl: true },
  });

  setAuthCookies(res, user);
  await sendWelcomeEmail(user.email, user.name);

  res.status(201).json({ user });
}

export async function login(req: AuthRequest, res: Response) {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({
    where: { email },
    include: { vendorProfile: true },
  });

  if (!user) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }

  setAuthCookies(res, user);

  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatarUrl: user.avatarUrl,
      vendorProfile: user.vendorProfile,
    },
  });
}

export function logout(_req: AuthRequest, res: Response) {
  res.clearCookie(ACCESS_COOKIE, COOKIE_OPTIONS);
  res.clearCookie(REFRESH_COOKIE, COOKIE_OPTIONS);
  res.json({ message: 'Sesión cerrada' });
}

export async function me(req: AuthRequest, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      avatarUrl: true,
      vendorProfile: true,
      createdAt: true,
    },
  });

  if (!user) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }

  res.json({ user });
}

export async function forgotPassword(req: AuthRequest, res: Response) {
  const { email } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.json({ message: 'Si el email existe, recibirás un enlace de recuperación' });
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetExpires = new Date(Date.now() + 60 * 60 * 1000);

  await prisma.user.update({
    where: { id: user.id },
    data: { resetToken, resetExpires },
  });

  await sendResetPasswordEmail(user.email, resetToken);

  res.json({ message: 'Si el email existe, recibirás un enlace de recuperación' });
}

export async function resetPassword(req: AuthRequest, res: Response) {
  const { token, password } = req.body;

  const user = await prisma.user.findFirst({
    where: {
      resetToken: token,
      resetExpires: { gt: new Date() },
    },
  });

  if (!user) {
    return res.status(400).json({ error: 'Token inválido o expirado' });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, resetToken: null, resetExpires: null },
  });

  res.json({ message: 'Contraseña actualizada correctamente' });
}

export async function updateProfile(req: AuthRequest, res: Response) {
  const { name, email } = req.body;

  if (email) {
    const existing = await prisma.user.findFirst({
      where: { email, NOT: { id: req.user!.userId } },
    });
    if (existing) {
      return res.status(409).json({ error: 'El email ya está en uso' });
    }
  }

  const user = await prisma.user.update({
    where: { id: req.user!.userId },
    data: { ...(name && { name }), ...(email && { email }) },
    select: { id: true, email: true, name: true, role: true, avatarUrl: true },
  });

  res.json({ user });
}

export async function changePassword(req: AuthRequest, res: Response) {
  const { currentPassword, newPassword } = req.body;

  const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
  if (!user) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) {
    return res.status(400).json({ error: 'Contraseña actual incorrecta' });
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });

  res.json({ message: 'Contraseña actualizada' });
}

export async function updateAvatar(req: AuthRequest, res: Response) {
  if (!req.file) {
    return res.status(400).json({ error: 'Archivo requerido' });
  }

  const { uploadAvatar } = await import('../services/cloudinary');
  const avatarUrl = await uploadAvatar(req.file.buffer, req.user!.userId);

  const user = await prisma.user.update({
    where: { id: req.user!.userId },
    data: { avatarUrl },
    select: { id: true, email: true, name: true, role: true, avatarUrl: true },
  });

  res.json({ user });
}
