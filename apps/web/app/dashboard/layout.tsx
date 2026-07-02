"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard, Users, Store, FileText, Tag, ShoppingBag,
  BookOpen, Library, Settings, Menu, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { CommandPalette } from "@/components/command-palette";
import { api, type User } from "@/lib/api";
import { cn } from "@/lib/utils";

const adminNav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/users", label: "Usuarios", icon: Users },
  { href: "/dashboard/vendors", label: "Vendedores", icon: Store },
  { href: "/dashboard/moderation", label: "Moderación", icon: FileText },
  { href: "/dashboard/categories", label: "Categorías", icon: Tag },
  { href: "/dashboard/orders", label: "Órdenes", icon: ShoppingBag },
  { href: "/dashboard/profile", label: "Perfil", icon: Settings },
];

const vendorNav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/books", label: "Mis libros", icon: BookOpen },
  { href: "/dashboard/sales", label: "Mis ventas", icon: ShoppingBag },
  { href: "/dashboard/store", label: "Mi tienda", icon: Store },
  { href: "/dashboard/profile", label: "Perfil", icon: Settings },
];

const buyerNav = [
  { href: "/dashboard/library", label: "Mi biblioteca", icon: Library },
  { href: "/dashboard/orders", label: "Mis compras", icon: ShoppingBag },
  { href: "/dashboard/profile", label: "Perfil", icon: Settings },
];

const roleLabels: Record<string, string> = {
  ADMIN: "Administración",
  VENDOR: "Vendedor",
  BUYER: "Lector",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    api<{ user: User }>("/auth/me")
      .then((d) => setUser(d.user))
      .catch(() => router.push("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-3.5rem)]">
        <p className="text-sm text-muted-foreground font-mono">Cargando panel…</p>
      </div>
    );
  }

  if (!user) return null;

  const nav =
    user.role === "ADMIN" ? adminNav :
    user.role === "VENDOR" ? vendorNav :
    buyerNav;

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)]">
      <CommandPalette user={user} />

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed lg:static inset-y-0 left-0 z-50 w-64 flex flex-col",
          "bg-ink text-folio border-r border-folio/10",
          "transform transition-transform lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="p-5 border-b border-folio/10">
          <div className="flex items-center justify-between lg:block">
            <div className="lg:hidden flex items-center justify-between w-full">
              <span className="font-display font-semibold">Menú</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(false)}
                className="text-folio hover:bg-folio/10 focus-ring"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="hidden lg:block">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-folio/50 mb-1">
                Panel
              </p>
              <p className="font-display font-semibold text-folio truncate">
                {user.name}
              </p>
              <p className="text-xs text-folio/60 mt-0.5">
                {roleLabels[user.role] ?? user.role}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto" aria-label="Panel">
          {nav.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors focus-ring",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-folio/75 hover:text-folio hover:bg-folio/10"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-folio/10 hidden lg:block">
          <p className="text-[11px] text-folio/50 flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 bg-folio/10 rounded font-mono text-[10px] text-folio/70">⌘K</kbd>
            para navegar
          </p>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 bg-background">
        <div className="flex items-center gap-4 px-4 py-3 border-b border-border/60 lg:hidden">
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)} className="focus-ring">
            <Menu className="h-4 w-4" />
          </Button>
          <span className="font-display font-semibold">Panel</span>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
        <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
          <div className="max-w-6xl mx-auto">{children}</div>
        </div>
      </div>
    </div>
  );
}
