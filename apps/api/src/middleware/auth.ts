import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import {
  verifyAccessToken,
  verifyRefreshToken,
  signAccessToken,
  signRefreshToken,
  COOKIE_OPTIONS,
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  TokenPayload,
} from '../lib/jwt';

export interface AuthRequest extends Request {
  user?: TokenPayload;
}

export async function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const accessToken = req.cookies[ACCESS_COOKIE];
  const refreshToken = req.cookies[REFRESH_COOKIE];

  if (!accessToken && !refreshToken) {
    return res.status(401).json({ error: 'No autenticado' });
  }

  if (accessToken) {
    try {
      req.user = verifyAccessToken(accessToken);
      return next();
    } catch {
      // Access token expired, try refresh
    }
  }

  if (refreshToken) {
    try {
      const payload = verifyRefreshToken(refreshToken);
      const newAccess = signAccessToken(payload);
      const newRefresh = signRefreshToken(payload);

      res.cookie(ACCESS_COOKIE, newAccess, { ...COOKIE_OPTIONS, maxAge: 15 * 60 * 1000 });
      res.cookie(REFRESH_COOKIE, newRefresh, { ...COOKIE_OPTIONS, maxAge: 7 * 24 * 60 * 60 * 1000 });

      req.user = payload;
      return next();
    } catch {
      res.clearCookie(ACCESS_COOKIE, COOKIE_OPTIONS);
      res.clearCookie(REFRESH_COOKIE, COOKIE_OPTIONS);
      return res.status(401).json({ error: 'Sesión expirada' });
    }
  }

  return res.status(401).json({ error: 'No autenticado' });
}

export function optionalAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const accessToken = req.cookies[ACCESS_COOKIE];
  if (accessToken) {
    try {
      req.user = verifyAccessToken(accessToken);
    } catch {
      // ignore
    }
  }
  next();
}

export function requireRole(...roles: Role[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'No autenticado' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Acceso denegado' });
    }
    next();
  };
}
