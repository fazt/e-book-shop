"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/data-table";
import { api, type Pagination } from "@/lib/api";

interface VendorRow {
  id: string;
  storeName: string;
  isApproved: boolean;
  user: { id: string; name: string; email: string; createdAt: string };
}

export default function VendorsPage() {
  const [vendors, setVendors] = useState<VendorRow[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [search, setSearch] = useState("");

  const fetchVendors = useCallback(async (page = 1) => {
    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (search) params.set("search", search);
    const data = await api<{ vendors: VendorRow[]; pagination: Pagination }>(`/admin/vendors?${params}`);
    setVendors(data.vendors);
    setPagination(data.pagination);
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => fetchVendors(1), 300);
    return () => clearTimeout(timer);
  }, [fetchVendors]);

  const handleApprove = async (userId: string, isApproved: boolean) => {
    await api(`/admin/vendors/${userId}/approve`, {
      method: "PUT",
      body: JSON.stringify({ isApproved }),
    });
    fetchVendors(pagination.page);
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Vendedores</h1>
      <DataTable
        data={vendors.map((v) => ({
          id: v.user.id,
          storeName: v.storeName,
          name: v.user.name,
          email: v.user.email,
          isApproved: v.isApproved,
          createdAt: v.user.createdAt,
        })) as unknown as Record<string, unknown>[]}
        columns={[
          { key: "storeName", label: "Tienda" },
          { key: "name", label: "Propietario" },
          { key: "email", label: "Email", isEmail: true },
          {
            key: "isApproved",
            label: "Estado",
            render: (item) => (
              <Badge variant={item.isApproved ? "default" : "secondary"}>
                {item.isApproved ? "Aprobado" : "Pendiente"}
              </Badge>
            ),
          },
        ]}
        pagination={pagination}
        onPageChange={fetchVendors}
        onSearch={setSearch}
        searchPlaceholder="Buscar vendedores..."
        actions={(item) => {
          const row = item as { id: string; isApproved: boolean };
          return (
            <div className="flex gap-2">
              {!row.isApproved && (
                <Button size="sm" onClick={() => handleApprove(row.id, true)}>
                  Aprobar
                </Button>
              )}
              {row.isApproved && (
                <Button size="sm" variant="outline" onClick={() => handleApprove(row.id, false)}>
                  Revocar
                </Button>
              )}
            </div>
          );
        }}
      />
    </div>
  );
}
