"use client";

import { useEffect, useState } from "react";
import { DataTable } from "@/components/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

interface Sale {
  price: number | string;
  book: { title: string };
  order: { id: string; createdAt: string; buyer: { name: string } };
}

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    api<{ sales: Sale[]; totalRevenue: number }>("/admin/sales").then((d) => {
      setSales(d.sales);
      setTotalRevenue(d.totalRevenue);
    });
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Mis ventas</h1>
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground">Ingresos totales</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{formatPrice(totalRevenue)}</p>
        </CardContent>
      </Card>
      <DataTable
        data={sales.map((s) => ({
          book: s.book.title,
          buyer: s.order.buyer.name,
          price: formatPrice(s.price),
          date: new Date(s.order.createdAt).toLocaleDateString("es-ES"),
        })) as unknown as Record<string, unknown>[]}
        columns={[
          { key: "book", label: "Libro" },
          { key: "buyer", label: "Comprador" },
          { key: "price", label: "Precio" },
          { key: "date", label: "Fecha" },
        ]}
      />
    </div>
  );
}
