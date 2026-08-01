import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Boxes, Package, Upload, Layers } from "lucide-react";
import { useMemo } from "react";
import { useAllProducts as useProducts } from "@/lib/catalog-store";
import { formatPrice } from "@/lib/products";

export const Route = createFileRoute("/admin/")({
  ssr: false,
  component: AdminHome,
});

function AdminHome() {
  const products = useProducts();

  const stats = useMemo(() => {
    let variants = 0,
      stock = 0,
      outOfStock = 0,
      lowStock = 0,
      inventoryValue = 0;
    for (const p of products) {
      for (const v of p.variants) {
        variants++;
        stock += v.stock;
        inventoryValue += v.stock * v.price;
        if (v.stock === 0) outOfStock++;
        else if (v.stock <= 2) lowStock++;
      }
    }
    return { products: products.length, variants, stock, outOfStock, lowStock, inventoryValue };
  }, [products]);

  const cards = [
    { label: "Productos", value: stats.products, icon: Package },
    { label: "Variantes (SKU)", value: stats.variants, icon: Layers },
    { label: "Unidades en stock", value: stats.stock, icon: Boxes },
    { label: "Agotados", value: stats.outOfStock, icon: AlertTriangle, accent: "text-destructive" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-black">Panel</h1>
        <p className="text-sm text-muted-foreground">Resumen de tu catálogo.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</span>
              <Icon className={`h-4 w-4 ${accent ?? "text-muted-foreground"}`} />
            </div>
            <div className={`mt-2 font-display text-3xl font-black ${accent ?? ""}`}>{value}</div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Valor estimado de inventario
            </div>
            <div className="mt-1 font-display text-2xl font-black">{formatPrice(stats.inventoryValue)}</div>
          </div>
          <div className="text-right text-xs text-muted-foreground">
            Calculado a precio de venta.
            <br />
            {stats.lowStock} variantes con stock bajo.
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          to="/admin/productos"
          className="group rounded-xl border border-border bg-card p-5 transition hover:border-primary/60 hover:shadow-glow"
        >
          <Package className="h-6 w-6 text-primary" />
          <h3 className="mt-3 font-display text-lg font-bold">Productos</h3>
          <p className="text-sm text-muted-foreground">
            Ver, buscar, editar precios, stock, imágenes y crear nuevos productos.
          </p>
        </Link>
        <Link
          to="/admin/importar"
          className="group rounded-xl border border-border bg-card p-5 transition hover:border-primary/60 hover:shadow-glow"
        >
          <Upload className="h-6 w-6 text-primary" />
          <h3 className="mt-3 font-display text-lg font-bold">Importar Excel</h3>
          <p className="text-sm text-muted-foreground">
            Sube tu archivo de inventario para sincronizar precios y existencias.
          </p>
        </Link>
      </div>
    </div>
  );
}
