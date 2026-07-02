"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/data-table";
import { api, type Book, type Pagination } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { Plus } from "lucide-react";

export default function VendorBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [search, setSearch] = useState("");

  const fetchBooks = useCallback(async (page = 1) => {
    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (search) params.set("search", search);
    const data = await api<{ books: Book[]; pagination: Pagination }>(`/books?${params}`);
    setBooks(data.books);
    setPagination(data.pagination);
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => fetchBooks(1), 300);
    return () => clearTimeout(timer);
  }, [fetchBooks]);

  const handleSubmit = async (id: string) => {
    await api(`/books/${id}/submit`, { method: "POST" });
    fetchBooks(pagination.page);
  };

  const statusLabels: Record<string, string> = {
    DRAFT: "Borrador",
    PENDING: "Pendiente",
    PUBLISHED: "Publicado",
    REJECTED: "Rechazado",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Mis libros</h1>
        <Link href="/dashboard/books/new">
          <Button><Plus className="h-4 w-4 mr-2" />Nuevo libro</Button>
        </Link>
      </div>
      <DataTable
        data={books.map((b) => ({
          id: b.id,
          title: b.title,
          category: b.category?.name,
          price: formatPrice(b.price),
          status: b.status,
        })) as unknown as Record<string, unknown>[]}
        columns={[
          { key: "title", label: "Título" },
          { key: "category", label: "Categoría" },
          { key: "price", label: "Precio" },
          {
            key: "status",
            label: "Estado",
            render: (item) => (
              <Badge variant="secondary">{statusLabels[String(item.status)] || String(item.status)}</Badge>
            ),
          },
        ]}
        pagination={pagination}
        onPageChange={fetchBooks}
        onSearch={setSearch}
        searchPlaceholder="Buscar libros..."
        actions={(item) => (
          <div className="flex gap-2">
            <Link href={`/dashboard/books/${item.id}/edit`}>
              <Button size="sm" variant="outline">Editar</Button>
            </Link>
            {item.status === "DRAFT" && (
              <Button size="sm" onClick={() => handleSubmit(String(item.id))}>Enviar a revisión</Button>
            )}
          </div>
        )}
      />
    </div>
  );
}
