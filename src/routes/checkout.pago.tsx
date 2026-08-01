import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CreditCard, Landmark, Smartphone, ShieldCheck, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/products";
import { getShipping, loadCheckout, type ShippingMethodId } from "@/lib/checkout";
import { STORE } from "@/lib/config";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { saveLastOrder, generateOrderNumber } from "@/routes/gracias";

export const Route = createFileRoute("/checkout/pago")({
  head: () => ({
    meta: [
      { title: "Pago — Accesorios JS" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PagoPage,
});

type Method = "tarjeta" | "pse" | "nequi" | "daviplata";

const methods: { id: Method; label: string; icon: typeof CreditCard; desc: string }[] = [
  { id: "tarjeta", label: "Tarjeta débito/crédito", icon: CreditCard, desc: "Visa, Mastercard, Amex" },
  { id: "pse", label: "PSE", icon: Landmark, desc: "Débito desde tu banco" },
  { id: "nequi", label: "Nequi", icon: Smartphone, desc: "Pago rápido con celular" },
  { id: "daviplata", label: "Daviplata", icon: Smartphone, desc: "Pago rápido con celular" },
];

function PagoPage() {
  const { detailedItems, total, whatsappUrl, clear } = useCart();
  const navigate = useNavigate();
  const data = loadCheckout();
  const [selected, setSelected] = useState<Method>("tarjeta");
  const [showModal, setShowModal] = useState(false);

  const shipping = useMemo(
    () => getShipping((data?.shippingMethod ?? "cali_domicilio") as ShippingMethodId),
    [data],
  );
  const grandTotal = total + shipping.price;

  if (detailedItems.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-black">Tu carrito está vacío</h1>
        <Link to="/catalogo" className="mt-6 inline-flex rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">
          Ir al catálogo
        </Link>
      </div>
    );
  }

  if (!data?.firstName) {
    // No completó el paso anterior
    navigate({ to: "/checkout" });
    return null;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <button
        onClick={() => (window.history.length > 1 ? window.history.back() : undefined)}
        className="mb-3 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Volver
      </button>
      <Breadcrumbs items={[{ label: "Carrito", to: "/carrito" }, { label: "Checkout", to: "/checkout" }, { label: "Pago" }]} />
      <h1 className="font-display text-3xl font-black sm:text-4xl">Elige tu método de pago</h1>
      <p className="mt-1 text-sm text-muted-foreground">Pago 100% seguro. Tus datos están protegidos.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="grid gap-3 sm:grid-cols-2">
            {methods.map((m) => {
              const active = selected === m.id;
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelected(m.id)}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                    active ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border hover:border-primary/60"
                  }`}
                >
                  <div className={`grid h-10 w-10 place-items-center rounded-md ${active ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold">{m.label}</div>
                    <div className="text-xs text-muted-foreground">{m.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-start gap-2 rounded-md border border-border bg-secondary/30 p-3 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
            <p>
              Pasarela de pago en línea próximamente (Wompi). Por ahora, al continuar registramos tu pedido y
              nos contactamos por WhatsApp para confirmar y coordinar el pago.
            </p>
          </div>

          <button
            onClick={() => {
              // Registra el pedido temporal y navega a /gracias.
              // Cuando se integre Wompi, este handler debe reemplazarse por
              // la apertura del widget de pago; la navegación a /gracias solo
              // debe ocurrir cuando el pago sea aprobado (vía redirect/webhook).
              const orderNumber = generateOrderNumber();
              saveLastOrder({
                orderNumber,
                createdAt: new Date().toISOString(),
                total: grandTotal,
                subtotal: total,
                shippingLabel: shipping.label,
                shippingPrice: shipping.price,
                customer: {
                  name: `${data.firstName ?? ""} ${data.lastName ?? ""}`.trim(),
                  phone: data.phone ?? "",
                  email: data.email ?? "",
                  address: `${data.address ?? ""}, ${data.city ?? ""}, ${data.department ?? ""}`,
                },
                items: detailedItems.map((i) => ({
                  title: `${i.product.brand} ${i.product.model} — ${i.color} · ${i.size}`,
                  qty: i.qty,
                  subtotal: i.subtotal,
                })),
                paymentMethod: selected,
              });
              clear();
              navigate({ to: "/gracias" });
            }}
            className="mt-5 w-full rounded-md bg-primary py-4 text-base font-bold text-primary-foreground hover:bg-primary/90"
          >
            Continuar · {formatPrice(grandTotal)}
          </button>

          <button
            onClick={() => setShowModal(true)}
            className="mt-2 w-full rounded-md border border-border py-3 text-sm font-semibold hover:bg-secondary"
          >
            Coordinar por WhatsApp
          </button>
        </div>

        <aside className="h-fit rounded-xl border border-border bg-card p-5 lg:sticky lg:top-20">
          <h2 className="font-display text-lg font-black">Resumen del pedido</h2>
          <div className="mt-3 space-y-1 text-xs text-muted-foreground">
            <div><strong className="text-foreground/80">{data.firstName} {data.lastName}</strong></div>
            <div>{data.phone} · {data.email}</div>
            <div>{data.address}, {data.city}, {data.department}</div>
          </div>
          <div className="mt-4 space-y-1.5 border-t border-border pt-4 text-sm">
            <Row label="Subtotal" value={formatPrice(total)} />
            <Row label={`Envío · ${shipping.label}`} value={shipping.price === 0 ? "Gratis" : formatPrice(shipping.price)} />
          </div>
          <div className="mt-3 flex items-baseline justify-between border-t border-border pt-3">
            <span className="text-sm font-semibold text-muted-foreground">Total</span>
            <span className="font-display text-2xl font-black">{formatPrice(grandTotal)}</span>
          </div>
          <Link to="/checkout" className="mt-3 block text-center text-xs text-muted-foreground hover:text-foreground">
            Editar datos
          </Link>
        </aside>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <h3 className="font-display text-xl font-black">Pago próximamente disponible</h3>
              <button onClick={() => setShowModal(false)} aria-label="Cerrar" className="rounded-md p-1 hover:bg-secondary">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Estamos habilitando la pasarela para <strong className="text-foreground">{methods.find((m) => m.id === selected)?.label}</strong>.
              Mientras tanto, coordina tu pago con un asesor por WhatsApp — te confirmamos disponibilidad y te
              enviamos link de Nequi / Daviplata / transferencia según prefieras.
            </p>
            <a
              href={buildWaOrder(data, detailedItems, grandTotal, selected)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-whatsapp py-3 text-sm font-bold text-whatsapp-foreground hover:opacity-90"
            >
              Continuar por WhatsApp
            </a>
            <button
              onClick={() => setShowModal(false)}
              className="mt-2 w-full rounded-md border border-border py-2.5 text-sm font-semibold hover:bg-secondary"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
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

function buildWaOrder(
  data: ReturnType<typeof loadCheckout>,
  items: ReturnType<typeof useCart>["detailedItems"],
  total: number,
  method: string,
) {
  const lines: string[] = [
    "Hola Accesorios JS, quiero confirmar mi pedido:",
    "",
    `Nombre: ${data?.firstName ?? ""} ${data?.lastName ?? ""}`,
    `Teléfono: ${data?.phone ?? ""}`,
    `Correo: ${data?.email ?? ""}`,
    `Dirección: ${data?.address ?? ""}, ${data?.city ?? ""}, ${data?.department ?? ""}`,
    "",
    "Productos:",
  ];
  for (const i of items) {
    lines.push(`• ${i.qty}× ${i.product.brand} ${i.product.model} — ${i.color} · ${i.size} — ${formatPrice(i.subtotal)}`);
  }
  lines.push("", `Total: ${formatPrice(total)}`, `Método de pago preferido: ${method}`);
  return `https://wa.me/${STORE.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
}
