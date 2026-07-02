import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Book } from "./api";

interface CartItem extends Book {
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  addItem: (book: Book) => void;
  removeItem: (bookId: string) => void;
  clearCart: () => void;
  total: () => number;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (book) => {
        const existing = get().items.find((i) => i.id === book.id);
        if (existing) return;
        set({ items: [...get().items, { ...book, quantity: 1 }] });
      },
      removeItem: (bookId) => {
        set({ items: get().items.filter((i) => i.id !== bookId) });
      },
      clearCart: () => set({ items: [] }),
      total: () => get().items.reduce((sum, i) => sum + Number(i.price), 0),
    }),
    { name: "ebook-cart" }
  )
);
