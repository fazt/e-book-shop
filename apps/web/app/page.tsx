import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BookCard } from "@/components/book-card";
import { api, type Book } from "@/lib/api";
import { ArrowRight, BookMarked, Download, ShieldCheck } from "lucide-react";

async function getFeaturedBooks(): Promise<Book[]> {
  try {
    const data = await api<{ books: Book[] }>("/books?limit=4");
    return data.books;
  } catch {
    return [];
  }
}

const valueProps = [
  {
    icon: BookMarked,
    title: "Catálogo curado",
    desc: "Ficción, tecnología, negocios y más — seleccionado para lectores exigentes.",
  },
  {
    icon: Download,
    title: "Listo en segundos",
    desc: "Compra y descarga en PDF o EPUB. Sin esperas, sin envíos.",
  },
  {
    icon: ShieldCheck,
    title: "Pago protegido",
    desc: "Transacciones seguras con Stripe. Tu biblioteca queda guardada en tu cuenta.",
  },
];

export default async function HomePage() {
  const books = await getFeaturedBooks();

  return (
    <div className="overflow-hidden">
      {/* Hero — asymmetric bookshelf spine + editorial thesis */}
      <section className="relative border-b border-border/60">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-[6px_1fr] gap-0 min-h-[min(85vh,720px)]">
            <div
              className="spine-strip hidden lg:block rounded-full my-12"
              aria-hidden="true"
            />
            <div className="flex flex-col justify-center py-16 lg:py-24 lg:pl-12">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground mb-6 motion-safe:animate-fade-up">
                Librería digital
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] text-balance mb-6 motion-safe:animate-fade-up [animation-delay:80ms]">
                Abre un libro.
                <span className="block text-primary mt-1">Sin salir de la pantalla.</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-xl mb-10 leading-relaxed motion-safe:animate-fade-up [animation-delay:160ms]">
                E-books en PDF y EPUB, listos al pagar. Lee donde quieras — tu biblioteca viaja contigo.
              </p>
              <div className="flex flex-wrap gap-3 motion-safe:animate-fade-up [animation-delay:240ms]">
                <Link href="/books">
                  <Button size="lg" className="gap-2 focus-ring">
                    Explorar catálogo
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="lg" variant="outline" className="focus-ring">
                    Crear cuenta gratis
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
        {/* Mobile spine accent */}
        <div className="h-1 spine-strip lg:hidden" aria-hidden="true" />
      </section>

      {/* Value props */}
      <section className="py-20 container mx-auto px-4">
        <div className="max-w-2xl mb-12">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold mb-3">
            Lectura inmediata, sin complicaciones
          </h2>
          <p className="text-muted-foreground">
            Compras una vez, descargas cuando quieras. Así de simple.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {valueProps.map((item) => (
            <article
              key={item.title}
              className="folio-surface rounded-xl p-6 hover:border-primary/30 transition-colors"
            >
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary mb-4">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-semibold mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Featured books */}
      {books.length > 0 && (
        <section className="py-20 bg-muted/40 border-y border-border/60">
          <div className="container mx-auto px-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground mb-2">
                  Selección editorial
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                  Libros destacados
                </h2>
              </div>
              <Link href="/books">
                <Button variant="outline" className="gap-2 focus-ring shrink-0">
                  Ver catálogo completo
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {books.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Vendor CTA */}
      <section className="py-20 container mx-auto px-4">
        <div className="folio-surface rounded-2xl p-8 sm:p-12 lg:flex lg:items-center lg:justify-between gap-8 relative overflow-hidden">
          <div
            className="absolute right-0 top-0 bottom-0 w-1 spine-strip hidden sm:block opacity-80"
            aria-hidden="true"
          />
          <div className="max-w-xl relative">
            <p className="font-mono text-xs uppercase tracking-[0.15em] text-amber mb-3">
              Para autores y editores
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold mb-4">
              Publica tus e-books y llega a nuevos lectores
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Sube tus títulos, fija el precio y vende en PDF o EPUB. Nosotros nos encargamos del pago y la entrega digital.
            </p>
          </div>
          <Link href="/register?vendor=true" className="shrink-0 mt-6 lg:mt-0 relative">
            <Button size="lg" className="gap-2 focus-ring w-full sm:w-auto">
              Empezar a vender
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
