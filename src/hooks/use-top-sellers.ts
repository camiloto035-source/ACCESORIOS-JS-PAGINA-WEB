// Hook cliente: ranking de más vendidos desde Loyverse (ventas reales).
// El token vive solo en el servidor; aquí solo llega { sku, quantity, name }.
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getTopSellers } from "@/lib/loyverse.functions";

export interface SoldItem {
  sku: string;
  name: string;
  quantity: number;
}

export interface TopSellersState {
  loading: boolean;
  /** sku → unidades netas vendidas en la ventana. */
  salesBySku: Map<string, number>;
  /** Filas crudas (sku + nombre del artículo en Loyverse + unidades). */
  soldItems: SoldItem[];
  windowDays: number;
  error?: string;
}

const EMPTY = new Map<string, number>();
const EMPTY_ITEMS: SoldItem[] = [];

export function useTopSellers(enabled = true): TopSellersState {
  const fetchTop = useServerFn(getTopSellers);
  const [state, setState] = useState<TopSellersState>({
    loading: enabled,
    salesBySku: EMPTY,
    soldItems: EMPTY_ITEMS,
    windowDays: 365,
  });

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetchTop();
        if (cancelled) return;
        if (!res.ok) {
          setState({
            loading: false,
            salesBySku: EMPTY,
            soldItems: EMPTY_ITEMS,
            windowDays: 365,
            error: res.error,
          });
          return;
        }
        const map = new Map<string, number>();
        const items: SoldItem[] = [];
        for (const row of res.ranking) {
          map.set(row.sku.trim().toUpperCase(), row.quantity);
          items.push({
            sku: row.sku.trim().toUpperCase(),
            name: row.name ?? "",
            quantity: row.quantity,
          });
        }
        setState({ loading: false, salesBySku: map, soldItems: items, windowDays: res.windowDays });
      } catch (err) {
        if (cancelled) return;
        setState({
          loading: false,
          salesBySku: EMPTY,
          soldItems: EMPTY_ITEMS,
          windowDays: 365,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [enabled, fetchTop]);

  return state;
}
