// Cliente oficial de la API de Loyverse. SERVER-ONLY.
// Nunca importar desde código de cliente. Solo desde createServerFn / server routes.
//
// Docs: https://developer.loyverse.com/docs/
//
// Autenticación: Bearer token en el header Authorization.
// El token se lee de process.env.LOYVERSE_ACCESS_TOKEN dentro de cada llamada
// (no en top-level) porque Cloudflare Workers inyecta env por request.

import type {
  LoyverseCategory,
  LoyverseInventoryLevel,
  LoyverseItem,
  LoyverseModifier,
  LoyverseReceipt,
  LoyverseStore,
  LoyverseWebhook,
  PaginatedResponse,
} from "./loyverse-types";

const API_BASE = "https://api.loyverse.com/v1.0";

// ── Caché en memoria del worker (best-effort; se pierde entre instancias) ──
interface CacheEntry<T> {
  value: T;
  expires: number;
}
const cache = new Map<string, CacheEntry<unknown>>();
const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 minutos

function cacheGet<T>(key: string): T | undefined {
  const hit = cache.get(key);
  if (!hit) return undefined;
  if (hit.expires < Date.now()) {
    cache.delete(key);
    return undefined;
  }
  return hit.value as T;
}

function cacheSet<T>(key: string, value: T, ttlMs = DEFAULT_TTL_MS): void {
  cache.set(key, { value, expires: Date.now() + ttlMs });
}

export function invalidateLoyverseCache(prefix?: string): void {
  if (!prefix) {
    cache.clear();
    return;
  }
  for (const key of cache.keys()) if (key.startsWith(prefix)) cache.delete(key);
}

// ── HTTP wrapper con manejo de errores ────────────────────────────────────
export class LoyverseApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public body?: unknown,
  ) {
    super(message);
    this.name = "LoyverseApiError";
  }
}

function getToken(): string {
  const token = process.env.LOYVERSE_ACCESS_TOKEN;
  if (!token) throw new LoyverseApiError(500, "LOYVERSE_ACCESS_TOKEN not configured");
  return token;
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const url = path.startsWith("http") ? path : `${API_BASE}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new LoyverseApiError(res.status, `Loyverse ${res.status}: ${text.slice(0, 200)}`, text);
  }
  return (await res.json()) as T;
}

// ── Paginación con cursor ────────────────────────────────────────────────
async function fetchAllPaginated<T>(
  path: string,
  arrayKey: keyof PaginatedResponse<T>,
  pageSize = 250,
): Promise<T[]> {
  const results: T[] = [];
  let cursor: string | undefined;
  let safety = 0;
  do {
    const qp = new URLSearchParams({ limit: String(pageSize) });
    if (cursor) qp.set("cursor", cursor);
    const page = await apiFetch<PaginatedResponse<T>>(`${path}?${qp.toString()}`);
    const items = (page[arrayKey] as T[] | undefined) ?? [];
    results.push(...items);
    cursor = page.cursor;
    safety++;
    if (safety > 100) break; // defensa contra loops
  } while (cursor);
  return results;
}

// ── Endpoints públicos ────────────────────────────────────────────────────

export async function getItems(opts: { force?: boolean } = {}): Promise<LoyverseItem[]> {
  const key = "items";
  if (!opts.force) {
    const hit = cacheGet<LoyverseItem[]>(key);
    if (hit) return hit;
  }
  const items = await fetchAllPaginated<LoyverseItem>("/items", "items");
  cacheSet(key, items);
  return items;
}

export async function getCategories(opts: { force?: boolean } = {}): Promise<LoyverseCategory[]> {
  const key = "categories";
  if (!opts.force) {
    const hit = cacheGet<LoyverseCategory[]>(key);
    if (hit) return hit;
  }
  const cats = await fetchAllPaginated<LoyverseCategory>("/categories", "categories");
  cacheSet(key, cats);
  return cats;
}

export async function getInventoryLevels(
  opts: { force?: boolean } = {},
): Promise<LoyverseInventoryLevel[]> {
  const key = "inventory";
  if (!opts.force) {
    const hit = cacheGet<LoyverseInventoryLevel[]>(key);
    if (hit) return hit;
  }
  const levels = await fetchAllPaginated<LoyverseInventoryLevel>(
    "/inventory",
    "inventory_levels",
  );
  // Stock cambia más rápido: TTL más corto (2 min).
  cacheSet(key, levels, 2 * 60 * 1000);
  return levels;
}

export async function getStores(opts: { force?: boolean } = {}): Promise<LoyverseStore[]> {
  const key = "stores";
  if (!opts.force) {
    const hit = cacheGet<LoyverseStore[]>(key);
    if (hit) return hit;
  }
  const res = await apiFetch<PaginatedResponse<LoyverseStore>>("/stores");
  const stores = res.stores ?? [];
  cacheSet(key, stores, 30 * 60 * 1000);
  return stores;
}

export async function getModifiers(opts: { force?: boolean } = {}): Promise<LoyverseModifier[]> {
  const key = "modifiers";
  if (!opts.force) {
    const hit = cacheGet<LoyverseModifier[]>(key);
    if (hit) return hit;
  }
  const mods = await fetchAllPaginated<LoyverseModifier>("/modifiers", "modifiers");
  cacheSet(key, mods);
  return mods;
}

/**
 * Recibos (ventas) desde una fecha dada. Paginado por cursor.
 * `createdAtMin` en ISO-8601. Cacheado por ventana para no golpear la API.
 */
export async function getReceipts(opts: {
  createdAtMin: string;
  storeId?: string;
  force?: boolean;
  ttlMs?: number;
  maxPages?: number;
}): Promise<LoyverseReceipt[]> {
  const key = `receipts:${opts.createdAtMin}:${opts.storeId ?? "all"}`;
  if (!opts.force) {
    const hit = cacheGet<LoyverseReceipt[]>(key);
    if (hit) return hit;
  }

  const results: LoyverseReceipt[] = [];
  let cursor: string | undefined;
  let pages = 0;
  const maxPages = opts.maxPages ?? 40; // 40 x 250 = 10.000 recibos

  do {
    const qp = new URLSearchParams({ limit: "250", created_at_min: opts.createdAtMin });
    if (opts.storeId) qp.set("store_id", opts.storeId);
    if (cursor) qp.set("cursor", cursor);
    const page = await apiFetch<PaginatedResponse<LoyverseReceipt>>(`/receipts?${qp.toString()}`);
    results.push(...((page.receipts as LoyverseReceipt[] | undefined) ?? []));
    cursor = page.cursor;
    pages++;
  } while (cursor && pages < maxPages);

  // Ventas cambian poco a nivel de ranking: TTL largo (6 h por defecto).
  cacheSet(key, results, opts.ttlMs ?? 6 * 60 * 60 * 1000);
  return results;
}

export async function listWebhooks(): Promise<LoyverseWebhook[]> {
  const res = await apiFetch<PaginatedResponse<LoyverseWebhook>>("/webhooks");
  return res.webhooks ?? [];
}

export async function createWebhook(url: string, events: string[]): Promise<LoyverseWebhook> {
  return apiFetch<LoyverseWebhook>("/webhooks", {
    method: "POST",
    body: JSON.stringify({ url, events }),
  });
}

// ── Health check simple para diagnósticos ────────────────────────────────
export async function loyverseHealthCheck(): Promise<{
  ok: boolean;
  storeName?: string;
  itemCount?: number;
  error?: string;
}> {
  try {
    const stores = await getStores();
    const items = await getItems();
    return {
      ok: true,
      storeName: stores[0]?.name,
      itemCount: items.length,
    };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
