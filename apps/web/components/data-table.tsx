"use client";

import { useState } from "react";
import { Search, ChevronLeft, ChevronRight, Copy, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { copyToClipboard } from "@/lib/utils";

export interface Column<T> {
  key: string;
  label: string;
  render?: (item: T) => React.ReactNode;
  filterable?: boolean;
  filterOptions?: { value: string; label: string }[];
  isEmail?: boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  pagination?: { page: number; totalPages: number; total: number };
  onPageChange?: (page: number) => void;
  onSearch?: (search: string) => void;
  onFilter?: (key: string, value: string) => void;
  searchPlaceholder?: string;
  actions?: (item: T) => React.ReactNode;
}

export function DataTable<T extends Record<string, unknown>>({
  data,
  columns,
  pagination,
  onPageChange,
  onSearch,
  onFilter,
  searchPlaceholder = "Buscar...",
  actions,
}: DataTableProps<T>) {
  const [search, setSearch] = useState("");
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const handleSearch = (value: string) => {
    setSearch(value);
    onSearch?.(value);
  };

  const handleCopyEmail = async (email: string) => {
    await copyToClipboard(email);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        {onSearch && (
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <Input
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-9 bg-background focus-ring"
            />
          </div>
        )}
        {columns
          .filter((c) => c.filterable && c.filterOptions)
          .map((col) => (
            <Select key={col.key} onValueChange={(v) => onFilter?.(col.key, v === "all" ? "" : v)}>
              <SelectTrigger className="w-full sm:w-[180px] focus-ring">
                <SelectValue placeholder={`Filtrar ${col.label}`} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {col.filterOptions!.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          ))}
      </div>

      <div className="folio-surface rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/60 bg-muted/40">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className="h-11 px-4 text-left font-mono text-[11px] uppercase tracking-wide font-medium text-muted-foreground"
                  >
                    {col.label}
                  </th>
                ))}
                {actions && (
                  <th className="h-11 px-4 text-left font-mono text-[11px] uppercase tracking-wide font-medium text-muted-foreground">
                    Acciones
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (actions ? 1 : 0)}
                    className="h-28 text-center text-muted-foreground"
                  >
                    No hay resultados
                  </td>
                </tr>
              ) : (
                data.map((item, i) => (
                  <tr
                    key={i}
                    className="border-b border-border/40 last:border-0 hover:bg-muted/30 transition-colors"
                  >
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-3.5">
                        {col.isEmail ? (
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs">{String(item[col.key] ?? "")}</span>
                            <button
                              onClick={() => handleCopyEmail(String(item[col.key]))}
                              className="text-muted-foreground hover:text-foreground focus-ring rounded p-0.5"
                              aria-label="Copiar email"
                            >
                              {copiedEmail === item[col.key] ? (
                                <Check className="h-3.5 w-3.5 text-sage" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        ) : col.render ? (
                          col.render(item)
                        ) : (
                          String(item[col.key] ?? "")
                        )}
                      </td>
                    ))}
                    {actions && <td className="px-4 py-3.5">{actions(item)}</td>}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground font-mono">
            Página {pagination.page} de {pagination.totalPages}
            <span className="hidden sm:inline text-muted-foreground/70">
              {" "}· {pagination.total} resultados
            </span>
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => onPageChange?.(pagination.page - 1)}
              className="focus-ring"
              aria-label="Página anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => onPageChange?.(pagination.page + 1)}
              className="focus-ring"
              aria-label="Página siguiente"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
