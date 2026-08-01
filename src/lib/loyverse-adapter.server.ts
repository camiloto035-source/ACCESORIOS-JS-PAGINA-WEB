// Adaptador Loyverse → forma local (Product / Category / Variant).
// SERVER-ONLY (sufijo .server para bloquear import desde el bundle cliente).
//
// La UI actual no cambia: mapeamos los datos de Loyverse a la misma estructura
// que el JSON de semilla para que catálogo, ficha de producto, carrito, SEO,
// Wompi y Google Ads sigan funcionando exactamente igual.

import type { Category, Product, Variant } from "./catalog-store";
import type {
  LoyverseCategory,
  LoyverseInventoryLevel,
  LoyverseItem,
  LoyverseVariant,
} from "./loyverse-types";

// ── Normalización de nombres → slug ──────────────────────────────────────
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // quitar acentos
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Mapa de sinónimos: nombres típicos en Loyverse → slug canónico de la tienda.
// Añade entradas aquí cuando descubras nuevas variantes en tu Loyverse.
const CATEGORY_ALIASES: Record<string, string> = {
  cascos: "cascos",
  casco: "cascos",
  chaquetas: "chaquetas",
  chaqueta: "chaquetas",
  pijamas: "chaquetas",
  impermeables: "impermeables",
  impermeable: "impermeables",
  maleteros: "maleteros",
  maletero: "maleteros",
  chalecos: "chalecos",
  chaleco: "chalecos",
  accesorios: "accesorios",
  accesorio: "accesorios",
  guantes: "guantes",
  guante: "guantes",
  visores: "visores",
  visor: "visores",
  botas: "botas",
  bota: "botas",
  calzado: "botas",
  retrovisores: "accesorios",
  retrovisor: "accesorios",
  majas: "accesorios", // "mayas / mallas"
  maja: "accesorios",
};

function categorySlugFrom(name: string): string {
  const s = slugify(name);
  return CATEGORY_ALIASES[s] ?? s;
}

const CATEGORY_ICONS: Record<string, string> = {
  cascos: "helmet",
  chaquetas: "jacket",
  impermeables: "raincoat",
  maleteros: "case",
  chalecos: "vest",
  accesorios: "wrench",
};

// ── Adapters ─────────────────────────────────────────────────────────────
export function adaptCategory(cat: LoyverseCategory): Category {
  const slug = categorySlugFrom(cat.name);
  return {
    slug,
    name: cat.name,
    folder: cat.name,
    description: "",
    icon: CATEGORY_ICONS[slug] ?? "tag",
  };
}

function extractBrandModel(itemName: string): { brand: string; model: string } {
  // Heurística: si el nombre tiene ≥2 tokens, el primero (MAYÚSCULAS) suele
  // ser la marca. Ej: "ICH 3110 KID" → brand "ICH", model "3110 KID".
  const trimmed = itemName.trim();
  const tokens = trimmed.split(/\s+/);
  if (tokens.length >= 2 && tokens[0] === tokens[0].toUpperCase() && tokens[0].length >= 2) {
    return { brand: tokens[0], model: tokens.slice(1).join(" ") };
  }
  return { brand: trimmed, model: trimmed };
}

function variantColor(v: LoyverseVariant): string {
  return v.option1_value?.trim() || "Único";
}
function variantSize(v: LoyverseVariant): string {
  return v.option2_value?.trim() || v.option3_value?.trim() || "Único";
}

function priceOf(v: LoyverseVariant, storeId?: string): number {
  const store = storeId ? v.stores.find((s) => s.store_id === storeId) : v.stores[0];
  return store?.price ?? v.default_price ?? 0;
}

export interface AdaptOptions {
  /** Store de Loyverse desde donde tomar precio/stock. Por defecto la primera. */
  storeId?: string;
  /** Niveles de inventario por variant_id. */
  stockByVariantId?: Map<string, number>;
}

export function adaptItem(item: LoyverseItem, opts: AdaptOptions = {}): Product {
  const { brand, model } = extractBrandModel(item.item_name);
  const catSlug = "__PENDING__"; // se rellena en adaptCatalog con el mapa
  const variants: Variant[] = item.variants.map((v) => {
    const color = variantColor(v);
    const size = variantSize(v);
    const price = priceOf(v, opts.storeId);
    const stock = opts.stockByVariantId?.get(v.variant_id) ?? 0;
    return {
      sku: v.sku || v.variant_id,
      color,
      size,
      price,
      stock,
      cost: v.cost ?? undefined,
    };
  });

  const colors = Array.from(new Set(variants.map((v) => v.color)));
  const sizes = Array.from(new Set(variants.map((v) => v.size)));
  const prices = variants.map((v) => v.price).filter((n) => n > 0);
  const basePrice = prices.length ? Math.min(...prices) : 0;

  // Una sola imagen del item, replicada para cada color (evita huecos en la UI).
  const imagesByColor: Record<string, string[]> = {};
  if (item.image_url) {
    for (const c of colors) imagesByColor[c] = [item.image_url];
  }

  return {
    // Prefijo LV- para no colisionar con códigos del seed.
    code: `LV-${item.id}`,
    category: catSlug,
    brand,
    model,
    description: item.description ?? "",
    basePrice,
    colors,
    sizes,
    variants,
    imagesByColor: item.image_url ? imagesByColor : undefined,
  };
}

// ── Adaptación completa del catálogo ─────────────────────────────────────
export interface AdaptedCatalog {
  categories: Category[];
  products: Product[];
  meta: {
    storeId?: string;
    itemCount: number;
    variantCount: number;
    fetchedAt: number;
  };
}

export function adaptCatalog(input: {
  items: LoyverseItem[];
  categories: LoyverseCategory[];
  inventory: LoyverseInventoryLevel[];
  storeId?: string;
}): AdaptedCatalog {
  const { items, categories, inventory, storeId } = input;

  // Mapa category_id → slug local
  const catById = new Map<string, Category>();
  for (const c of categories) {
    if (c.deleted_at) continue;
    catById.set(c.id, adaptCategory(c));
  }

  // Mapa variant_id → stock (solo del store seleccionado si se pasa)
  const stockByVariantId = new Map<string, number>();
  for (const lvl of inventory) {
    if (storeId && lvl.store_id !== storeId) continue;
    const prev = stockByVariantId.get(lvl.variant_id) ?? 0;
    stockByVariantId.set(lvl.variant_id, prev + lvl.in_stock);
  }

  const products: Product[] = [];
  const usedCategorySlugs = new Set<string>();
  let variantCount = 0;

  for (const item of items) {
    if (item.deleted_at) continue;
    const cat = item.category_id ? catById.get(item.category_id) : undefined;
    const product = adaptItem(item, { storeId, stockByVariantId });
    product.category = cat?.slug ?? "accesorios";
    usedCategorySlugs.add(product.category);
    variantCount += product.variants.length;
    products.push(product);
  }

  // Categorías finales: solo las que tienen productos, deduplicadas por slug.
  const finalCategoriesMap = new Map<string, Category>();
  for (const c of catById.values()) {
    if (usedCategorySlugs.has(c.slug) && !finalCategoriesMap.has(c.slug)) {
      finalCategoriesMap.set(c.slug, c);
    }
  }
  // Fallback si un producto quedó en una categoría que no vino en /categories
  for (const slug of usedCategorySlugs) {
    if (!finalCategoriesMap.has(slug)) {
      finalCategoriesMap.set(slug, {
        slug,
        name: slug.charAt(0).toUpperCase() + slug.slice(1),
        folder: slug,
        description: "",
        icon: CATEGORY_ICONS[slug] ?? "tag",
      });
    }
  }

  return {
    categories: [...finalCategoriesMap.values()],
    products,
    meta: {
      storeId,
      itemCount: products.length,
      variantCount,
      fetchedAt: Date.now(),
    },
  };
}
