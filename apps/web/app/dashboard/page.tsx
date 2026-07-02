"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api, type User } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import { Users, BookOpen, ShoppingBag, DollarSign, Clock, Store, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface Stats {
  totalUsers: number;
  publishedBooks: number;
  paidOrders: number;
  totalRevenue: number;
  pendingBooks: number;
  pendingVendors: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api<{ user: User }>("/auth/me").then((d) => {
      setUser(d.user);
      if (d.user.role === "ADMIN") {
        api<{ stats: Stats }>("/admin/stats").then((s) => setStats(s.stats)).catch(() => {});
      } else if (d.user.role === "BUYER") {
        router.push("/dashboard/library");
      }
    });
  }, [router]);

  if (!user) return null;

  if (user.role === "VENDOR") {
    const vendorCards = [
      {
        title: "Mis libros",
        desc: "Gestiona títulos, precios y archivos",
        href: "/dashboard/books",
        icon: BookOpen,
      },
      {
        title: "Mis ventas",
        desc: "Revisa órdenes y ganancias",
        href: "/dashboard/sales",
        icon: ShoppingBag,
      },
    ];

    return (
      <div>
        <header className="mb-8">
          <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground mb-2">
            Bienvenido
          </p>
          <h1 className="font-display text-3xl font-semibold mb-2">Hola, {user.name}</h1>
          <p className="text-muted-foreground">
            {user.vendorProfile?.isApproved
              ? `Tienda activa: ${user.vendorProfile.storeName}`
              : "Tu cuenta de vendedor está pendiente de aprobación"}
          </p>
        </header>
        <div className="grid sm:grid-cols-2 gap-4">
          {vendorCards.map((card) => (
            <Link key={card.href} href={card.href} className="group focus-ring rounded-xl">
              <Card className="h-full folio-surface hover:border-primary/30 transition-colors">
                <CardHeader className="flex flex-row items-start justify-between pb-2">
                  <div>
                    <CardTitle className="font-display text-lg">{card.title}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">{card.desc}</p>
                  </div>
                  <card.icon className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </CardHeader>
                <CardContent>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
                    Ir al panel
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  if (user.role !== "ADMIN" || !stats) {
    return (
      <div className="flex items-center justify-center py-16">
        <p className="text-sm text-muted-foreground font-mono">Cargando estadísticas…</p>
      </div>
    );
  }

  const cards = [
    { title: "Usuarios", value: stats.totalUsers, icon: Users, accent: "text-primary" },
    { title: "Libros publicados", value: stats.publishedBooks, icon: BookOpen, accent: "text-sage" },
    { title: "Órdenes pagadas", value: stats.paidOrders, icon: ShoppingBag, accent: "text-primary" },
    { title: "Ingresos totales", value: formatPrice(stats.totalRevenue), icon: DollarSign, accent: "text-amber", mono: true },
    { title: "Libros pendientes", value: stats.pendingBooks, icon: Clock, accent: "text-amber" },
    { title: "Vendedores pendientes", value: stats.pendingVendors, icon: Store, accent: "text-amber" },
  ];

  return (
    <div>
      <header className="mb-8">
        <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted-foreground mb-2">
          Resumen
        </p>
        <h1 className="font-display text-3xl font-semibold">Panel de administración</h1>
      </header>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <Card key={card.title} className="folio-surface">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <card.icon className={cn("h-4 w-4", card.accent)} aria-hidden="true" />
            </CardHeader>
            <CardContent>
              <div className={cn("text-2xl font-semibold", card.mono && "font-mono")}>
                {card.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
