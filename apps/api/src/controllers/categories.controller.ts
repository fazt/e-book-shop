import { Response } from 'express';
import slugify from 'slugify';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import { param } from '../lib/params';

export async function listCategories(_req: AuthRequest, res: Response) {
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { books: true } } },
  });
  res.json({ categories });
}

export async function createCategory(req: AuthRequest, res: Response) {
  const { name } = req.body;
  const slug = slugify(name, { lower: true, strict: true });

  const existing = await prisma.category.findFirst({
    where: { OR: [{ name }, { slug }] },
  });
  if (existing) {
    return res.status(409).json({ error: 'La categoría ya existe' });
  }

  const category = await prisma.category.create({ data: { name, slug } });
  res.status(201).json({ category });
}

export async function updateCategory(req: AuthRequest, res: Response) {
  const id = param(req.params.id);
  const { name } = req.body;
  const slug = slugify(name, { lower: true, strict: true });

  const category = await prisma.category.update({
    where: { id },
    data: { name, slug },
  });

  res.json({ category });
}

export async function deleteCategory(req: AuthRequest, res: Response) {
  const id = param(req.params.id);

  const bookCount = await prisma.book.count({ where: { categoryId: id } });
  if (bookCount > 0) {
    return res.status(400).json({ error: 'No se puede eliminar una categoría con libros asociados' });
  }

  await prisma.category.delete({ where: { id } });
  res.json({ message: 'Categoría eliminada' });
}
