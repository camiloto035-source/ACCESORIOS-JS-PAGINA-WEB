// Capa de compatibilidad: la API histórica del catálogo ahora lee del store
// reactivo basado en localStorage + semilla del Excel.
// Componentes reactivos deben usar los hooks `useProducts`, `useProduct`,
// `useCategories` del store. Estas helpers siguen disponibles para utilidades
// no reactivas (carrito, formateo, búsquedas puntuales).

import {
  getCatalogSnapshot,
  useCategories,
  useProducts,
  type Category,
  type CategorySlug,
  type Product,
  type Variant,
} from "./catalog-store";

export type { Category, CategorySlug, Product, Variant };
export { useCategories, useProducts };

/** Lista actual de categorías (snapshot no reactivo). */
export const CATEGORIES = new Proxy([] as Category[], {
  get(_t, prop, recv) {
    return Reflect.get(getCatalogSnapshot().categories, prop, recv);
  },
}) as Category[];

/** Lista actual de productos (snapshot no reactivo). */
export const PRODUCTS = new Proxy([] as Product[], {
  get(_t, prop, recv) {
    return Reflect.get(getCatalogSnapshot().products, prop, recv);
  },
}) as Product[];

export function getCategory(slug: string): Category | undefined {
  return getCatalogSnapshot().categories.find((c) => c.slug === slug);
}

export function getProduct(code: string): Product | undefined {
  return getCatalogSnapshot().products.find((p) => p.code === code);
}

export function getBrands(): string[] {
  return Array.from(new Set(getCatalogSnapshot().products.map((p) => p.brand))).sort();
}

export function getVariant(product: Product, color: string, size: string): Variant | undefined {
  return product.variants.find((v) => v.color === color && v.size === size);
}

export function productTotalStock(product: Product): number {
  return product.variants.reduce((s, v) => s + v.stock, 0);
}

export function getProductImages(product: Product, color?: string): string[] {
  const c = color ?? product.colors[0];
  const list = c ? product.imagesByColor?.[c] : undefined;
  if (list && list.length > 0) return list;
  // Si se pidió un color específico y no tiene imágenes propias, NO caer en
  // imágenes de otros colores: mostrar placeholder para evitar mezclas.
  if (!color) {
    const byColor = product.imagesByColor ?? {};
    for (const key of Object.keys(byColor)) {
      const arr = byColor[key];
      if (arr && arr.length > 0) return arr;
    }
  }
  const category = getCategory(product.category);
  const folder = category?.folder ?? "Accesorios";
  return [`/images/${folder}/_placeholder.jpg`];
}

export function getProductImage(product: Product, color?: string): string {
  return getProductImages(product, color)[0];
}


export function formatPrice(value: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value);
}
