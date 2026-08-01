import { createFileRoute, Link } from "@tanstack/react-router";
import { PaymentIcons } from "@/components/payment-icons";
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/products";
import { ProductImage } from "@/components/product-image";

export const Route = createFileRoute("/carrito")({
  head: () => ({
    meta: [{ title: "Carrito — Accesorios JS" }],
  }),
  component: Carrito,
});

function Carrito() {
  const { detailedItems, total, setQty, remove, clear, whatsappUrl, count } = useCart();

  if (detailedItems.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-secondary text-muted-foreground">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-black">Tu carrito está vacío</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Explora el catálogo y agrega los productos que te interesan.
        </p>
        <Link
          to="/catalogo"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
        >
          Ir al catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <button
        onClick={() => (window.history.length > 1 ? window.history.back() : undefined)}
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Volver
      </button>
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-black sm:text-4xl">Carrito</h1>
          <p className="text-sm text-muted-foreground">
            {count} {count === 1 ? "producto" : "productos"}
          </p>
        </div>
        <button onClick={clear} className="text-xs font-semibold text-muted-foreground hover:text-destructive">
          Vaciar carrito
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <ul className="space-y-3">
          {detailedItems.map((item) => {
            const { key, product, color, size, qty, unitPrice, subtotal, variant } = item;
            const maxQty = variant?.stock ?? 99;
            return (
              <li
                key={key}
                className="grid grid-cols-[80px_1fr] gap-3 rounded-xl border border-border bg-card p-3 sm:grid-cols-[110px_1fr_auto] sm:gap-4 sm:p-4"
              >
                <Link
                  to="/producto/$code"
                  params={{ code: product.code }}
                  className="aspect-square overflow-hidden rounded-md border border-border bg-card"
                >
                  <ProductImage product={product} color={color} className="h-full w-full object-contain" />
                </Link>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-primary">{product.brand}</p>
                  <Link
                    to="/producto/$code"
                    params={{ code: product.code }}
                    className="line-clamp-2 text-sm font-semibold hover:text-primary"
                  >
                    {product.model}
                  </Link>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Color: <span className="font-medium text-foreground/80">{color}</span> · Talla:{" "}
                    <span className="font-medium text-foreground/80">{size}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">{formatPrice(unitPrice)} c/u</p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 sm:hidden">
                    <QtyControl qty={qty} max={maxQty} onChange={(n) => setQty(key, n)} />
                    <div className="text-right">
                      <div className="font-display text-base font-bold">{formatPrice(subtotal)}</div>
                      <button
                        onClick={() => remove(key)}
                        className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3" /> Quitar
                      </button>
                    </div>
                  </div>
                </div>

                <div className="hidden flex-col items-end justify-between sm:flex">
                  <button
                    onClick={() => remove(key)}
                    aria-label="Quitar"
                    className="rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <QtyControl qty={qty} max={maxQty} onChange={(n) => setQty(key, n)} />
                  <div className="font-display text-lg font-bold">{formatPrice(subtotal)}</div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="h-fit rounded-xl border border-border bg-card p-5 lg:sticky lg:top-20">
          <h2 className="font-display text-lg font-black">Resumen del pedido</h2>
          <div className="mt-4 space-y-2 text-sm">
            <Row label="Productos" value={String(count)} />
            <Row label="Subtotal" value={formatPrice(total)} />
            <Row label="Envío" value="A coordinar" muted />
          </div>
          <div className="mt-4 flex items-baseline justify-between border-t border-border pt-4">
            <span className="text-sm font-semibold text-muted-foreground">Total</span>
            <span className="font-display text-2xl font-black">{formatPrice(total)}</span>
          </div>

          <Link
            to="/checkout"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary py-3.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
          >
            Continuar al checkout
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-md bg-whatsapp py-3 text-sm font-bold text-whatsapp-foreground transition hover:opacity-90"
          >
            <svg viewBox="0 0 32 32" className="h-5 w-5" fill="currentColor" aria-hidden="true">
              <path d="M16 .5C7.4.5.5 7.4.5 16c0 2.8.8 5.5 2.2 7.9L.5 31.5l7.8-2.1A15.4 15.4 0 0 0 16 31.5c8.6 0 15.5-6.9 15.5-15.5S24.6.5 16 .5Zm7 19.2c-.4-.2-2.3-1.1-2.7-1.2-.4-.1-.6-.2-.9.2-.3.4-1 1.2-1.2 1.5-.2.2-.5.3-.9.1-2.3-1.2-3.9-2.1-5.5-4.7-.4-.7.4-.7 1.2-2.2.1-.2 0-.5 0-.7l-1.2-2.8c-.3-.7-.6-.6-.9-.6h-.7c-.2 0-.6.1-.9.4-.3.4-1.2 1.2-1.2 2.9 0 1.7 1.3 3.4 1.4 3.6.2.2 2.5 3.9 6.2 5.5 2.3 1 3.2 1 4.4.9.7-.1 2.3-.9 2.6-1.8.3-.9.3-1.6.2-1.8-.1-.2-.4-.3-.8-.5Z" />
            </svg>
            Pedir por WhatsApp
          </a>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Podrás elegir método de envío y pago en el checkout.
          </p>
          <div className="mt-4 border-t border-border pt-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Medios de pago aceptados
            </div>
            <PaymentIcons className="mt-2" />
          </div>
        </aside>

      </div>
    </div>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={muted ? "text-muted-foreground" : "font-semibold"}>{value}</span>
    </div>
  );
}

function QtyControl({ qty, max, onChange }: { qty: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="inline-flex items-center rounded-md border border-border bg-background">
      <button
        onClick={() => onChange(qty - 1)}
        className="grid h-9 w-9 place-items-center hover:bg-secondary"
        aria-label="Restar"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="w-8 text-center text-sm font-semibold">{qty}</span>
      <button
        onClick={() => onChange(Math.min(max, qty + 1))}
        className="grid h-9 w-9 place-items-center hover:bg-secondary"
        aria-label="Sumar"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
