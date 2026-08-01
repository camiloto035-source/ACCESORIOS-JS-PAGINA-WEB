import { createFileRoute, Link } from "@tanstack/react-router";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";
import { ArrowLeft, Search, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useCategories, useProducts } from "@/lib/catalog-store";
import { formatPrice, productTotalStock } from "@/lib/products";
import { ProductCard } from "@/components/product-card";

const searchSchema = z.object({
  cat: fallback(z.string().optional(), undefined),
  type: fallback(z.string().optional(), undefined),
  gender: fallback(z.enum(["Hombre", "Mujer"]).optional(), undefined),
  brand: fallback(z.string().optional(), undefined),
  q: fallback(z.string().optional(), undefined),
  max: fallback(z.number().optional(), undefined),
  size: fallback(z.string().optional(), undefined),
  color: fallback(z.string().optional(), undefined),
  avail: fallback(z.enum(["in", "all"]).optional(), undefined),
});

// Orden preferido para tipos de casco.
const HELMET_TYPE_ORDER = ["Cerrado", "Abatible", "Abierto", "Cross", "Infantil"];

// Tipos visibles para chaquetas (whitelist — se muestran aunque no haya stock).
const JACKET_TYPES = ["Protección", "Cortaviento", "Reflectiva"];
const JACKET_GENDERS = ["Hombre", "Mujer"] as const;

// Whitelists de tipos para Impermeables y Maleteros.
const IMPERMEABLE_TYPES = ["Sudadera", "Siliconado", "PVC"];
const MALETERO_TYPES = ["35L", "40L", "45L"];

export const Route = createFileRoute("/catalogo")({
  head: () => ({
    meta: [
      { title: "Catálogo de cascos y accesorios para moto — Accesorios JS Cali" },
      { name: "description", content: "Catálogo completo: cascos, chaquetas, impermeables, maleteros, chalecos y accesorios para moto en Cali. Envío a toda Colombia." },
      { property: "og:title", content: "Catálogo — Accesorios JS Cali" },
      { property: "og:description", content: "Explora cascos, chaquetas, impermeables, maleteros y accesorios para motociclistas en Cali." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.accesoriosjs.com/catalogo" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Catálogo — Accesorios JS Cali" },
      { name: "twitter:description", content: "Cascos, chaquetas, impermeables, maleteros y accesorios en Cali." },
    ],
    links: [{ rel: "canonical", href: "https://www.accesoriosjs.com/catalogo" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Catálogo Accesorios JS",
          url: "https://www.accesoriosjs.com/catalogo",
          isPartOf: { "@type": "WebSite", name: "Accesorios JS", url: "https://www.accesoriosjs.com" },
          about: ["Cascos para moto", "Chaquetas para moto", "Impermeables para moto", "Maleteros para moto", "Accesorios para moto"],
          inLanguage: "es-CO",
        }),
      },
    ],
  }),
  validateSearch: zodValidator(searchSchema),
  component: Catalogo,
});


function Catalogo() {
  const { cat, type, gender, brand, q, max, size, color, avail } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [openFilters, setOpenFilters] = useState(false);
  const PRODUCTS = useProducts();
  const CATEGORIES = useCategories();

  const isCascos = cat === "cascos";
  const isChaquetas = cat === "chaquetas";
  const isImpermeables = cat === "impermeables";
  const isMaleteros = cat === "maleteros";
  const showTypeSelector = isCascos || isChaquetas || isImpermeables || isMaleteros;

  const maxPrice = useMemo(
    () => (PRODUCTS.length ? Math.max(...PRODUCTS.map((p) => p.basePrice)) : 0),
    [PRODUCTS],
  );

  // Tipos disponibles dentro de la categoría seleccionada.
  const typesForCategory = useMemo(() => {
    if (!cat) return [] as string[];
    if (isChaquetas) return JACKET_TYPES;
    if (isImpermeables) return IMPERMEABLE_TYPES;
    if (isMaleteros) return MALETERO_TYPES;
    const set = new Set<string>();
    for (const p of PRODUCTS) {
      if (p.category === cat && p.type) set.add(p.type);
    }
    const arr = Array.from(set);
    if (isCascos) {
      arr.sort((a, b) => {
        const ia = HELMET_TYPE_ORDER.indexOf(a);
        const ib = HELMET_TYPE_ORDER.indexOf(b);
        if (ia === -1 && ib === -1) return a.localeCompare(b);
        if (ia === -1) return 1;
        if (ib === -1) return -1;
        return ia - ib;
      });
    } else {
      arr.sort();
    }
    return arr;
  }, [PRODUCTS, cat, isCascos, isChaquetas, isImpermeables, isMaleteros]);

  // Marcas disponibles para categoría + tipo.
  const brandsForFilter = useMemo(() => {
    const base = PRODUCTS.filter((p) => {
      if (cat && p.category !== cat) return false;
      if (type && p.type !== type) return false;
      return true;
    });
    return Array.from(new Set(base.map((p) => p.brand))).sort();
  }, [PRODUCTS, cat, type]);

  const scoped = useMemo(
    () =>
      PRODUCTS.filter((p) => {
        if (cat && p.category !== cat) return false;
        if (type && p.type !== type) return false;
        if (brand && p.brand !== brand) return false;
        return true;
      }),
    [PRODUCTS, cat, type, brand],
  );

  const sizesForFilter = useMemo(() => {
    const set = new Set<string>();
    for (const p of scoped) for (const s of p.sizes) set.add(s);
    return Array.from(set).sort();
  }, [scoped]);

  const colorsForFilter = useMemo(() => {
    const set = new Set<string>();
    for (const p of scoped) for (const c of p.colors) set.add(c);
    return Array.from(set).sort();
  }, [scoped]);

  const results = useMemo(() => {
    const term = (q ?? "").toLowerCase().trim();
    return PRODUCTS.filter((p) => {
      if (cat && p.category !== cat) return false;
      if (isChaquetas && gender && p.gender !== gender) return false;
      if (type && p.type !== type) return false;
      if (brand && p.brand !== brand) return false;
      if (max && p.basePrice > max) return false;
      if (size && !p.sizes.includes(size)) return false;
      if (color && !p.colors.includes(color)) return false;
      if (avail === "in" && productTotalStock(p) <= 0) return false;
      if (term) {
        const hay = `${p.brand} ${p.model} ${p.colors.join(" ")} ${p.code} ${p.description}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [cat, isChaquetas, gender, type, brand, q, max, size, color, avail, PRODUCTS]);

  const update = (patch: Record<string, string | number | undefined>) =>
    navigate({ search: (prev: Record<string, unknown>) => ({ ...prev, ...patch }) });

  const setCategory = (slug: string | undefined) =>
    navigate({ search: () => ({ cat: slug }) as Record<string, unknown> });

  const setType = (t: string | undefined) => {
    navigate({
      search: (prev: Record<string, unknown>) => {
        const next: Record<string, unknown> = { ...prev, type: t };
        delete next.brand;
        delete next.size;
        delete next.color;
        return next;
      },
    });
  };

  const setGender = (g: "Hombre" | "Mujer" | undefined) => {
    navigate({
      search: (prev: Record<string, unknown>) => {
        const next: Record<string, unknown> = { ...prev, gender: g };
        delete next.brand;
        delete next.size;
        delete next.color;
        return next;
      },
    });
  };

  // Chips activos (sin categoría ni búsqueda, esas ya tienen su UI dedicada).
  const activeChips: { label: string; clear: () => void }[] = [];
  if (cat) {
    const c = CATEGORIES.find((x) => x.slug === cat);
    if (c) activeChips.push({ label: `${c.icon} ${c.name}`, clear: () => setCategory(undefined) });
  }
  if (isChaquetas && gender) activeChips.push({ label: gender, clear: () => setGender(undefined) });
  if (type) activeChips.push({ label: type, clear: () => setType(undefined) });
  if (brand) activeChips.push({ label: brand, clear: () => update({ brand: undefined }) });
  if (size) activeChips.push({ label: `Talla ${size}`, clear: () => update({ size: undefined }) });
  if (color) activeChips.push({ label: color, clear: () => update({ color: undefined }) });
  if (avail === "in") activeChips.push({ label: "En stock", clear: () => update({ avail: undefined }) });
  if (max) activeChips.push({ label: `Hasta ${formatPrice(max)}`, clear: () => update({ max: undefined }) });

  // Conteo de filtros activos para el botón (excluye búsqueda, categoría y tipo).
  const activeFilterCount =
    (brand ? 1 : 0) +
    (size ? 1 : 0) +
    (color ? 1 : 0) +
    (avail === "in" ? 1 : 0) +
    (max ? 1 : 0);

  const clearAllFilters = () => {
    navigate({
      search: (prev: Record<string, unknown>) => ({
        cat: (prev as { cat?: string }).cat,
        type: (prev as { type?: string }).type,
        gender: (prev as { gender?: "Hombre" | "Mujer" }).gender,
        q: (prev as { q?: string }).q,
      }),
    });
  };

  // Panel de filtros (marca, precio, talla, color, disponibilidad — sin tipo).
  const FiltersPanel = (
    <div className="space-y-6">


      {brandsForFilter.length > 0 && (
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Marca</div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => update({ brand: undefined })}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                !brand ? "border-primary bg-primary/15 text-primary" : "border-border hover:border-primary/60"
              }`}
            >
              Todas
            </button>
            {brandsForFilter.map((b) => (
              <button
                key={b}
                onClick={() => update({ brand: brand === b ? undefined : b })}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  brand === b ? "border-primary bg-primary/15 text-primary" : "border-border hover:border-primary/60"
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="price-max" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Precio máximo</label>
          <div className="text-xs font-semibold text-foreground">{formatPrice(max ?? maxPrice)}</div>
        </div>
        <input
          id="price-max"
          type="range"
          aria-label="Precio máximo"
          min={PRODUCTS.length ? Math.min(...PRODUCTS.map((p) => p.basePrice)) : 0}
          max={maxPrice}
          step={10000}
          value={max ?? maxPrice}
          onChange={(e) => update({ max: Number(e.target.value) })}
          className="w-full accent-[var(--primary)]"
        />
      </div>


      {sizesForFilter.length > 0 && (
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Talla</div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => update({ size: undefined })}
              className={`rounded-full border px-3 py-1 text-xs transition ${
                !size ? "border-primary bg-primary/15 text-primary" : "border-border hover:border-primary/60"
              }`}
            >
              Todas
            </button>
            {sizesForFilter.map((s) => (
              <button
                key={s}
                onClick={() => update({ size: size === s ? undefined : s })}
                className={`rounded-full border px-3 py-1 text-xs transition ${
                  size === s ? "border-primary bg-primary/15 text-primary" : "border-border hover:border-primary/60"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {colorsForFilter.length > 0 && (
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Color</div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => update({ color: undefined })}
              className={`rounded-full border px-3 py-1 text-xs transition ${
                !color ? "border-primary bg-primary/15 text-primary" : "border-border hover:border-primary/60"
              }`}
            >
              Todos
            </button>
            {colorsForFilter.map((c) => (
              <button
                key={c}
                onClick={() => update({ color: color === c ? undefined : c })}
                className={`rounded-full border px-3 py-1 text-xs transition ${
                  color === c ? "border-primary bg-primary/15 text-primary" : "border-border hover:border-primary/60"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Disponibilidad</div>
        <label className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-secondary/50">
          <input
            type="checkbox"
            checked={avail === "in"}
            onChange={(e) => update({ avail: e.target.checked ? "in" : undefined })}
            className="h-4 w-4 accent-[var(--primary)]"
          />
          Solo productos en stock
        </label>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6">
      <div className="mb-3">
        <Link
          to="/"
          className="mb-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al inicio
        </Link>
        <h1 className="font-display text-2xl font-black sm:text-3xl">Catálogo</h1>
        <p className="text-xs text-muted-foreground">
          {results.length} {results.length === 1 ? "producto" : "productos"}
        </p>
      </div>


      {/* Buscador + botón filtros */}
      <div className="mb-3 flex gap-2">
        <div className="relative flex-1 min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            aria-label="Buscar productos"
            value={q ?? ""}
            onChange={(e) => update({ q: e.target.value || undefined })}
            placeholder="Buscar marca, modelo, código..."
            className="w-full rounded-md border border-input bg-card pl-10 pr-3 py-2.5 text-sm outline-none transition focus:border-primary"
          />

        </div>
        <button
          onClick={() => setOpenFilters(true)}
          className={`shrink-0 inline-flex items-center gap-2 rounded-md border px-3 py-2.5 text-sm font-medium transition ${
            activeFilterCount > 0
              ? "border-primary bg-primary/15 text-primary"
              : "border-border bg-card hover:border-primary/60"
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>Filtros{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
        </button>
      </div>

      {/* Categorías (siempre visibles) */}
      <div className="-mx-4 mb-3 overflow-x-auto px-4 sm:-mx-6 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex gap-2 pb-1">
          <button
            onClick={() => setCategory(undefined)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
              !cat ? "border-primary bg-primary/15 text-primary" : "border-border bg-card hover:border-primary/60"
            }`}
          >
            Todas
          </button>
          {CATEGORIES.map((c) => {
            const active = cat === c.slug;
            return (
              <button
                key={c.slug}
                onClick={() => setCategory(active ? undefined : c.slug)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition ${
                  active ? "border-primary bg-primary/15 text-primary" : "border-border bg-card hover:border-primary/60"
                }`}
              >
                <span>{c.icon}</span>
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selector horizontal de género (solo chaquetas) */}
      {isChaquetas && (
        <div className="-mx-4 mb-3 overflow-x-auto px-4 sm:-mx-6 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex gap-2 pb-1">
            <button
              onClick={() => setGender(undefined)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                !gender ? "border-primary bg-primary/15 text-primary" : "border-border bg-card hover:border-primary/60"
              }`}
            >
              Todos
            </button>
            {JACKET_GENDERS.map((g) => (
              <button
                key={g}
                onClick={() => setGender(gender === g ? undefined : g)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  gender === g ? "border-primary bg-primary/15 text-primary" : "border-border bg-card hover:border-primary/60"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Selector horizontal de tipo (cascos o chaquetas) */}
      {showTypeSelector && typesForCategory.length > 0 && (
        <div className="-mx-4 mb-3 overflow-x-auto px-4 sm:-mx-6 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex gap-2 pb-1">
            <button
              onClick={() => setType(undefined)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                !type ? "border-primary bg-primary/15 text-primary" : "border-border bg-card hover:border-primary/60"
              }`}
            >
              Todos
            </button>
            {typesForCategory.map((t) => (
              <button
                key={t}
                onClick={() => setType(type === t ? undefined : t)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  type === t ? "border-primary bg-primary/15 text-primary" : "border-border bg-card hover:border-primary/60"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chips activos */}

      {activeChips.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {activeChips.map((chip, i) => (
            <button
              key={i}
              onClick={chip.clear}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary"
            >
              {chip.label} <X className="h-3 w-3" />
            </button>
          ))}
          {activeFilterCount > 0 && (
            <button
              onClick={clearAllFilters}
              className="text-xs font-semibold text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
            >
              Limpiar todo
            </button>
          )}
        </div>
      )}

      {/* Resultados */}
      <div>
        <h2 className="sr-only">Productos</h2>

        {results.length === 0 ? (
          <div className="rounded-xl border border-border bg-card/40 p-10 text-center">
            <div className="text-base font-semibold">No se encontraron productos</div>
            <p className="mt-1 text-sm text-muted-foreground">Prueba ajustando los filtros o la búsqueda.</p>
            <Link to="/catalogo" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
              Limpiar filtros
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {results.map((p) => (
              <ProductCard key={p.code} product={p} />
            ))}
          </div>
        )}
      </div>

      {/* Panel de filtros: lateral en escritorio, bottom sheet en móvil */}
      {openFilters && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpenFilters(false)} />

          {/* Desktop: lateral derecho */}
          <div className="absolute inset-y-0 right-0 hidden w-[85%] max-w-sm flex-col border-l border-border bg-background shadow-xl sm:flex">
            <div className="flex items-center justify-between border-b border-border p-5">
              <div className="font-display text-lg font-black">
                Filtros{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
              </div>
              <button onClick={() => setOpenFilters(false)} className="rounded-md p-2 hover:bg-secondary">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{FiltersPanel}</div>
            <div className="flex gap-2 border-t border-border p-4">
              {activeFilterCount > 0 && (
                <button
                  onClick={clearAllFilters}
                  className="flex-1 rounded-md border border-border py-3 text-sm font-semibold hover:border-primary/60"
                >
                  Limpiar
                </button>
              )}
              <button
                onClick={() => setOpenFilters(false)}
                className="flex-1 rounded-md bg-primary py-3 text-sm font-semibold text-primary-foreground"
              >
                Ver {results.length} productos
              </button>
            </div>
          </div>

          {/* Móvil: bottom sheet */}
          <div className="absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-2xl border-t border-border bg-background shadow-2xl sm:hidden">
            <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-muted" />
            <div className="flex items-center justify-between px-5 pt-3 pb-2">
              <div className="font-display text-lg font-black">
                Filtros{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
              </div>
              <button onClick={() => setOpenFilters(false)} className="rounded-md p-2 hover:bg-secondary">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 pb-4">{FiltersPanel}</div>
            <div className="flex gap-2 border-t border-border p-4">
              {activeFilterCount > 0 && (
                <button
                  onClick={clearAllFilters}
                  className="flex-1 rounded-md border border-border py-3 text-sm font-semibold"
                >
                  Limpiar
                </button>
              )}
              <button
                onClick={() => setOpenFilters(false)}
                className="flex-1 rounded-md bg-primary py-3 text-sm font-semibold text-primary-foreground"
              >
                Ver {results.length} productos
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
