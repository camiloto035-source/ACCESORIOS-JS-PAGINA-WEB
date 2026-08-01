// Server functions que exponen datos de Loyverse al frontend.
// Los imports server-only se hacen DENTRO del handler (dynamic import) para
// no filtrar el módulo al bundle del cliente.
import { createServerFn } from "@tanstack/react-start";
import type { AdaptedCatalog } from "./loyverse-adapter.server";

/** Devuelve el catálogo completo (categorías + productos) ya adaptado. */
export const getLoyverseCatalog = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdaptedCatalog | { error: string }> => {
    try {
      const [{ getItems, getCategories, getInventoryLevels, getStores }, { adaptCatalog }] =
        await Promise.all([
          import("./loyverse.server"),
          import("./loyverse-adapter.server"),
        ]);

      const [items, categories, inventory, stores] = await Promise.all([
        getItems(),
        getCategories(),
        getInventoryLevels(),
        getStores(),
      ]);

      return adaptCatalog({
        items,
        categories,
        inventory,
        storeId: stores[0]?.id,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[loyverse] getLoyverseCatalog failed:", msg);
      return { error: msg };
    }
  },
);

/** Solo niveles de inventario (para refresh rápido de stock). */
export const getLoyverseStock = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { getInventoryLevels, getStores } = await import("./loyverse.server");
    const [inventory, stores] = await Promise.all([
      getInventoryLevels({ force: true }),
      getStores(),
    ]);
    const storeId = stores[0]?.id;
    const stock: Record<string, number> = {};
    for (const lvl of inventory) {
      if (storeId && lvl.store_id !== storeId) continue;
      stock[lvl.variant_id] = (stock[lvl.variant_id] ?? 0) + lvl.in_stock;
    }
    return { ok: true as const, storeId, stock };
  } catch (err) {
    return { ok: false as const, error: err instanceof Error ? err.message : String(err) };
  }
});

/** Diagnóstico: comprueba token y conectividad. */
export const loyverseHealth = createServerFn({ method: "GET" }).handler(async () => {
  const { loyverseHealthCheck } = await import("./loyverse.server");
  return loyverseHealthCheck();
});

/**
 * Ranking de productos más vendidos calculado con ventas REALES de Loyverse.
 * Ventana móvil por defecto: 365 días. SALE suma, REFUND resta.
 * Resultado cacheado en el worker (6 h) para no golpear la API.
 */
export const getTopSellers = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { computeTopSellers } = await import("./loyverse-sales.server");
    const result = await computeTopSellers();
    return {
      ok: true as const,
      windowDays: result.windowDays,
      computedAt: result.computedAt,
      // Solo lo necesario para el cliente: sku + unidades netas.
      ranking: result.bySku
        .slice(0, 300)
        .map((s) => ({ sku: s.sku, quantity: s.quantity, name: s.itemName ?? "" })),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[loyverse] getTopSellers failed:", msg);
    return { ok: false as const, error: msg };
  }
});
