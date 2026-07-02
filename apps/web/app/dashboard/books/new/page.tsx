"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileDropzone } from "@/components/file-dropzone";
import { api, apiUpload, ApiError, type Category } from "@/lib/api";

export default function NewBookPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({ title: "", description: "", price: "", categoryId: "", coverUrl: "" });
  const [bookId, setBookId] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<{ pdf?: string; epub?: string }>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api<{ categories: Category[] }>("/categories").then((d) => setCategories(d.categories));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await api<{ book: { id: string } }>("/books", {
        method: "POST",
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          price: parseFloat(form.price),
          categoryId: form.categoryId,
          coverUrl: form.coverUrl || null,
        }),
      });
      setBookId(data.book.id);
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError("Error al crear el libro");
    } finally {
      setLoading(false);
    }
  };

  const saveCoverUrl = useCallback(
    async (url: string) => {
      setForm((prev) => ({ ...prev, coverUrl: url }));
      if (bookId) {
        await api(`/books/${bookId}`, {
          method: "PUT",
          body: JSON.stringify({ coverUrl: url }),
        });
      }
    },
    [bookId]
  );

  const handleCoverUpload = useCallback(
    async (file: File) => {
      const fd = new FormData();
      fd.append("file", file);
      const data = await apiUpload<{ url: string }>("/upload/cover", fd);
      await saveCoverUrl(data.url);
    },
    [saveCoverUrl]
  );

  const handleEbookUpload = useCallback(
    async (file: File, format: "pdf" | "epub") => {
      if (!bookId) {
        throw new Error("Primero crea el libro para subir el e-book");
      }
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bookId", bookId);
      await apiUpload("/upload/ebook", fd);
      setUploadedFiles((prev) => ({ ...prev, [format]: file.name }));
    },
    [bookId]
  );

  const canCreate = form.title && form.description && form.price && form.categoryId;

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold mb-8">Nuevo libro</h1>

      <form onSubmit={handleCreate} className="space-y-6">
        {error && <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">{error}</p>}

        <Card>
          <CardHeader>
            <CardTitle>Información del libro</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Título</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
                disabled={!!bookId}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Descripción</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
                disabled={!!bookId}
                rows={4}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Precio (USD)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                  disabled={!!bookId}
                />
              </div>
              <div className="space-y-2">
                <Label>Categoría</Label>
                <Select
                  value={form.categoryId}
                  onValueChange={(v) => setForm({ ...form, categoryId: v })}
                  disabled={!!bookId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Portada</CardTitle>
          </CardHeader>
          <CardContent>
            <FileDropzone
              accept="image/jpeg,image/png,image/webp,image/gif"
              acceptLabel="JPG, PNG, WEBP"
              variant="image"
              previewUrl={form.coverUrl || null}
              uploadedName={form.coverUrl ? "Portada subida" : null}
              onFile={handleCoverUpload}
            />
            {!bookId && form.coverUrl && (
              <p className="text-xs text-muted-foreground mt-2">
                La portada se guardará al crear el libro.
              </p>
            )}
          </CardContent>
        </Card>

        {!bookId ? (
          <Button type="submit" disabled={loading || !canCreate}>
            {loading ? "Creando..." : "Crear libro"}
          </Button>
        ) : (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Archivos e-book</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="text-sm text-green-600 font-medium">Libro creado. Sube los archivos a Cloudinary:</p>

                <div className="space-y-2">
                  <Label>PDF</Label>
                  <FileDropzone
                    accept=".pdf,application/pdf"
                    acceptLabel="PDF"
                    uploadedName={uploadedFiles.pdf ?? null}
                    onFile={(file) => handleEbookUpload(file, "pdf")}
                  />
                </div>

                <div className="space-y-2">
                  <Label>EPUB</Label>
                  <FileDropzone
                    accept=".epub,application/epub+zip"
                    acceptLabel="EPUB"
                    uploadedName={uploadedFiles.epub ?? null}
                    onFile={(file) => handleEbookUpload(file, "epub")}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-2">
              <Button type="button" onClick={() => router.push("/dashboard/books")}>
                Finalizar
              </Button>
              <Button type="button" variant="outline" onClick={() => router.push(`/dashboard/books/${bookId}/edit`)}>
                Editar libro
              </Button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
