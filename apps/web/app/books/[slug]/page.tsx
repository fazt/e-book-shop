"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api, type Book } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/utils";
import { ShoppingCart, ArrowLeft } from "lucide-react";

export default function BookDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  useEffect(() => {
    api<{ book: Book }>(`/books/${slug}`)
      .then((d) => setBook(d.book))
      .catch(() => router.push("/books"))
      .finally(() => setLoading(false));
  }, [slug, router]);

  const handleBuy = async () => {
    if (!book) return;
    try {
      await api<{ user: unknown }>("/auth/me");
      addItem(book);
      router.push("/cart");
    } catch {
      router.push(`/login?redirect=/books/${slug}`);
    }
  };

  if (loading) {
    return <div className="container mx-auto px-4 py-16 text-center">Cargando...</div>;
  }

  if (!book) return null;

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/books" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="h-4 w-4" /> Volver al catálogo
      </Link>

      <div className="grid md:grid-cols-2 gap-12">
        <div className="relative aspect-[3/4] bg-muted rounded-xl overflow-hidden">
          {book.coverUrl ? (
            <Image src={book.coverUrl} alt={book.title} fill className="object-cover" priority />
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">Sin portada</div>
          )}
        </div>

        <div>
          <Badge variant="secondary" className="mb-3">{book.category?.name}</Badge>
          <h1 className="text-4xl font-bold mb-4">{book.title}</h1>
          {book.vendor?.vendorProfile && (
            <p className="text-muted-foreground mb-4">
              Por {book.vendor.vendorProfile.storeName}
            </p>
          )}
          <p className="text-3xl font-bold text-primary mb-6">{formatPrice(book.price)}</p>
          <p className="text-muted-foreground leading-relaxed mb-8">{book.description}</p>

          {book.files && book.files.length > 0 && (
            <div className="flex gap-2 mb-6">
              {book.files.map((f) => (
                <Badge key={f.format} variant="outline">{f.format}</Badge>
              ))}
            </div>
          )}

          <Button size="lg" onClick={handleBuy} className="w-full sm:w-auto">
            <ShoppingCart className="h-4 w-4 mr-2" />
            Comprar ahora
          </Button>
        </div>
      </div>
    </div>
  );
}
