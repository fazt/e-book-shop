"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { api, type Category } from "@/lib/api";
import { Plus, Pencil, Trash2 } from "lucide-react";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);

  const fetchCategories = async () => {
    const data = await api<{ categories: Category[] }>("/categories");
    setCategories(data.categories);
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("¿Eliminar esta categoría?")) return;
    await api(`/categories/${id}`, { method: "DELETE" });
    fetchCategories();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Categorías</h1>
        <Link href="/dashboard/categories/new">
          <Button><Plus className="h-4 w-4 mr-2" />Nueva categoría</Button>
        </Link>
      </div>
      <DataTable
        data={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          books: c._count?.books ?? 0,
        })) as unknown as Record<string, unknown>[]}
        columns={[
          { key: "name", label: "Nombre" },
          { key: "slug", label: "Slug" },
          { key: "books", label: "Libros" },
        ]}
        actions={(item) => (
          <div className="flex gap-2">
            <Link href={`/dashboard/categories/${item.id}/edit`}>
              <Button size="sm" variant="outline"><Pencil className="h-3.5 w-3.5" /></Button>
            </Link>
            <Button size="sm" variant="destructive" onClick={() => handleDelete(String(item.id))}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      />
    </div>
  );
}
