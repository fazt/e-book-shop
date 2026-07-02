"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ShoppingCart, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { useCart } from "@/lib/cart";
import { api, type User as UserType } from "@/lib/api";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const { items } = useCart();
  const [user, setUser] = useState<UserType | null>(null);
  const isDashboard = pathname.startsWith("/dashboard");

  useEffect(() => {
    api<{ user: UserType }>("/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => setUser(null));
  }, [pathname]);

  const handleLogout = async () => {
    await api("/auth/logout", { method: "POST" });
    setUser(null);
    window.location.href = "/";
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-display font-semibold text-lg tracking-tight focus-ring rounded-sm"
        >
          <span className="flex items-center justify-center w-8 h-8 rounded-md bg-primary text-primary-foreground">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="hidden sm:inline">E-book Shop</span>
        </Link>

        {!isDashboard && (
          <nav className="hidden md:flex items-center gap-1" aria-label="Principal">
            <Link
              href="/books"
              className={cn(
                "px-3 py-1.5 text-sm font-medium rounded-md transition-colors focus-ring",
                pathname === "/books" || pathname.startsWith("/books/")
                  ? "text-primary bg-primary/10"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              Catálogo
            </Link>
            {user?.role === "VENDOR" && (
              <Link
                href="/dashboard/books"
                className={cn(
                  "px-3 py-1.5 text-sm font-medium rounded-md transition-colors focus-ring",
                  pathname.startsWith("/dashboard/books")
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                Mis libros
              </Link>
            )}
          </nav>
        )}

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Link href="/cart">
            <Button variant="ghost" size="icon" className="relative focus-ring" aria-label="Carrito">
              <ShoppingCart className="h-4 w-4" />
              {items.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-0.5 rounded-full bg-primary text-[10px] font-mono font-medium text-primary-foreground flex items-center justify-center">
                  {items.length}
                </span>
              )}
            </Button>
          </Link>
          {user ? (
            <>
              <Link href="/dashboard">
                <Button variant="ghost" size="icon" className="focus-ring" aria-label="Panel">
                  <User className="h-4 w-4" />
                </Button>
              </Link>
              <Button variant="ghost" size="icon" onClick={handleLogout} className="focus-ring" aria-label="Cerrar sesión">
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm" className="focus-ring hidden sm:inline-flex">
                  Iniciar sesión
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="focus-ring">
                  Registrarse
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
