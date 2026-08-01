// Registro de "rails" (secciones de producto) de la home.
//
// Arquitectura preparada para añadir secciones nuevas sin tocar la UI:
// basta con registrar aquí una definición y renderizar <ProductRail id="..." />.
//
// Hoy activos:  bestsellers  (ventas reales de Loyverse)
// Preparados:   top-rated (reseñas Supabase), new, offers
import type { Product } from "@/lib/catalog-store";

export type RailId = "bestsellers" | "top-rated" | "new" | "offers";

export interface RailContext {
  products: Product[];
  /** sku (MAYÚSCULAS) → unidades netas vendidas. Fuente: Loyverse. */
  salesBySku: Map<string, number>;
  /** Filas crudas de venta (sku + nombre en Loyverse + unidades). */
  soldItems?: { sku: string; name: string; quantity: number }[];
  /** product_code → { average, count }. Fuente: Supabase (reseñas aprobadas). */
  ratingsByCode: Map<string, { average: number; count: number }>;
}

export interface RailDefinition {
  id: RailId;
  title: string;
  subtitle?: string;
  /** Si es false, la sección no se renderiza (aún no implementada). */
  enabled: boolean;
  limit: number;
  resolve: (ctx: RailContext) => Product[];
}

function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Unidades vendidas de un producto.
 *
 * 1) Suma por SKU exacto (fuente principal).
 * 2) Además suma las líneas de Loyverse cuyo NOMBRE de artículo contiene la
 *    marca y el modelo del producto. Esto corrige los casos en los que el SKU
 *    del catálogo no coincide con el de Loyverse (evitando doble conteo con
 *    los SKUs ya sumados en el paso 1).
 */
function productSales(p: Product, ctx: RailContext): number {
  const own = new Set(p.variants.map((v) => (v.sku ?? "").trim().toUpperCase()).filter(Boolean));
  let total = 0;
  for (const sku of own) total += ctx.salesBySku.get(sku) ?? 0;

  const brand = norm(p.brand ?? "");
  const model = norm(p.model ?? "");
  if (model && ctx.soldItems?.length) {
    for (const row of ctx.soldItems) {
      if (own.has(row.sku)) continue;
      const name = ` ${norm(row.name)} `;
      if (!name.includes(` ${model} `)) continue;
      if (brand && !name.includes(` ${brand} `)) continue;
      total += row.quantity;
    }
  }
  return total;
}

/** true si el producto tiene al menos una foto real (no placeholder). */
function hasRealImage(p: Product): boolean {
  const byColor = p.imagesByColor ?? {};
  return Object.values(byColor).some((arr) => Array.isArray(arr) && arr.length > 0);
}

export const RAILS: Record<RailId, RailDefinition> = {
  bestsellers: {
    id: "bestsellers",
    title: "Los cascos más vendidos",
    subtitle: "Ordenados por unidades vendidas reales en nuestra tienda.",
    enabled: true,
    limit: 8,
    resolve: (ctx) => {
      const rows = ctx.products
        .filter((p) => p.category === "cascos" && hasRealImage(p))
        .map((p) => ({ p, sales: productSales(p, ctx) }))
        .filter((x) => x.sales > 0)
        .sort((a, b) => b.sales - a.sales);
      // Evitar repetidos: una sola tarjeta por marca+modelo.
      const seen = new Set<string>();
      const out: Product[] = [];
      for (const { p } of rows) {
        const key = `${norm(p.brand ?? "")}|${norm(p.model ?? "")}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(p);
      }
      return out;
    },
  },


  // ── Preparados para el futuro (activar cambiando `enabled` a true) ──────
  "top-rated": {
    id: "top-rated",
    title: "Mejor valorados",
    subtitle: "Los productos con mejores reseñas de nuestros clientes.",
    enabled: false,
    limit: 8,
    resolve: ({ products, ratingsByCode }) =>
      products
        .map((p) => ({ p, r: ratingsByCode.get(p.code) }))
        .filter((x) => x.r && x.r.count >= 3)
        .sort((a, b) => b.r!.average - a.r!.average || b.r!.count - a.r!.count)
        .map((x) => x.p),
  },

  new: {
    id: "new",
    title: "Novedades",
    subtitle: "Lo último que llegó a la tienda.",
    enabled: false,
    limit: 8,
    resolve: ({ products }) => products.filter((p) => p.isNew),
  },

  offers: {
    id: "offers",
    title: "Ofertas destacadas",
    subtitle: "Precios especiales por tiempo limitado.",
    enabled: false,
    limit: 8,
    // Cuando exista `compareAtPrice` en el catálogo, filtrar por descuento aquí.
    resolve: ({ products }) => products.filter((p) => p.featured),
  },
};

export function resolveRail(id: RailId, ctx: RailContext): Product[] {
  const def = RAILS[id];
  if (!def.enabled) return [];
  return def.resolve(ctx).slice(0, def.limit);
}
