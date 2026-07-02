import { Response } from 'express';
import { FileFormat } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import { uploadCover, uploadEbook } from '../services/cloudinary';

export async function uploadCoverImage(req: AuthRequest, res: Response) {
  if (!req.file) {
    return res.status(400).json({ error: 'Archivo requerido' });
  }

  const url = await uploadCover(req.file.buffer, req.file.originalname);
  res.json({ url });
}

export async function uploadEbookFile(req: AuthRequest, res: Response) {
  if (!req.file) {
    return res.status(400).json({ error: 'Archivo requerido' });
  }

  const { bookId } = req.body;
  if (!bookId) {
    return res.status(400).json({ error: 'bookId requerido' });
  }

  const book = await prisma.book.findUnique({ where: { id: bookId } });
  if (!book) {
    return res.status(404).json({ error: 'Libro no encontrado' });
  }

  if (book.vendorId !== req.user!.userId && req.user!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Acceso denegado' });
  }

  const ext = req.file.originalname.split('.').pop()?.toLowerCase();
  if (!ext || !['pdf', 'epub'].includes(ext)) {
    return res.status(400).json({ error: 'Solo se permiten archivos PDF o EPUB' });
  }

  const format = ext.toUpperCase() as FileFormat;
  const result = await uploadEbook(req.file.buffer, req.file.originalname, ext as 'pdf' | 'epub');

  const file = await prisma.bookFile.upsert({
    where: { bookId_format: { bookId, format } },
    update: { cloudinaryPublicId: result.publicId, fileSize: result.fileSize },
    create: { bookId, format, cloudinaryPublicId: result.publicId, fileSize: result.fileSize },
  });

  res.json({ file });
}
