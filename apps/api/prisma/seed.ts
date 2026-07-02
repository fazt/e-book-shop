import { PrismaClient, Role, BookStatus, FileFormat } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('password123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@demo.com' },
    update: {},
    create: {
      email: 'admin@demo.com',
      passwordHash,
      name: 'Administrador',
      role: Role.ADMIN,
    },
  });

  const vendor = await prisma.user.upsert({
    where: { email: 'vendor@demo.com' },
    update: {},
    create: {
      email: 'vendor@demo.com',
      passwordHash,
      name: 'Vendedor Demo',
      role: Role.VENDOR,
      vendorProfile: {
        create: {
          storeName: 'Librería Digital Demo',
          description: 'Los mejores e-books en español',
          isApproved: true,
        },
      },
    },
  });

  const buyer = await prisma.user.upsert({
    where: { email: 'buyer@demo.com' },
    update: {},
    create: {
      email: 'buyer@demo.com',
      passwordHash,
      name: 'Comprador Demo',
      role: Role.BUYER,
    },
  });

  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'ficcion' },
      update: {},
      create: { name: 'Ficción', slug: 'ficcion' },
    }),
    prisma.category.upsert({
      where: { slug: 'tecnologia' },
      update: {},
      create: { name: 'Tecnología', slug: 'tecnologia' },
    }),
    prisma.category.upsert({
      where: { slug: 'negocios' },
      update: {},
      create: { name: 'Negocios', slug: 'negocios' },
    }),
  ]);

  const books = [
    {
      title: 'El Arte de Programar',
      slug: 'el-arte-de-programar',
      description: 'Una guía completa para dominar el arte de la programación moderna.',
      price: 19.99,
      categoryId: categories[1].id,
      coverUrl: 'https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg',
    },
    {
      title: 'Negocios en la Era Digital',
      slug: 'negocios-en-la-era-digital',
      description: 'Estrategias para emprender y crecer en el mundo digital.',
      price: 24.99,
      categoryId: categories[2].id,
      coverUrl: 'https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg',
    },
    {
      title: 'Crónicas de un Mundo Nuevo',
      slug: 'cronicas-de-un-mundo-nuevo',
      description: 'Una novela de ciencia ficción que explora futuros posibles.',
      price: 14.99,
      categoryId: categories[0].id,
      coverUrl: 'https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg',
    },
  ];

  for (const book of books) {
    const created = await prisma.book.upsert({
      where: { slug: book.slug },
      update: {},
      create: {
        ...book,
        vendorId: vendor.id,
        status: BookStatus.PUBLISHED,
        files: {
          create: [
            {
              format: FileFormat.PDF,
              cloudinaryPublicId: `ebooks/demo-${book.slug}-pdf`,
              fileSize: 1024000,
            },
            {
              format: FileFormat.EPUB,
              cloudinaryPublicId: `ebooks/demo-${book.slug}-epub`,
              fileSize: 512000,
            },
          ],
        },
      },
    });
    console.log(`Created book: ${created.title}`);
  }

  console.log('Seed completed:');
  console.log(`  Admin: ${admin.email}`);
  console.log(`  Vendor: ${vendor.email}`);
  console.log(`  Buyer: ${buyer.email}`);
  console.log('  Password for all: password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
