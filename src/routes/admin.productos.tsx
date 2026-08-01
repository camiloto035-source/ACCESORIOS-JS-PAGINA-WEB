import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, Plus, AlertTriangle } from "lucide-react";
import { useAllCategories as useCategories, useAllProducts as useProducts } from "@/lib/catalog-store";
import { formatPrice, productTotalStock } from "@/lib/products";
import { ProductImage } from "@/components/product-image";

export const Route = createFileRoute("/admin/productos")({
  ssr: false,
  component: AdminProducts,
});

function AdminProducts() {
  const products = useProducts();
  const categories = useCategories();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("");
  const [state, setState] = useState<"all" | "out" | "low" | "ok">("all");

  const brands = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand))).sort(),
    [products],
  );
  const [brand, setBrand] = useState<string>("");

  const filtered = useMemo(() => {
    const term = q.toLowerCase().trim();
    return products.filter((p) => {
      if (cat && p.category !== cat) return false;
      if (brand && p.brand !== brand) return false;
      const total = productTotalStock(p);
      if (state === "out" && total !== 0) return false;
      if (state === "low" && (total === 0 || total > 4)) return false;
      if (state === "ok" && total <= 4) return false;
      if (term) {
        const hay = `${p.brand} ${p.model} ${p.code} ${p.colors.join(" ")}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [products, q, cat, brand, state]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-black">Productos</h1>
          <p className="text-sm text-muted-foreground">
            {filtered.length} de {products.length} producto(s)
          </p>
        </div>
        <Link
          to="/admin/producto/$code"
          params={{ code: "nuevo" }}
          className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> Nuevo producto
        </Link>
      </div>

      <div className="grid gap-2 rounded-xl border border-border bg-card p-3 md:grid-cols-[1fr_auto_auto_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar código, marca, modelo, color..."
            className="w-full rounded-md border border-input bg-background pl-10 pr-3 py-2 text-sm outline-none focus:border-primary"
          />
        </div>
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">Todas las marcas</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
        <select
          value={state}
          onChange={(e) => setState(e.target.value as "all" | "out" | "low" | "ok")}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">Todos</option>
          <option value="out">Agotados</option>
          <option value="low">Stock bajo (≤4)</option>
          <option value="ok">Con stock</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="min-w-full text-sm">
          <thead className="bg-secondary/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-3 py-2">Producto</th>
              <th className="px-3 py-2">Categoría</th>
              <th className="px-3 py-2">Variantes</th>
              <th className="px-3 py-2">Stock</th>
              <th className="px-3 py-2">Desde</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const total = productTotalStock(p);
              return (
                <tr key={p.code} className="border-t border-border">
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-md bg-secondary">
                        <ProductImage product={p} className="h-full w-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-semibold">
                          {p.brand} {p.model}
                        </div>
                        <div className="truncate text-xs text-muted-foreground">{p.code}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2 capitalize">{p.category}</td>
                  <td className="px-3 py-2">{p.variants.length}</td>
                  <td className="px-3 py-2">
                    {total === 0 ? (
                      <span className="inline-flex items-center gap-1 text-destructive">
                        <AlertTriangle className="h-3 w-3" /> 0
                      </span>
                    ) : total <= 4 ? (
                      <span className="text-amber-500">{total}</span>
                    ) : (
                      <span>{total}</span>
                    )}
                  </td>
                  <td className="px-3 py-2 font-semibold">{formatPrice(p.basePrice)}</td>
                  <td className="px-3 py-2 text-right">
                    <Link
                      to="/admin/producto/$code"
                      params={{ code: p.code }}
                      className="rounded-md border border-border bg-background px-2 py-1 text-xs font-medium hover:border-primary/60"
                    >
                      Editar
                    </Link>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-12 text-center text-sm text-muted-foreground">
                  No hay productos con esos filtros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
