import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getProduct, getVariant, formatPrice, type Product, type Variant } from "./products";
import { STORE } from "./config";

export interface CartItem {
  /** Código del modelo */
  code: string;
  color: string;
  size: string;
  qty: number;
  /** Precio unitario al momento de agregar (snapshot) */
  unitPrice: number;
}

export interface DetailedCartItem {
  key: string;
  product: Product;
  variant: Variant | undefined;
  color: string;
  size: string;
  qty: number;
  unitPrice: number;
  subtotal: number;
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  total: number;
  add: (item: CartItem) => void;
  remove: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  detailedItems: DetailedCartItem[];
  whatsappUrl: string;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "motogear.cart.v2";

function itemKey(code: string, color: string, size: string): string {
  return `${code}::${color}::${size}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const add = useCallback((item: CartItem) => {
    setItems((prev) => {
      const k = itemKey(item.code, item.color, item.size);
      const existing = prev.find((i) => itemKey(i.code, i.color, i.size) === k);
      if (existing) {
        return prev.map((i) =>
          itemKey(i.code, i.color, i.size) === k ? { ...i, qty: i.qty + item.qty } : i,
        );
      }
      return [...prev, item];
    });
  }, []);

  const remove = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => itemKey(i.code, i.color, i.size) !== key));
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) => {
      if (qty <= 0) return prev.filter((i) => itemKey(i.code, i.color, i.size) !== key);
      return prev.map((i) => (itemKey(i.code, i.color, i.size) === key ? { ...i, qty } : i));
    });
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const detailedItems: DetailedCartItem[] = useMemo(() => {
    return items
      .map((i) => {
        const product = getProduct(i.code);
        if (!product) return null;
        const variant = getVariant(product, i.color, i.size);
        return {
          key: itemKey(i.code, i.color, i.size),
          product,
          variant,
          color: i.color,
          size: i.size,
          qty: i.qty,
          unitPrice: i.unitPrice,
          subtotal: i.unitPrice * i.qty,
        } satisfies DetailedCartItem;
      })
      .filter((x): x is DetailedCartItem => x !== null);
  }, [items]);

  const total = useMemo(() => detailedItems.reduce((s, i) => s + i.subtotal, 0), [detailedItems]);
  const count = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items]);

  const whatsappUrl = useMemo(() => {
    const lines: string[] = ["Hola.", "", "Estoy interesado en:", ""];
    for (const i of detailedItems) {
      lines.push(`${i.qty} x ${i.product.brand} ${i.product.model}`);
      lines.push(`Color: ${i.color}`);
      lines.push(`Talla: ${i.size}`);
      lines.push(`Precio: ${formatPrice(i.unitPrice)}`);
      lines.push("");
    }
    lines.push(`Total aproximado: ${formatPrice(total)}.`);
    const text = encodeURIComponent(lines.join("\n"));
    return `https://wa.me/${STORE.whatsappNumber}?text=${text}`;
    // Nota: usa STORE.whatsappNumber centralizado en src/lib/config.ts
  }, [detailedItems, total]);

  const value: CartContextValue = {
    items,
    count,
    total,
    add,
    remove,
    setQty,
    clear,
    detailedItems,
    whatsappUrl,
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
