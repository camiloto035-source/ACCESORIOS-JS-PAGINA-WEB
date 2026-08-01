import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, Home, MessageCircle } from "lucide-react";
import { formatPrice } from "@/lib/products";
import { STORE } from "@/lib/config";
import { Breadcrumbs } from "@/components/breadcrumbs";

/**
 * Página de agradecimiento post-compra.
 *
 * IMPORTANTE — Google Ads Conversion Tracking:
 * Cuando tengas el Conversion ID y Conversion Label de Google Ads,
 * reemplaza los placeholders abajo (AW-XXXXXXXXXX y XXXXXXXXXXX).
 *
 * Docs: https://support.google.com/google-ads/answer/6095821
 */

const LAST_ORDER_KEY = "motogear.lastOrder.v1";

export interface LastOrderSnapshot {
  orderNumber: string;
  createdAt: string;
  total: number;
  subtotal: number;
  shippingLabel: string;
  shippingPrice: number;
  customer: { name: string; phone: string; email: string; address: string };
  items: { title: string; qty: number; subtotal: number }[];
  paymentMethod?: string;
}

export function saveLastOrder(snapshot: LastOrderSnapshot) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(snapshot));
  } catch {
    /* noop */
  }
}

function loadLastOrder(): LastOrderSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(LAST_ORDER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function generateOrderNumber() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `AJS-${ymd}-${rand}`;
}

export const Route = createFileRoute("/gracias")({
  head: () => ({
    meta: [
      { title: "¡Gracias por tu compra! — Accesorios JS" },
      {
        name: "description",
        content:
          "Tu pedido en Accesorios JS Cali fue recibido correctamente. En breve te contactamos por WhatsApp para confirmar los detalles.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: GraciasPage,
});

function GraciasPage() {
  const [order, setOrder] = useState<LastOrderSnapshot | null>(null);

  useEffect(() => {
    setOrder(loadLastOrder());

    // ============================================================
    // GOOGLE ADS CONVERSION TRACKING — INSERTAR AQUÍ
    // ============================================================
    // 1. Reemplaza AW-CONVERSION_ID por tu ID de conversión de Google Ads
    //    (ej: AW-1234567890)
    // 2. Reemplaza CONVERSION_LABEL por el label de la conversión
    //    (ej: AbC-D_efG12345)
    // 3. Descomenta el bloque para activarlo.
    //
    // También asegúrate de cargar el gtag.js base en src/routes/__root.tsx:
    //   <script async src="https://www.googletagmanager.com/gtag/js?id=AW-CONVERSION_ID"></script>
    //
    // const snap = loadLastOrder();
    // if (typeof window !== "undefined" && (window as any).gtag && snap) {
    //   (window as any).gtag("event", "conversion", {
    //     send_to: "AW-CONVERSION_ID/CONVERSION_LABEL",
    //     value: snap.total,
    //     currency: "COP",
    //     transaction_id: snap.orderNumber,
    //   });
    // }
    //
    // GA4 (opcional) — evento purchase:
    // if (typeof window !== "undefined" && (window as any).gtag && snap) {
    //   (window as any).gtag("event", "purchase", {
    //     transaction_id: snap.orderNumber,
    //     value: snap.total,
    //     currency: "COP",
    //     items: snap.items.map((i) => ({ item_name: i.title, quantity: i.qty, price: i.subtotal / i.qty })),
    //   });
    // }
    // ============================================================
  }, []);

  const waHref = order
    ? `https://wa.me/${STORE.whatsappNumber}?text=${encodeURIComponent(
        `Hola Accesorios JS, acabo de generar el pedido ${order.orderNumber}. Quiero confirmar los detalles.`,
      )}`
    : `https://wa.me/${STORE.whatsappNumber}`;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Carrito", to: "/carrito" }, { label: "Checkout", to: "/checkout" }, { label: "Gracias" }]} />

      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-primary/10 text-primary">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-black sm:text-4xl">¡Gracias por tu compra!</h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Recibimos tu pedido correctamente. En breve te contactamos por WhatsApp para confirmar los detalles y
            coordinar el pago y el envío.
          </p>

          {order && (
            <div className="mt-5 rounded-md border border-border bg-secondary/40 px-4 py-2 text-sm">
              <span className="text-muted-foreground">Número de pedido: </span>
              <strong className="font-mono">{order.orderNumber}</strong>
            </div>
          )}
        </div>

        {order && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div>
              <h2 className="font-display text-base font-black">Resumen del pedido</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {order.items.map((i, idx) => (
                  <li key={idx} className="flex justify-between gap-2">
                    <span className="text-muted-foreground">
                      {i.qty}× {i.title}
                    </span>
                    <span className="whitespace-nowrap font-medium">{formatPrice(i.subtotal)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 space-y-1.5 border-t border-border pt-4 text-sm">
                <Row label="Subtotal" value={formatPrice(order.subtotal)} />
                <Row
                  label={`Envío · ${order.shippingLabel}`}
                  value={order.shippingPrice === 0 ? "Gratis" : formatPrice(order.shippingPrice)}
                />
              </div>
              <div className="mt-3 flex items-baseline justify-between border-t border-border pt-3">
                <span className="text-sm font-semibold text-muted-foreground">Total</span>
                <span className="font-display text-2xl font-black">{formatPrice(order.total)}</span>
              </div>
            </div>

            <div>
              <h2 className="font-display text-base font-black">Datos de contacto</h2>
              <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                <div className="text-foreground">{order.customer.name}</div>
                <div>{order.customer.phone}</div>
                <div>{order.customer.email}</div>
                <div>{order.customer.address}</div>
              </div>
              <h3 className="mt-5 font-display text-base font-black">¿Qué sigue?</h3>
              <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>1. Te contactamos por WhatsApp en las próximas horas.</li>
                <li>2. Confirmamos disponibilidad y coordinamos el pago.</li>
                <li>3. Preparamos y enviamos tu pedido.</li>
              </ol>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-whatsapp px-5 py-3 text-sm font-bold text-whatsapp-foreground hover:opacity-90"
          >
            <MessageCircle className="h-4 w-4" /> Contactar por WhatsApp
          </a>
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-secondary px-5 py-3 text-sm font-semibold hover:bg-secondary/70"
          >
            <Home className="h-4 w-4" /> Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="whitespace-nowrap font-semibold">{value}</span>
    </div>
  );
}
