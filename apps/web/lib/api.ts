const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: Record<string, string[]>
  ) {
    super(message);
  }
}

export async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(res.status, data.error || "Error de servidor", data.details);
  }

  return data as T;
}

export async function apiUpload<T>(
  path: string,
  formData: FormData
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(res.status, data.error || "Error de servidor", data.details);
  }

  return data as T;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "VENDOR" | "BUYER";
  avatarUrl?: string | null;
  vendorProfile?: {
    storeName: string;
    description?: string | null;
    isApproved: boolean;
  } | null;
}

export interface Book {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number | string;
  coverUrl?: string | null;
  status: string;
  category: { id: string; name: string; slug: string };
  vendor?: { id: string; name: string; vendorProfile?: { storeName: string } };
  files?: { format: string; fileSize?: number }[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  _count?: { books: number };
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
