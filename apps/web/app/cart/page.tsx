"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/lib/cart";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { Trash2, ShoppingBag } from "lucide-react";

export default function CartPage() {
  const { items, removeItem, clearCart, total } = useCart();
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleCheckout = async () => {
    setLoading(true);
    try {
      await api("/auth/me");
      const data = await api<{ checkoutUrl: string }>("/orders/checkout", {
        method: "POST",
        body: JSON.stringify({ bookIds: items.map((i) => i.id) }),
      });
      clearCart();
      if (data.checkoutUrl.startsWith("http")) {
        window.location.href = data.checkoutUrl;
      } else {
        router.push(data.checkoutUrl);
      }
    } catch (err: unknown) {
      const error = err as { status?: number };
      if (error.status === 401) {
        router.push("/login?redirect=/cart");
      } else {
        alert("Error al procesar el pago");
      }
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-2">Tu carrito está vacío</h1>
        <p className="text-muted-foreground mb-6">Explora nuestro catálogo y encuentra tu próximo e-book</p>
        <Link href="/books">
          <Button>Ver catálogo</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-3xl font-bold mb-8">Carrito de compras</h1>

      <div className="space-y-4 mb-8">
        {items.map((item) => (
          <Card key={item.id}>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="relative w-16 h-20 bg-muted rounded overflow-hidden shrink-0">
                {item.coverUrl && (
                  <Image src={item.coverUrl} alt={item.title} fill className="object-cover" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold truncate">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.category?.name}</p>
              </div>
              <span className="font-bold">{formatPrice(item.price)}</span>
              <Button variant="ghost" size="icon" onClick={() => removeItem(item.id)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="border-t pt-6 flex items-center justify-between">
        <div>
          <p className="text-muted-foreground">Total</p>
          <p className="text-3xl font-bold">{formatPrice(total())}</p>
        </div>
        <Button size="lg" onClick={handleCheckout} disabled={loading}>
          {loading ? "Procesando..." : "Proceder al pago"}
        </Button>
      </div>
    </div>
  );
}
