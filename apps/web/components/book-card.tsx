import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import type { Book } from "@/lib/api";

interface BookCardProps {
  book: Book;
  onAddToCart?: (book: Book) => void;
}

export function BookCard({ book, onAddToCart }: BookCardProps) {
  return (
    <Card className="group overflow-hidden flex flex-col h-full folio-surface border-border/60 hover:border-primary/25 hover:shadow-md transition-all duration-200">
      <Link href={`/books/${book.slug}`} className="focus-ring block rounded-t-xl">
        <div className="relative aspect-[3/4] bg-muted overflow-hidden">
          {book.coverUrl ? (
            <Image
              src={book.coverUrl}
              alt={book.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transform-none"
              sizes="(max-width: 768px) 50vw, 25vw"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
              Sin portada
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity motion-reduce:opacity-0" />
        </div>
      </Link>
      <CardContent className="flex-1 p-4">
        {book.category?.name && (
          <Badge variant="secondary" className="mb-2 font-mono text-[10px] uppercase tracking-wide">
            {book.category.name}
          </Badge>
        )}
        <Link href={`/books/${book.slug}`} className="focus-ring rounded-sm">
          <h3 className="font-display font-semibold line-clamp-2 group-hover:text-primary transition-colors">
            {book.title}
          </h3>
        </Link>
        <p className="text-sm text-muted-foreground line-clamp-2 mt-1.5 leading-relaxed">
          {book.description}
        </p>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex items-center justify-between gap-2">
        <span className="font-mono font-semibold text-base">{formatPrice(book.price)}</span>
        {onAddToCart && (
          <Button size="sm" onClick={() => onAddToCart(book)} className="focus-ring">
            Agregar
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
