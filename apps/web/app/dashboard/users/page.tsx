"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/data-table";
import { api, type Pagination } from "@/lib/api";
import { Plus } from "lucide-react";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  const fetchUsers = useCallback(async (page = 1) => {
    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (search) params.set("search", search);
    if (roleFilter) params.set("role", roleFilter);
    const data = await api<{ users: UserRow[]; pagination: Pagination }>(`/admin/users?${params}`);
    setUsers(data.users);
    setPagination(data.pagination);
  }, [search, roleFilter]);

  useEffect(() => {
    const timer = setTimeout(() => fetchUsers(1), 300);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Usuarios</h1>
      </div>
      <DataTable
        data={users as unknown as Record<string, unknown>[]}
        columns={[
          { key: "name", label: "Nombre" },
          { key: "email", label: "Email", isEmail: true },
          {
            key: "role",
            label: "Rol",
            render: (item) => <Badge variant="secondary">{String(item.role)}</Badge>,
            filterable: true,
            filterOptions: [
              { value: "ADMIN", label: "Admin" },
              { value: "VENDOR", label: "Vendedor" },
              { value: "BUYER", label: "Comprador" },
            ],
          },
          {
            key: "createdAt",
            label: "Registro",
            render: (item) => new Date(String(item.createdAt)).toLocaleDateString("es-ES"),
          },
        ]}
        pagination={pagination}
        onPageChange={fetchUsers}
        onSearch={setSearch}
        onFilter={(_, value) => setRoleFilter(value)}
        searchPlaceholder="Buscar por nombre o email..."
      />
    </div>
  );
}
