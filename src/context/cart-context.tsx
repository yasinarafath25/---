"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CakeCustomization } from "@/types/domain";

export interface ClientCartItem {
  key: string;
  product_id: string;
  slug: string;
  name_bn: string;
  name_en: string;
  image_url: string;
  variant_id: string | null;
  variant_label_bn: string;
  unit_price: number;
  quantity: number;
  min_order_qty: number;
  max_order_qty: number;
  stock_qty: number;
  weight_grams: number;
  is_perishable: boolean;
  customization: CakeCustomization;
}

interface CartContextValue {
  items: ClientCartItem[];
  isHydrated: boolean;
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  couponCode: string;
  setCouponCode: (code: string) => void;
  totalCount: number;
  subtotal: number;
  totalWeightGrams: number;
  hasPerishableItems: boolean;
  addItem: (item: Omit<ClientCartItem, "key">) => void;
  updateQuantity: (key: string, nextQty: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "gp_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function buildCartKey(
  productId: string,
  variantId: string | null,
  customization?: CakeCustomization
): string {
  const c = customization
    ? `${customization.weight || ""}|${customization.flavor || ""}|${
        customization.message_on_cake || ""
      }|${customization.delivery_date || ""}`
    : "";
  return `${productId}::${variantId || "default"}::${c}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ClientCartItem[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [isHydrated, setIsHydrated] = useState(false);
  const [isDrawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          items?: ClientCartItem[];
          couponCode?: string;
        };
        if (Array.isArray(parsed.items)) setItems(parsed.items);
        if (parsed.couponCode) setCouponCode(parsed.couponCode);
      }
    } catch {
      // Ignore malformed local storage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ items, couponCode })
      );
    } catch {
      // Storage quota full
    }
  }, [items, couponCode, isHydrated]);

  const addItem = (incoming: Omit<ClientCartItem, "key">) => {
    const key = buildCartKey(
      incoming.product_id,
      incoming.variant_id,
      incoming.customization
    );
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.key === key);
      const ceiling = Math.min(incoming.max_order_qty, incoming.stock_qty);
      if (idx >= 0) {
        const updated = [...prev];
        const nextQty = Math.min(
          ceiling,
          updated[idx].quantity + incoming.quantity
        );
        updated[idx] = { ...updated[idx], quantity: nextQty };
        return updated;
      }
      return [
        ...prev,
        {
          ...incoming,
          key,
          quantity: Math.max(
            incoming.min_order_qty,
            Math.min(ceiling, incoming.quantity)
          ),
        },
      ];
    });
    setDrawerOpen(true);
  };

  const updateQuantity = (key: string, nextQty: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.key !== key) return item;
          if (nextQty < item.min_order_qty) return item;
          const ceiling = Math.min(item.max_order_qty, item.stock_qty);
          return { ...item, quantity: Math.min(ceiling, nextQty) };
        })
    );
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  };

  const clearCart = () => {
    setItems([]);
    setCouponCode("");
  };

  const value = useMemo<CartContextValue>(() => {
    const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce(
      (sum, i) => sum + i.unit_price * i.quantity,
      0
    );
    const totalWeightGrams = items.reduce(
      (sum, i) => sum + i.weight_grams * i.quantity,
      0
    );
    const hasPerishableItems = items.some((i) => i.is_perishable);

    return {
      items,
      isHydrated,
      isDrawerOpen,
      setDrawerOpen,
      couponCode,
      setCouponCode,
      totalCount,
      subtotal,
      totalWeightGrams,
      hasPerishableItems,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [items, isHydrated, isDrawerOpen, couponCode]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
