import { Response } from 'express';
import { OrderStatus, BookStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import { createCheckoutSession } from '../services/stripe';
import { sendPurchaseConfirmationEmail } from '../services/resend';
import { param } from '../lib/params';

export async function checkout(req: AuthRequest, res: Response) {
  const { bookIds } = req.body;

  const books = await prisma.book.findMany({
    where: { id: { in: bookIds }, status: BookStatus.PUBLISHED },
    include: { files: true },
  });

  if (books.length !== bookIds.length) {
    return res.status(400).json({ error: 'Algunos libros no están disponibles' });
  }

  const owned = await prisma.userLibrary.findMany({
    where: { userId: req.user!.userId, bookId: { in: bookIds } },
  });
  if (owned.length > 0) {
    return res.status(400).json({ error: 'Ya posees algunos de estos libros' });
  }

  const total = books.reduce((sum, b) => sum + Number(b.price), 0);

  const order = await prisma.order.create({
    data: {
      buyerId: req.user!.userId,
      total,
      status: OrderStatus.PENDING,
      items: {
        create: books.map((b) => ({
          bookId: b.id,
          price: b.price,
        })),
      },
    },
    include: { items: { include: { book: true } } },
  });

  const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });

  const checkoutUrl = await createCheckoutSession(
    books.map((b) => ({
      bookId: b.id,
      title: b.title,
      price: Number(b.price),
      coverUrl: b.coverUrl,
    })),
    order.id,
    user!.email
  );

  if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY === 'sk_test_...') {
    await fulfillOrder(order.id);
  }

  res.json({ checkoutUrl, orderId: order.id });
}

export async function fulfillOrder(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: { include: { book: true } },
      buyer: true,
    },
  });

  if (!order || order.status === OrderStatus.PAID) return;

  await prisma.$transaction([
    prisma.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.PAID },
    }),
    ...order.items.map((item) =>
      prisma.userLibrary.create({
        data: {
          userId: order.buyerId,
          bookId: item.bookId,
          orderId: order.id,
        },
      })
    ),
  ]);

  await sendPurchaseConfirmationEmail(
    order.buyer.email,
    order.buyer.name,
    order.id,
    order.items.map((i) => i.book.title)
  );
}

export async function listOrders(req: AuthRequest, res: Response) {
  const { page = 1, limit = 10 } = req.query as Record<string, string>;
  const skip = (Number(page) - 1) * Number(limit);

  const isAdmin = req.user!.role === 'ADMIN';
  const where = isAdmin ? {} : { buyerId: req.user!.userId };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        items: { include: { book: { select: { id: true, title: true, slug: true, coverUrl: true } } } },
        buyer: isAdmin ? { select: { id: true, name: true, email: true } } : false,
      },
    }),
    prisma.order.count({ where }),
  ]);

  res.json({
    orders,
    pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
  });
}

export async function getOrder(req: AuthRequest, res: Response) {
  const id = param(req.params.id);
  const isAdmin = req.user!.role === 'ADMIN';

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: { include: { book: true } },
      buyer: isAdmin ? { select: { id: true, name: true, email: true } } : false,
    },
  });

  if (!order) {
    return res.status(404).json({ error: 'Pedido no encontrado' });
  }

  if (!isAdmin && order.buyerId !== req.user!.userId) {
    return res.status(403).json({ error: 'Acceso denegado' });
  }

  res.json({ order });
}

export async function listLibrary(req: AuthRequest, res: Response) {
  const library = await prisma.userLibrary.findMany({
    where: { userId: req.user!.userId },
    include: {
      book: {
        include: {
          category: true,
          files: { select: { id: true, format: true, fileSize: true } },
        },
      },
      order: { select: { id: true, createdAt: true } },
    },
    orderBy: { purchasedAt: 'desc' },
  });

  res.json({ library });
}

export async function downloadBook(req: AuthRequest, res: Response) {
  const bookId = param(req.params.bookId);
  const { format } = req.query as { format?: string };

  const entry = await prisma.userLibrary.findUnique({
    where: { userId_bookId: { userId: req.user!.userId, bookId } },
    include: { book: { include: { files: true } } },
  });

  if (!entry) {
    return res.status(403).json({ error: 'No tienes acceso a este libro' });
  }

  const fileFormat = format?.toUpperCase() || 'PDF';
  const file = entry.book.files.find((f: { format: string }) => f.format === fileFormat);

  if (!file) {
    return res.status(404).json({ error: `Formato ${fileFormat} no disponible` });
  }

  const { getSignedDownloadUrl } = await import('../services/cloudinary');
  const downloadUrl = getSignedDownloadUrl(file.cloudinaryPublicId, 300);

  res.json({ downloadUrl, format: file.format, expiresIn: 300 });
}
