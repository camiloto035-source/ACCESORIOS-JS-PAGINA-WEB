// Agregación de ventas reales de Loyverse → ranking de productos más vendidos.
// SERVER-ONLY. Nunca importar desde el bundle cliente.
//
// La API oficial de Loyverse NO expone un endpoint de "top items" ni informes
// agregados. Lo que sí ofrece es GET /v1.0/receipts con `line_items[]`
// (variant_id, sku, quantity) y `receipt_type` = SALE | REFUND.
// Por lo tanto el ranking se calcula aquí, en el servidor, sumando cantidades
// por SKU y restando las devoluciones.

import { getReceipts, getStores } from "./loyverse.server";

export interface SkuSales {
  sku: string;
  variantId: string | null;
  itemName: string | null;
  /** Unidades netas vendidas (SALE − REFUND). */
  quantity: number;
  /** Nº de recibos distintos en los que aparece. */
  receipts: number;
}

export interface TopSellersResult {
  /** Ordenado por cantidad neta descendente. */
  bySku: SkuSales[];
  windowDays: number;
  from: string;
  storeId?: string;
  receiptsScanned: number;
  computedAt: number;
}

/** Ventana móvil por defecto para el ranking. */
export const DEFAULT_SALES_WINDOW_DAYS = 365;
/**
 * Los planes de Loyverse sin "Unlimited sales history" solo permiten leer
 * recibos de los últimos 31 días (responden 402 PAYMENT_REQUIRED).
 * En ese caso reintentamos automáticamente con una ventana de 30 días.
 */
const FALLBACK_SALES_WINDOW_DAYS = 30;

function isoDaysAgo(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

export async function computeTopSellers(
  opts: { windowDays?: number; storeId?: string; force?: boolean } = {},
): Promise<TopSellersResult> {
  let windowDays = opts.windowDays ?? DEFAULT_SALES_WINDOW_DAYS;
  let from = isoDaysAgo(windowDays);

  const storeId = opts.storeId ?? (await getStores())[0]?.id;
  let receipts;
  try {
    receipts = await getReceipts({ createdAtMin: from, storeId, force: opts.force });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const historyLimited =
      msg.includes("PAYMENT_REQUIRED") || msg.includes("earlier than 31 days");
    if (!historyLimited || windowDays <= FALLBACK_SALES_WINDOW_DAYS) throw err;
    windowDays = FALLBACK_SALES_WINDOW_DAYS;
    from = isoDaysAgo(windowDays);
    receipts = await getReceipts({ createdAtMin: from, storeId, force: opts.force });
  }


  const acc = new Map<string, SkuSales>();

  for (const r of receipts) {
    if (r.cancelled_at) continue;
    // REFUND resta unidades; SALE suma.
    const sign = r.receipt_type === "REFUND" ? -1 : 1;
    for (const li of r.line_items ?? []) {
      const sku = (li.sku ?? "").trim();
      if (!sku) continue;
      const prev = acc.get(sku);
      const qty = sign * (Number(li.quantity) || 0);
      if (prev) {
        prev.quantity += qty;
        prev.receipts += 1;
        prev.itemName ??= li.item_name;
        prev.variantId ??= li.variant_id;
      } else {
        acc.set(sku, {
          sku,
          variantId: li.variant_id,
          itemName: li.item_name,
          quantity: qty,
          receipts: 1,
        });
      }
    }
  }

  const bySku = [...acc.values()]
    .filter((s) => s.quantity > 0)
    .sort((a, b) => b.quantity - a.quantity);

  return {
    bySku,
    windowDays,
    from,
    storeId,
    receiptsScanned: receipts.length,
    computedAt: Date.now(),
  };
}
