// Store reactivo del catálogo. Persistencia en localStorage. Semilla inicial
// generada desde el Excel del negocio (src/data/inventory-seed.json).
//
// Diseñado para migrar después a Supabase: la forma de los datos coincide
// con lo que tendría una tabla `products` + `product_variants`.
import { useSyncExternalStore } from "react";
import seed from "@/data/inventory-seed.json";

export type CategorySlug = string;

export interface Category {
  slug: CategorySlug;
  name: string;
  folder: string;
  description: string;
  icon: string;
}

export interface Variant {
  sku: string;
  color: string;
  size: string;
  stock: number;
  price: number;
  cost?: number;
}

export interface Product {
  code: string;
  category: CategorySlug;
  brand: string;
  model: string;
  type?: string;
  /** Género aplicable (usado principalmente en chaquetas). */
  gender?: "Hombre" | "Mujer";
  description: string;
  basePrice: number;
  colors: string[];
  sizes: string[];
  variants: Variant[];
  /** Imágenes por color: ["data:image/...", "/ruta.jpg"]. */
  imagesByColor?: Record<string, string[]>;
  /**
   * Sub-variantes de "calca" (diseño) por color. Opcional.
   * Estructura: { [color]: { [nombreCalca]: string[] } }
   * Cuando existe, la página de producto muestra un selector de calca
   * debajo de la imagen y las fotos mostradas provienen de la calca activa.
   */
  calcasByColor?: Record<string, Record<string, string[]>>;
  featured?: boolean;
  isNew?: boolean;
}

export interface CatalogSnapshot {
  version: number;
  categories: Category[];
  products: Product[];
  updatedAt: number;
}

const STORAGE_KEY = "motogear.catalog.v1";

const SEED_VERSION = (seed as { version?: number }).version ?? 1;

function mergeSeedImages(stored: CatalogSnapshot): CatalogSnapshot {
  // Al subir de versión el seed es autoridad para: catálogo de productos,
  // categorías, variantes (stock/precio/talla/color), tipo, género y colores.
  // Se preservan únicamente las imágenes que el usuario haya subido por color
  // desde el panel admin.
  const seedProducts = seed.products as Product[];
  const storedByCode = new Map(stored.products.map((p) => [p.code, p] as const));
  const products = seedProducts.map((s) => {
    const prev = storedByCode.get(s.code);
    const merged: Record<string, string[]> = {};
    for (const c of s.colors) {
      const existing = prev?.imagesByColor?.[c];
      const seedImgs = s.imagesByColor?.[c];
      if (existing && existing.length > 0) merged[c] = existing;
      else if (seedImgs) merged[c] = seedImgs;
    }
    return { ...s, imagesByColor: merged };
  });
  return {
    ...stored,
    categories: seed.categories as Category[],
    products,
    version: SEED_VERSION,
  };
}


function loadInitial(): CatalogSnapshot {
  const base: CatalogSnapshot = {
    version: SEED_VERSION,
    categories: seed.categories as Category[],
    products: seed.products as Product[],
    updatedAt: 0,
  };
  if (typeof window === "undefined") return base;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CatalogSnapshot;
      if (parsed && parsed.products) {
        if ((parsed.version ?? 1) < SEED_VERSION) return mergeSeedImages(parsed);
        return parsed;
      }
    }
  } catch {
    /* ignore */
  }
  return base;
}

let snapshot: CatalogSnapshot = loadInitial();
const listeners = new Set<() => void>();

function persist() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    /* quota / private mode */
  }
}

function emit() {
  for (const l of listeners) l();
}

function setSnapshot(next: CatalogSnapshot) {
  snapshot = { ...next, updatedAt: Date.now() };
  persist();
  emit();
}

// ── API pública ────────────────────────────────────────────────────────────

export function getCatalogSnapshot(): CatalogSnapshot {
  return snapshot;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

// Únicas categorías visibles en el catálogo público.
export const PUBLIC_CATEGORIES: string[] = [
  "cascos",
  "chaquetas",
  "impermeables",
  "chalecos",
  "maleteros",
  "accesorios",
];

// Categorías temporalmente ocultas del catálogo público.
export const HIDDEN_CATEGORIES: CategorySlug[] = ["guantes"];

// Marcas de accesorios ocultas del catálogo público (permanecen en el dataset
// y en el panel admin, pero no se muestran al cliente). Para volver a
// mostrarlas, borrar la entrada del set.
export const HIDDEN_ACCESSORY_BRANDS = new Set<string>([
  "PULPO",
  "TAPA",
  "TAPA ICH",
  "TORNILLO",
  "SISTEMA ICH",
  "CARGADOR",
  "EVILLA",
]);

function isPubliclyVisible(p: Product): boolean {
  if (!PUBLIC_CATEGORIES.includes(p.category)) return false;
  if (HIDDEN_CATEGORIES.includes(p.category)) return false;
  if (p.category === "accesorios" && HIDDEN_ACCESSORY_BRANDS.has(p.brand)) return false;
  // Ocultar productos sin stock en ninguna variante (sincronizado con Loyverse).
  const totalStock = p.variants.reduce((s, v) => s + (v.stock ?? 0), 0);
  if (totalStock <= 0) return false;
  return true;
}


export function useCatalog(): CatalogSnapshot {
  return useSyncExternalStore(subscribe, getCatalogSnapshot, getCatalogSnapshot);
}

/** Todos los productos (uso interno / admin). */
export function useAllProducts(): Product[] {
  return useCatalog().products;
}

/** Todas las categorías (uso interno / admin). */
export function useAllCategories(): Category[] {
  return useCatalog().categories;
}

/** Productos visibles en el catálogo público (excluye categorías ocultas). */
export function useProducts(): Product[] {
  return useCatalog().products.filter(isPubliclyVisible);
}

/** Categorías visibles en el catálogo público (lista blanca). */
export function useCategories(): Category[] {
  const cats = useCatalog().categories.filter(
    (c) => PUBLIC_CATEGORIES.includes(c.slug) && !HIDDEN_CATEGORIES.includes(c.slug),
  );
  return [...cats].sort(
    (a, b) => PUBLIC_CATEGORIES.indexOf(a.slug) - PUBLIC_CATEGORIES.indexOf(b.slug),
  );
}

export function useProduct(code: string): Product | undefined {
  const list = useCatalog().products;
  return list.find((p) => p.code === code);
}

// ── Integración con Loyverse ──────────────────────────────────────────────
// Merge-por-SKU: el seed conserva imágenes, SEO y descripciones; Loyverse
// sobrescribe stock y precio cuando el SKU coincide. Los ítems nuevos de
// Loyverse se añaden como productos adicionales (con code prefijado LV-).
export interface LoyverseMergeInput {
  categories: Category[];
  products: Product[];
}

export function applyLoyverseCatalog(loyverse: LoyverseMergeInput): {
  matchedVariants: number;
  addedProducts: number;
  skippedProducts: number;
} {
  const stats = { matchedVariants: 0, addedProducts: 0, skippedProducts: 0 };

  const skuIndex = new Map<string, { code: string; idx: number }>();
  for (const p of snapshot.products) {
    p.variants.forEach((v, idx) => {
      if (v.sku) skuIndex.set(v.sku, { code: p.code, idx });
    });
  }

  const products = snapshot.products.map((p) => ({ ...p, variants: [...p.variants] }));
  const byCode = new Map(products.map((p) => [p.code, p] as const));

  for (const lv of loyverse.products) {
    let anyMatched = false;
    for (const lvVar of lv.variants) {
      const ref = lvVar.sku ? skuIndex.get(lvVar.sku) : undefined;
      if (!ref) continue;
      const target = byCode.get(ref.code);
      if (!target) continue;
      const prev = target.variants[ref.idx];
      target.variants[ref.idx] = {
        ...prev,
        stock: lvVar.stock,
        price: lvVar.price > 0 ? lvVar.price : prev.price,
        cost: lvVar.cost ?? prev.cost,
      };
      stats.matchedVariants++;
      anyMatched = true;
    }
    if (!anyMatched) {
      if (!byCode.has(lv.code)) {
        products.push(lv);
        byCode.set(lv.code, lv);
        stats.addedProducts++;
      } else {
        stats.skippedProducts++;
      }
    }
  }

  for (const p of products) {
    const prices = p.variants.map((v) => v.price).filter((n) => n > 0);
    if (prices.length) p.basePrice = Math.min(...prices);
  }

  const knownSlugs = new Set(snapshot.categories.map((c) => c.slug));
  const categories = [...snapshot.categories];
  for (const c of loyverse.categories) {
    if (!knownSlugs.has(c.slug)) {
      categories.push(c);
      knownSlugs.add(c.slug);
    }
  }

  setSnapshot({ ...snapshot, products, categories });
  return stats;
}

// Hidratación: forzar re-lectura desde localStorage tras montaje del cliente
// (útil cuando la página fue renderizada en servidor con sólo la semilla).
export function hydrateFromStorage() {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as CatalogSnapshot;
    if (parsed && parsed.products && parsed.updatedAt !== snapshot.updatedAt) {
      snapshot = parsed;
      emit();
    }
  } catch {
    /* ignore */
  }
}

// ── Mutaciones (usadas desde el panel admin) ───────────────────────────────

export function upsertProduct(product: Product) {
  const products = [...snapshot.products];
  const idx = products.findIndex((p) => p.code === product.code);
  if (idx >= 0) products[idx] = product;
  else products.push(product);
  setSnapshot({ ...snapshot, products });
}

export function deleteProduct(code: string) {
  setSnapshot({
    ...snapshot,
    products: snapshot.products.filter((p) => p.code !== code),
  });
}

export function updateProduct(code: string, patch: Partial<Product>) {
  const products = snapshot.products.map((p) => (p.code === code ? { ...p, ...patch } : p));
  setSnapshot({ ...snapshot, products });
}

export function updateVariant(
  code: string,
  sku: string,
  patch: Partial<Pick<Variant, "stock" | "price" | "cost" | "color" | "size">>,
) {
  const products = snapshot.products.map((p) => {
    if (p.code !== code) return p;
    const variants = p.variants.map((v) => (v.sku === sku ? { ...v, ...patch } : v));
    let basePrice = p.basePrice;
    const prices = variants.map((v) => v.price).filter((n) => n > 0);
    if (prices.length) basePrice = Math.min(...prices);
    return { ...p, variants, basePrice };
  });
  setSnapshot({ ...snapshot, products });
}

export function setProductImage(code: string, color: string, dataUrl: string) {
  const products = snapshot.products.map((p) => {
    if (p.code !== code) return p;
    const imagesByColor = { ...(p.imagesByColor ?? {}) };
    imagesByColor[color] = [dataUrl];
    return { ...p, imagesByColor };
  });
  setSnapshot({ ...snapshot, products });
}

export function clearProductImage(code: string, color: string) {
  const products = snapshot.products.map((p) => {
    if (p.code !== code) return p;
    const imagesByColor = { ...(p.imagesByColor ?? {}) };
    delete imagesByColor[color];
    return { ...p, imagesByColor };
  });
  setSnapshot({ ...snapshot, products });
}

export interface ImportResult {
  created: number;
  updated: number;
  variantsTouched: number;
  removed: number;
}

/**
 * Aplica el resultado de un parseo de Excel sobre el catálogo actual.
 * Por defecto NO borra productos faltantes (preserva trabajo manual).
 */
export function applyImport(
  parsed: Product[],
  options: { removeMissing?: boolean } = {},
): ImportResult {
  const result: ImportResult = { created: 0, updated: 0, variantsTouched: 0, removed: 0 };
  const map = new Map(snapshot.products.map((p) => [p.code, p] as const));

  for (const incoming of parsed) {
    const existing = map.get(incoming.code);
    if (!existing) {
      map.set(incoming.code, incoming);
      result.created++;
      result.variantsTouched += incoming.variants.length;
      continue;
    }
    // Merge: actualiza precio/stock por SKU, conserva imágenes y flags.
    const variantsBySku = new Map(existing.variants.map((v) => [v.sku, v] as const));
    for (const v of incoming.variants) {
      const prev = variantsBySku.get(v.sku);
      if (prev) variantsBySku.set(v.sku, { ...prev, ...v });
      else variantsBySku.set(v.sku, v);
      result.variantsTouched++;
    }
    const variants = [...variantsBySku.values()];
    const colors = Array.from(new Set(variants.map((v) => v.color)));
    const sizes = Array.from(new Set(variants.map((v) => v.size)));
    const prices = variants.map((v) => v.price).filter((n) => n > 0);
    const basePrice = prices.length ? Math.min(...prices) : existing.basePrice;
    map.set(incoming.code, {
      ...existing,
      brand: incoming.brand || existing.brand,
      model: incoming.model || existing.model,
      type: incoming.type || existing.type,
      category: incoming.category || existing.category,
      description: existing.description || incoming.description,
      variants,
      colors,
      sizes,
      basePrice,
    });
    result.updated++;
  }

  if (options.removeMissing) {
    const incomingCodes = new Set(parsed.map((p) => p.code));
    for (const code of [...map.keys()]) {
      if (!incomingCodes.has(code)) {
        map.delete(code);
        result.removed++;
      }
    }
  }

  setSnapshot({ ...snapshot, products: [...map.values()] });
  return result;
}

export function resetToSeed() {
  setSnapshot({
    version: 1,
    categories: seed.categories as Category[],
    products: seed.products as Product[],
    updatedAt: 0,
  });
}
