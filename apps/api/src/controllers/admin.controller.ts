import { Response } from 'express';
import { Role } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import { param } from '../lib/params';

export async function listUsers(req: AuthRequest, res: Response) {
  const { page = 1, limit = 10, search, role } = req.query as Record<string, string>;
  const skip = (Number(page) - 1) * Number(limit);

  const where: Record<string, unknown> = {};
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (role) where.role = role;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
        vendorProfile: { select: { storeName: true, isApproved: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  res.json({
    users,
    pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
  });
}

export async function updateUser(req: AuthRequest, res: Response) {
  const id = param(req.params.id);
  const { name, role } = req.body;

  const user = await prisma.user.update({
    where: { id },
    data: { ...(name && { name }), ...(role && { role }) },
    select: { id: true, email: true, name: true, role: true, avatarUrl: true },
  });

  res.json({ user });
}

export async function approveVendor(req: AuthRequest, res: Response) {
  const id = param(req.params.id);
  const { isApproved } = req.body;

  const profile = await prisma.vendorProfile.findUnique({ where: { userId: id } });
  if (!profile) {
    return res.status(404).json({ error: 'Perfil de vendedor no encontrado' });
  }

  const updated = await prisma.vendorProfile.update({
    where: { userId: id },
    data: { isApproved },
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  res.json({ vendorProfile: updated });
}

export async function listVendors(req: AuthRequest, res: Response) {
  const { page = 1, limit = 10, search, approved } = req.query as Record<string, string>;
  const skip = (Number(page) - 1) * Number(limit);

  const where: Record<string, unknown> = {};
  if (approved !== undefined) where.isApproved = approved === 'true';
  if (search) {
    where.OR = [
      { storeName: { contains: search, mode: 'insensitive' } },
      { user: { name: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [vendors, total] = await Promise.all([
    prisma.vendorProfile.findMany({
      where,
      skip,
      take: Number(limit),
      include: { user: { select: { id: true, email: true, name: true, createdAt: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.vendorProfile.count({ where }),
  ]);

  res.json({
    vendors,
    pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
  });
}

export async function getStats(_req: AuthRequest, res: Response) {
  const [users, books, orders, revenue] = await Promise.all([
    prisma.user.count(),
    prisma.book.count({ where: { status: 'PUBLISHED' } }),
    prisma.order.count({ where: { status: 'PAID' } }),
    prisma.order.aggregate({ where: { status: 'PAID' }, _sum: { total: true } }),
  ]);

  const pendingBooks = await prisma.book.count({ where: { status: 'PENDING' } });
  const pendingVendors = await prisma.vendorProfile.count({ where: { isApproved: false } });

  res.json({
    stats: {
      totalUsers: users,
      publishedBooks: books,
      paidOrders: orders,
      totalRevenue: Number(revenue._sum.total || 0),
      pendingBooks,
      pendingVendors,
    },
  });
}

export async function updateVendorProfile(req: AuthRequest, res: Response) {
  const { storeName, description } = req.body;

  const profile = await prisma.vendorProfile.upsert({
    where: { userId: req.user!.userId },
    update: { storeName, description },
    create: { userId: req.user!.userId, storeName, description },
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  res.json({ vendorProfile: profile });
}

export async function getVendorSales(req: AuthRequest, res: Response) {
  const books = await prisma.book.findMany({
    where: { vendorId: req.user!.userId },
    select: { id: true },
  });

  const bookIds = books.map((b) => b.id);

  const sales = await prisma.orderItem.findMany({
    where: { bookId: { in: bookIds }, order: { status: 'PAID' } },
    include: {
      book: { select: { title: true, slug: true } },
      order: { select: { id: true, createdAt: true, buyer: { select: { name: true } } } },
    },
    orderBy: { order: { createdAt: 'desc' } },
  });

  const totalRevenue = sales.reduce((sum, s) => sum + Number(s.price), 0);

  res.json({ sales, totalRevenue });
}
