"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import type { CartItem } from "@/lib/cart";
import {
  addToCartAction,
  clearCartAction,
  removeCartItemAction,
  updateCartItemAction,
} from "@/server/actions/cart";

export type { CartItem } from "@/lib/cart";

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (variantId: string, quantity?: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

type CartProviderProps = {
  children: ReactNode;
  initialItems: CartItem[];
};

export function CartProvider({ children, initialItems }: CartProviderProps) {
  const [items, setItems] = useState(initialItems);
  const [, startTransition] = useTransition();

  function run(action: () => Promise<CartItem[]>) {
    startTransition(async () => {
      try {
        setItems(await action());
      } catch (error) {
        console.error("Aksi keranjang gagal:", error);
      }
    });
  }

  const addItem = useCallback(
    (variantId: string, quantity = 1) => {
      run(() => addToCartAction(variantId, quantity));
    },
    [],
  );

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    run(() => updateCartItemAction(variantId, quantity));
  }, []);

  const removeItem = useCallback((variantId: string) => {
    run(() => removeCartItemAction(variantId));
  }, []);

  const clearCart = useCallback(async () => {
    try {
      await clearCartAction();
      setItems([]);
    } catch (error) {
      console.error("Kosongkan keranjang gagal:", error);
    }
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const itemCount = items.reduce((total, item) => total + item.quantity, 0);
    const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);

    return { items, itemCount, subtotal, addItem, updateQuantity, removeItem, clearCart };
  }, [items, addItem, updateQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart harus dipakai di dalam CartProvider.");
  }

  return context;
}
