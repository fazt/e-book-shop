"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  BookOpen, Users, ShoppingBag, Library, Settings, LayoutDashboard,
  Tag, Store, FileText, Search,
} from "lucide-react";
import type { User } from "@/lib/api";

interface CommandPaletteProps {
  user: User | null;
}

const adminRoutes = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Usuarios", href: "/dashboard/users", icon: Users },
  { label: "Vendedores", href: "/dashboard/vendors", icon: Store },
  { label: "Libros pendientes", href: "/dashboard/moderation", icon: FileText },
  { label: "Categorías", href: "/dashboard/categories", icon: Tag },
  { label: "Órdenes", href: "/dashboard/orders", icon: ShoppingBag },
  { label: "Perfil", href: "/dashboard/profile", icon: Settings },
];

const vendorRoutes = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Mis libros", href: "/dashboard/books", icon: BookOpen },
  { label: "Mis ventas", href: "/dashboard/sales", icon: ShoppingBag },
  { label: "Perfil de tienda", href: "/dashboard/store", icon: Store },
  { label: "Perfil", href: "/dashboard/profile", icon: Settings },
];

const buyerRoutes = [
  { label: "Mi biblioteca", href: "/dashboard/library", icon: Library },
  { label: "Mis compras", href: "/dashboard/orders", icon: ShoppingBag },
  { label: "Catálogo", href: "/books", icon: BookOpen },
  { label: "Perfil", href: "/dashboard/profile", icon: Settings },
];

export function CommandPalette({ user }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const routes =
    user?.role === "ADMIN" ? adminRoutes :
    user?.role === "VENDOR" ? vendorRoutes :
    buyerRoutes;

  const navigate = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="p-0 overflow-hidden max-w-lg border-border/60 shadow-2xl">
        <Command
          className="bg-popover [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.15em] [&_[cmdk-group-heading]]:text-muted-foreground"
          label="Paleta de comandos"
        >
          <div className="flex items-center border-b border-border/60 px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <Command.Input
              placeholder="Buscar páginas…"
              className="flex h-12 w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 focus-ring"
            />
          </div>
          <Command.List className="max-h-[320px] overflow-y-auto p-2">
            <Command.Empty className="py-8 text-center text-sm text-muted-foreground">
              No se encontraron resultados
            </Command.Empty>
            <Command.Group heading="Navegación">
              {routes.map((route) => (
                <Command.Item
                  key={route.href}
                  onSelect={() => navigate(route.href)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm cursor-pointer aria-selected:bg-primary/10 aria-selected:text-primary transition-colors focus-ring"
                >
                  <route.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {route.label}
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
