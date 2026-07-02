"use client";

import { useEffect, useState, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/data-table";
import { api, type Pagination } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

interface OrderRow {
  id: string;
  total: number | string;
  status: string;
  createdAt: string;
  buyer?: { name: string; email: string };
  items: { book: { title: string } }[];
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 0 });

  const fetchOrders = useCallback(async (page = 1) => {
    const data = await api<{ orders: OrderRow[]; pagination: Pagination }>(`/orders?page=${page}&limit=10`);
    setOrders(data.orders);
    setPagination(data.pagination);
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const statusLabels: Record<string, string> = {
    PENDING: "Pendiente",
    PAID: "Pagado",
    FAILED: "Fallido",
    REFUNDED: "Reembolsado",
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Órdenes</h1>
      <DataTable
        data={orders.map((o) => ({
          id: o.id,
          books: o.items.map((i) => i.book.title).join(", "),
          total: formatPrice(o.total),
          status: o.status,
          buyer: o.buyer?.name || "-",
          date: new Date(o.createdAt).toLocaleDateString("es-ES"),
        })) as unknown as Record<string, unknown>[]}
        columns={[
          { key: "id", label: "ID", render: (item) => String(item.id).slice(-8) },
          { key: "books", label: "Libros" },
          { key: "total", label: "Total" },
          {
            key: "status",
            label: "Estado",
            render: (item) => (
              <Badge variant={item.status === "PAID" ? "default" : "secondary"}>
                {statusLabels[String(item.status)] || String(item.status)}
              </Badge>
            ),
          },
          { key: "buyer", label: "Comprador" },
          { key: "date", label: "Fecha" },
        ]}
        pagination={pagination}
        onPageChange={fetchOrders}
      />
    </div>
  );
}
