// Parser de Excel para el panel admin.
// Usa SheetJS (xlsx) en el navegador. Convierte las filas de la hoja
// `INVENTARIO` del archivo del negocio a la estructura `Product` del store.
//
// Las hojas `VENTAS`, `SALIDAS`, `RESUMEN DIARIO` se ignoran de momento,
// pero quedan accesibles a futuro vía `parseAuxiliarySheets()`.

import * as XLSX from "xlsx";
import type { Product, Variant } from "./catalog-store";

const CAT_MAP: Record<string, string> = {
  casco: "cascos",
  cascos: "cascos",
  chaqueta: "chaquetas",
  chaquetas: "chaquetas",
  guante: "guantes",
  guantes: "guantes",
  visor: "visores",
  visores: "visores",
  impermeable: "impermeables",
  impermeables: "impermeables",
  accesorio: "accesorios",
  accesorios: "accesorios",
  bota: "botas",
  botas: "botas",
  chaleco: "chalecos",
  chalecos: "chalecos",
  maletero: "maleteros",
  maleteros: "maleteros",
  maleta: "maleteros",
  capa: "impermeables",
  traje: "impermeables",
  maja: "accesorios",
  rodilleras: "accesorios",
};

function normalizeCategory(raw: string): string {
  const key = (raw || "").trim().toLowerCase();
  return CAT_MAP[key] ?? "accesorios";
}

function slugify(s: string): string {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function toNumber(v: unknown): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  const n = parseInt(String(v ?? "").replace(/[^0-9-]/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
}

interface RawRow {
  sku: string;
  category: string;
  brand: string;
  model: string;
  type: string;
  size: string;
  color: string;
  cost: number;
  price: number;
  stock: number;
}

const HEADER_ALIASES: Record<keyof RawRow, string[]> = {
  sku: ["sku interno", "sku", "código", "codigo"],
  category: ["categoría", "categoria"],
  brand: ["marca"],
  model: ["modelo"],
  type: ["tipo"],
  size: ["talla", "tamaño", "tamano"],
  color: ["color"],
  cost: ["precio costo", "costo"],
  price: ["precio venta", "precio", "venta"],
  stock: ["stock actual", "stock", "existencias"],
};

function buildHeaderMap(row: unknown[]): Partial<Record<keyof RawRow, number>> {
  const map: Partial<Record<keyof RawRow, number>> = {};
  row.forEach((cell, idx) => {
    const norm = String(cell ?? "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    for (const [field, aliases] of Object.entries(HEADER_ALIASES) as [keyof RawRow, string[]][]) {
      if (aliases.some((a) => norm === a.normalize("NFD").replace(/[\u0300-\u036f]/g, ""))) {
        map[field] = idx;
      }
    }
  });
  return map;
}

function readInventario(wb: XLSX.WorkBook): RawRow[] {
  const sheetName =
    wb.SheetNames.find((n) => n.trim().toLowerCase() === "inventario") ?? wb.SheetNames[0];
  if (!sheetName) return [];
  const ws = wb.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, blankrows: false });

  let header: Partial<Record<keyof RawRow, number>> | null = null;
  const rows: RawRow[] = [];
  for (const r of data) {
    if (!header) {
      const probe = buildHeaderMap(r);
      if (probe.sku !== undefined && probe.brand !== undefined) {
        header = probe;
      }
      continue;
    }
    const get = (k: keyof RawRow) => (header![k] !== undefined ? r[header![k]!] : "");
    const sku = String(get("sku") ?? "").trim();
    if (!sku) continue;
    rows.push({
      sku,
      category: String(get("category") ?? "").trim(),
      brand: String(get("brand") ?? "").trim() || "Genérico",
      model: String(get("model") ?? "").trim() || "—",
      type: String(get("type") ?? "").trim(),
      size: String(get("size") ?? "").trim() || "Único",
      color: String(get("color") ?? "").trim() || "Único",
      cost: toNumber(get("cost")),
      price: toNumber(get("price")),
      stock: toNumber(get("stock")),
    });
  }
  return rows;
}

export interface ParsedWorkbook {
  products: Product[];
  rowCount: number;
}

/** Parsea un ArrayBuffer de un archivo .xlsx y devuelve productos listos para upsert. */
export function parseInventoryWorkbook(buffer: ArrayBuffer): ParsedWorkbook {
  const wb = XLSX.read(buffer, { type: "array" });
  const rows = readInventario(wb);

  const products = new Map<string, Product>();
  for (const r of rows) {
    const cat = normalizeCategory(r.category);
    const code = [cat, slugify(r.brand), slugify(r.model)].filter(Boolean).join("-").toUpperCase();
    if (!products.has(code)) {
      products.set(code, {
        code,
        category: cat,
        brand: r.brand,
        model: r.model,
        type: r.type,
        description: [r.brand, r.model, r.type].filter(Boolean).join(" "),
        basePrice: r.price,
        colors: [],
        sizes: [],
        variants: [],
      });
    }
    const p = products.get(code)!;
    if (!p.colors.includes(r.color)) p.colors.push(r.color);
    if (!p.sizes.includes(r.size)) p.sizes.push(r.size);
    const variant: Variant = {
      sku: r.sku,
      color: r.color,
      size: r.size,
      stock: r.stock,
      price: r.price,
      cost: r.cost,
    };
    p.variants.push(variant);
    if (r.price && (!p.basePrice || r.price < p.basePrice)) p.basePrice = r.price;
  }

  return { products: [...products.values()], rowCount: rows.length };
}
