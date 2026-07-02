import 'dotenv/config';
import { prisma } from '../src/lib/prisma';
import { fulfillOrder } from '../src/controllers/orders.controller';

async function main() {
  let buyer = await prisma.user.findFirst({ where: { role: 'BUYER' } });
  if (!buyer) throw new Error('Usuario comprador no encontrado');

  if (buyer.email !== 'fazt@faztweb.com') {
    buyer = await prisma.user.update({
      where: { id: buyer.id },
      data: { email: 'fazt@faztweb.com' },
    });
  }

  const owned = await prisma.userLibrary.findMany({
    where: { userId: buyer.id },
    select: { bookId: true },
  });
  const ownedIds = new Set(owned.map((o) => o.bookId));

  const book = await prisma.book.findFirst({
    where: {
      status: 'PUBLISHED',
      id: { notIn: [...ownedIds] },
    },
  });

  if (!book) {
    throw new Error('No hay libros disponibles para comprar');
  }

  const order = await prisma.order.create({
    data: {
      buyerId: buyer.id,
      total: book.price,
      status: 'PENDING',
      items: { create: [{ bookId: book.id, price: book.price }] },
    },
  });

  console.log(`Libro: ${book.title}`);
  console.log(`Orden: ${order.id}`);

  await fulfillOrder(order.id);

  const updated = await prisma.order.findUnique({ where: { id: order.id } });
  console.log(`Estado orden: ${updated?.status}`);
  console.log(`Email de confirmación enviado a: ${buyer.email}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
