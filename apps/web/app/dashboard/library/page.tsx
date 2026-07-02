"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { Download, Library, ArrowRight } from "lucide-react";

interface LibraryItem {
  id: string;
  purchasedAt: string;
  book: {
    id: string;
    title: string;
    slug: string;
    coverUrl?: string | null;
    category: { name: string };
    files: { format: string }[];
  };
}

export default function LibraryPage() {
  const [library, setLibrary] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<{ library: LibraryItem[] }>("/library")
      .then((d) => setLibrary(d.library))
      .catch(() => setLibrary([]))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (bookId: string, format: string) => {
    try {
      const data = await api<{ downloadUrl: string }>(`/library/${bookId}/download?format=${format}`);
      window.open(data.downloadUrl, "_blank");
    } catch {
      alert("Error al generar el enlace de descarga");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <p className="text-sm text-muted-foreground font-mono">Cargando biblioteca…</p>
      </div>
    );
  }

  return (
    <div>
      <header className="mb-8">
        <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground mb-2">
          Tus compras
        </p>
        <h1 className="font-display text-3xl font-semibold mb-2">Mi biblioteca</h1>
        <p className="text-muted-foreground">E-books listos para descargar cuando quieras</p>
      </header>

      {library.length === 0 ? (
        <div className="folio-surface rounded-2xl text-center py-16 px-6">
          <Library className="h-12 w-12 text-muted-foreground mx-auto mb-4" aria-hidden="true" />
          <p className="text-muted-foreground mb-6">Aún no tienes libros en tu biblioteca</p>
          <Link href="/books">
            <Button className="gap-2 focus-ring">
              Explorar catálogo
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {library.map((item) => (
            <Card key={item.id} className="folio-surface overflow-hidden">
              <CardContent className="p-4">
                <div className="relative aspect-[3/4] bg-muted rounded-lg overflow-hidden mb-4">
                  {item.book.coverUrl ? (
                    <Image src={item.book.coverUrl} alt={item.book.title} fill className="object-cover" sizes="(max-width: 768px) 50vw, 33vw" />
                  ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground text-sm">Sin portada</div>
                  )}
                </div>
                <Badge variant="secondary" className="mb-2 font-mono text-[10px] uppercase tracking-wide">
                  {item.book.category.name}
                </Badge>
                <h3 className="font-display font-semibold mb-1">{item.book.title}</h3>
                <p className="text-xs text-muted-foreground mb-4 font-mono">
                  Comprado el {new Date(item.purchasedAt).toLocaleDateString("es-ES")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {item.book.files.map((f) => (
                    <Button
                      key={f.format}
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownload(item.book.id, f.format)}
                      className="focus-ring font-mono text-xs"
                    >
                      <Download className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
                      {f.format}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
