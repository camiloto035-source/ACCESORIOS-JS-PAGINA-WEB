// Sección genérica de productos. Añadir una nueva sección = registrar un rail
// en src/lib/product-rails.ts y renderizar <ProductRail id="..." />.
import { ProductCard } from "./product-card";
import { RAILS, resolveRail, type RailContext, type RailId } from "@/lib/product-rails";

export function ProductRail({
  id,
  ctx,
  loading = false,
}: {
  id: RailId;
  ctx: RailContext;
  loading?: boolean;
}) {
  const def = RAILS[id];
  const items = resolveRail(id, ctx);
  if (!def.enabled) return null;
  if (loading) return null;
  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h2 className="font-display text-2xl font-black sm:text-3xl">{def.title}</h2>
      {def.subtitle && <p className="mt-1 text-sm text-muted-foreground">{def.subtitle}</p>}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((p) => (
          <ProductCard key={p.code} product={p} />
        ))}
      </div>
    </section>
  );
}
