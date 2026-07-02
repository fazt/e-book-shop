"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api, type Book } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

export default function ModerationPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPending = async () => {
    setLoading(true);
    try {
      const data = await api<{ books: Book[] }>("/books/pending");
      setBooks(data.books);
    } catch {
      setBooks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPending(); }, []);

  const moderate = async (id: string, status: "PUBLISHED" | "REJECTED") => {
    await api(`/books/${id}/moderate`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
    fetchPending();
  };

  if (loading) return <div>Cargando...</div>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Moderación de libros</h1>
      {books.length === 0 ? (
        <p className="text-muted-foreground">No hay libros pendientes de revisión</p>
      ) : (
        <div className="space-y-4">
          {books.map((book) => (
            <Card key={book.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{book.title}</CardTitle>
                    <Badge variant="secondary" className="mt-1">{book.category?.name}</Badge>
                  </div>
                  <span className="font-bold">{formatPrice(book.price)}</span>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4 line-clamp-3">{book.description}</p>
                <div className="flex gap-2">
                  <Button onClick={() => moderate(book.id, "PUBLISHED")}>Aprobar</Button>
                  <Button variant="destructive" onClick={() => moderate(book.id, "REJECTED")}>
                    Rechazar
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
