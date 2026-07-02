import { Response } from 'express';
import slugify from 'slugify';
import { BookStatus, Role } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import { param } from '../lib/params';

export async function listBooks(req: AuthRequest, res: Response) {
  const { page = 1, limit = 12, search, categoryId, minPrice, maxPrice, status } = req.query as Record<string, string>;
  const skip = (Number(page) - 1) * Number(limit);

  const where: Record<string, unknown> = {};

  if (req.user?.role === Role.VENDOR) {
    where.vendorId = req.user.userId;
    if (status) where.status = status;
  } else if (req.user?.role === Role.ADMIN) {
    if (status) where.status = status;
  } else {
    where.status = BookStatus.PUBLISHED;
  }

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (categoryId) where.categoryId = categoryId;
  if (minPrice || maxPrice) {
    where.price = {
      ...(minPrice && { gte: Number(minPrice) }),
      ...(maxPrice && { lte: Number(maxPrice) }),
    };
  }

  const [books, total] = await Promise.all([
    prisma.book.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        vendor: { select: { id: true, name: true, vendorProfile: { select: { storeName: true } } } },
        files: { select: { format: true } },
        _count: { select: { orderItems: true } },
      },
    }),
    prisma.book.count({ where }),
  ]);

  res.json({
    books,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)),
    },
  });
}

export async function getBook(req: AuthRequest, res: Response) {
  const { slug } = req.params;
  const bookSlug = param(slug);

  const book = await prisma.book.findUnique({
    where: { slug: bookSlug },
    include: {
      category: true,
      vendor: { select: { id: true, name: true, vendorProfile: { select: { storeName: true } } } },
      files: { select: { id: true, format: true, fileSize: true } },
    },
  });

  if (!book) {
    return res.status(404).json({ error: 'Libro no encontrado' });
  }

  const isOwner = req.user?.userId === book.vendorId;
  const isAdmin = req.user?.role === Role.ADMIN;

  if (book.status !== BookStatus.PUBLISHED && !isOwner && !isAdmin) {
    return res.status(404).json({ error: 'Libro no encontrado' });
  }

  res.json({ book });
}

export async function createBook(req: AuthRequest, res: Response) {
  const vendor = await prisma.vendorProfile.findUnique({
    where: { userId: req.user!.userId },
  });

  if (!vendor?.isApproved) {
    return res.status(403).json({ error: 'Tu perfil de vendedor debe estar aprobado' });
  }

  const { title, description, price, categoryId, coverUrl } = req.body;
  const slug = slugify(title, { lower: true, strict: true });

  const existing = await prisma.book.findUnique({ where: { slug } });
  if (existing) {
    return res.status(409).json({ error: 'Ya existe un libro con ese título' });
  }

  const book = await prisma.book.create({
    data: {
      title,
      slug,
      description,
      price,
      categoryId,
      coverUrl,
      vendorId: req.user!.userId,
      status: BookStatus.DRAFT,
    },
    include: { category: true, files: true },
  });

  res.status(201).json({ book });
}

export async function updateBook(req: AuthRequest, res: Response) {
  const id = param(req.params.id);
  const book = await prisma.book.findUnique({ where: { id } });

  if (!book) {
    return res.status(404).json({ error: 'Libro no encontrado' });
  }

  const isOwner = book.vendorId === req.user!.userId;
  const isAdmin = req.user!.role === Role.ADMIN;

  if (!isOwner && !isAdmin) {
    return res.status(403).json({ error: 'Acceso denegado' });
  }

  const { title, description, price, categoryId, coverUrl } = req.body;
  const data: Record<string, unknown> = {};
  if (title) {
    data.title = title;
    data.slug = slugify(title, { lower: true, strict: true });
  }
  if (description) data.description = description;
  if (price !== undefined) data.price = price;
  if (categoryId) data.categoryId = categoryId;
  if (coverUrl !== undefined) data.coverUrl = coverUrl;

  const updated = await prisma.book.update({
    where: { id },
    data,
    include: { category: true, files: true },
  });

  res.json({ book: updated });
}

export async function deleteBook(req: AuthRequest, res: Response) {
  const id = param(req.params.id);
  const book = await prisma.book.findUnique({ where: { id } });

  if (!book) {
    return res.status(404).json({ error: 'Libro no encontrado' });
  }

  if (book.vendorId !== req.user!.userId && req.user!.role !== Role.ADMIN) {
    return res.status(403).json({ error: 'Acceso denegado' });
  }

  await prisma.book.delete({ where: { id } });
  res.json({ message: 'Libro eliminado' });
}

export async function submitForReview(req: AuthRequest, res: Response) {
  const id = param(req.params.id);
  const book = await prisma.book.findUnique({ where: { id } });

  if (!book || book.vendorId !== req.user!.userId) {
    return res.status(404).json({ error: 'Libro no encontrado' });
  }

  const files = await prisma.bookFile.count({ where: { bookId: id } });
  if (files === 0) {
    return res.status(400).json({ error: 'Debes subir al menos un archivo (PDF o EPUB)' });
  }

  const updated = await prisma.book.update({
    where: { id },
    data: { status: BookStatus.PENDING },
    include: { category: true, files: true },
  });

  res.json({ book: updated });
}

export async function moderateBook(req: AuthRequest, res: Response) {
  const id = param(req.params.id);
  const { status } = req.body;

  const book = await prisma.book.findUnique({ where: { id } });
  if (!book) {
    return res.status(404).json({ error: 'Libro no encontrado' });
  }

  const newStatus = status === 'PUBLISHED' ? BookStatus.PUBLISHED : BookStatus.REJECTED;

  const updated = await prisma.book.update({
    where: { id },
    data: { status: newStatus },
    include: { category: true, vendor: { select: { name: true, email: true } } },
  });

  res.json({ book: updated });
}

export async function listPendingBooks(_req: AuthRequest, res: Response) {
  const books = await prisma.book.findMany({
    where: { status: BookStatus.PENDING },
    include: {
      category: true,
      vendor: { select: { name: true, email: true, vendorProfile: { select: { storeName: true } } } },
      files: true,
    },
    orderBy: { createdAt: 'asc' },
  });

  res.json({ books });
}
