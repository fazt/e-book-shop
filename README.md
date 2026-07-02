# E-book Shop

Tienda de e-books digitales full-stack: catálogo público, carrito, checkout con Stripe, biblioteca personal y paneles para compradores, vendedores y administradores.

**Demo en producción:** https://web-production-e8ba66.up.railway.app

## Características

- Catálogo con búsqueda, filtros por categoría y detalle de libro
- Carrito de compras y checkout (Stripe en producción, mock en local sin credenciales)
- Autenticación con JWT en cookies httpOnly
- Roles: **BUYER**, **VENDOR** y **ADMIN**
- Panel de vendedor: gestión de libros, ventas y tienda
- Panel de admin: usuarios, moderación, categorías y órdenes
- Biblioteca personal con descarga de PDF/EPUB
- Tema claro/oscuro
- Integraciones opcionales: Stripe, Resend, Cloudinary

## Stack

| Capa | Tecnología |
|------|------------|
| Frontend | Next.js 15, React 19, Tailwind CSS, Radix UI |
| Backend | Express, Prisma, PostgreSQL |
| Pagos | Stripe Checkout |
| Archivos | Cloudinary |
| Email | Resend |

## Estructura del monorepo

```
e-book-shop/
├── apps/
│   ├── api/              # API REST (puerto 4000)
│   └── web/              # Frontend Next.js (puerto 3000)
├── testsprite-plans/     # Planes E2E para TestSprite CLI
├── docker-compose.yml    # PostgreSQL 16 local
└── package.json          # npm workspaces
```

## Requisitos

- Node.js 20+
- Docker (PostgreSQL local)
- npm

## Inicio rápido

```bash
# 1. Clonar e instalar
git clone https://github.com/fazt/e-book-shop.git
cd e-book-shop
npm install

# 2. Variables de entorno
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local

# 3. Base de datos
docker compose up -d
npm run db:migrate
npm run db:seed

# 4. Desarrollo (API :4000 + Web :3000)
npm run dev
```

Abre http://localhost:3000

## Usuarios de prueba

| Email | Rol | Contraseña |
|-------|-----|------------|
| admin@demo.com | ADMIN | password123 |
| vendor@demo.com | VENDOR | password123 |
| buyer@demo.com | BUYER | password123 |

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | API + Web en paralelo |
| `npm run build` | Build de producción |
| `npm run db:migrate` | Migraciones Prisma |
| `npm run db:seed` | Datos demo |
| `npm run db:generate` | Regenerar cliente Prisma |

## Variables de entorno

Copia `.env.example` y configura según necesidad:

| Variable | Servicio | Descripción |
|----------|----------|-------------|
| `DATABASE_URL` | API | PostgreSQL |
| `JWT_SECRET` / `JWT_REFRESH_SECRET` | API | Tokens de sesión |
| `FRONTEND_URL` | API | Origen CORS y redirects |
| `STRIPE_SECRET_KEY` | API | Pagos (mock si no está configurado) |
| `RESEND_API_KEY` | API | Emails transaccionales |
| `CLOUDINARY_*` | API | Portadas y archivos |
| `NEXT_PUBLIC_API_URL` | Web | URL de la API (`/backend` en producción con proxy) |
| `API_PROXY_TARGET` | Web | Destino del rewrite `/backend/*` |

## Despliegue (Railway)

El proyecto está preparado para desplegarse como dos servicios:

1. **api** — Express + Prisma (`apps/api`)
2. **web** — Next.js (`apps/web`)

Variables clave en producción:

```bash
# Web
NEXT_PUBLIC_API_URL=/backend
API_PROXY_TARGET=https://<tu-api>.up.railway.app

# API
FRONTEND_URL=https://<tu-web>.up.railway.app
DATABASE_URL=${{Postgres.DATABASE_URL}}
```

## Testing E2E (TestSprite)

Suite de 16 tests frontend contra el despliegue en Railway.

```bash
# Requisitos: testsprite CLI instalado y autenticado
testsprite test list --project <projectId>
testsprite test run <testId> --target-url https://web-production-e8ba66.up.railway.app --wait
```

Los planes están en `testsprite-plans/` y la config del proyecto en `.testsprite/config.json`.

## API principal

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/auth/login` | Iniciar sesión |
| `POST` | `/auth/register` | Registro |
| `GET` | `/books` | Listar libros |
| `GET` | `/books/:slug` | Detalle de libro |
| `POST` | `/orders/checkout` | Crear sesión de pago |
| `GET` | `/library` | Biblioteca del usuario |
| `GET` | `/admin/stats` | Estadísticas (admin) |

## Licencia

MIT
