import { Link } from "@tanstack/react-router";
import { formatPrice, productTotalStock, type Product } from "@/lib/products";
import { ProductImage } from "./product-image";

export function ProductCard({ product }: { product: Product }) {
  const totalStock = productTotalStock(product);
  return (
    <Link
      to="/producto/$code"
      params={{ code: product.code }}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card transition hover:border-primary/60 hover:shadow-glow"
    >
      <div className="relative aspect-square overflow-hidden bg-card">
        <ProductImage product={product} className="h-full w-full object-contain object-center p-2" />

        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {product.isNew && (
            <span className="rounded-md bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
              Nuevo
            </span>
          )}
          {product.featured && (
            <span className="rounded-md border border-border bg-background/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-foreground backdrop-blur">
              Destacado
            </span>
          )}
        </div>
        {product.variants.length === 0 ? (
          <div className="absolute inset-x-0 bottom-0 bg-background/85 px-2 py-1 text-center text-[10px] font-bold uppercase tracking-wider text-muted-foreground backdrop-blur">
            Pendiente de inventario
          </div>
        ) : totalStock === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70 text-sm font-bold uppercase tracking-wider text-foreground">
            Agotado
          </div>
        ) : null}
      </div>
      {(() => {
        const clean = (v?: string) => (v && v.trim() && v.trim() !== "—" ? v.trim() : "");
        const isAcc = product.category === "accesorios";
        const model = clean(product.model);
        const type = clean(product.type);
        const desc = isAcc ? (model || type) : (model || "\u00A0");
        return (
          <div className="flex flex-1 flex-col gap-1 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{product.brand}</p>
            <h3 className="line-clamp-1 text-sm font-semibold text-foreground">{desc}</h3>
            <div className="mt-auto flex items-end justify-between pt-2">
              <span className="font-display text-lg font-bold text-foreground">{product.basePrice > 0 ? formatPrice(product.basePrice) : "Consultar"}</span>
              <span className="text-[11px] text-muted-foreground">
                {product.colors.length} {product.colors.length === 1 ? "color" : "colores"}
              </span>
            </div>
          </div>
        );
      })()}
    </Link>
  );
}
