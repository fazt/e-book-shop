"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api, ApiError, type User } from "@/lib/api";

export default function StorePage() {
  const [form, setForm] = useState({ storeName: "", description: "" });
  const [user, setUser] = useState<User | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api<{ user: User }>("/auth/me").then((d) => {
      setUser(d.user);
      if (d.user.vendorProfile) {
        setForm({
          storeName: d.user.vendorProfile.storeName,
          description: d.user.vendorProfile.description || "",
        });
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api("/admin/vendor-profile", {
        method: "PUT",
        body: JSON.stringify(form),
      });
      setMessage("Perfil de tienda actualizado");
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg">
      <h1 className="text-3xl font-bold mb-8">Mi tienda</h1>
      {user?.vendorProfile && !user.vendorProfile.isApproved && (
        <p className="text-amber-600 bg-amber-50 dark:bg-amber-950 p-3 rounded-md mb-6 text-sm">
          Tu cuenta de vendedor está pendiente de aprobación por un administrador.
        </p>
      )}
      <Card>
        <CardHeader><CardTitle>Perfil de la tienda</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <p className="text-sm text-destructive">{error}</p>}
            {message && <p className="text-sm text-green-600">{message}</p>}
            <div className="space-y-2">
              <Label htmlFor="storeName">Nombre de la tienda</Label>
              <Input id="storeName" value={form.storeName} onChange={(e) => setForm({ ...form, storeName: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Descripción</Label>
              <Textarea id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} />
            </div>
            <Button type="submit" disabled={loading}>{loading ? "Guardando..." : "Guardar"}</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
