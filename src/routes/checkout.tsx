import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/products";
import {
  checkoutSchema,
  getShipping,
  loadCheckout,
  saveCheckout,
  shippingMethods,
  type CheckoutData,
  type ShippingMethodId,
} from "@/lib/checkout";
import { Breadcrumbs } from "@/components/breadcrumbs";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Accesorios JS" },
      { name: "description", content: "Finaliza tu compra de accesorios para moto en Accesorios JS Cali." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { detailedItems, total, count } = useCart();
  const navigate = useNavigate();
  const saved = loadCheckout();

  const [form, setForm] = useState<Partial<CheckoutData>>({
    shippingMethod: "cali_domicilio",
    ...saved,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (detailedItems.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-secondary text-muted-foreground">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-black">Tu carrito está vacío</h1>
        <p className="mt-2 text-sm text-muted-foreground">Agrega productos antes de continuar al checkout.</p>
        <Link to="/catalogo" className="mt-6 inline-flex rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">
          Ir al catálogo
        </Link>
      </div>
    );
  }

  const shipping = getShipping((form.shippingMethod ?? "cali_domicilio") as ShippingMethodId);
  const grandTotal = total + shipping.price;

  const update = <K extends keyof CheckoutData>(k: K, v: CheckoutData[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = checkoutSchema.safeParse(form);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as string;
        if (!errs[key]) errs[key] = issue.message;
      }
      setErrors(errs);
      // scroll al primer error
      requestAnimationFrame(() => {
        const el = document.querySelector<HTMLElement>("[data-error='true']");
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      return;
    }
    setErrors({});
    saveCheckout(parsed.data);
    navigate({ to: "/checkout/pago" });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <button
        onClick={() => (window.history.length > 1 ? window.history.back() : undefined)}
        className="mb-3 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Volver
      </button>
      <Breadcrumbs items={[{ label: "Carrito", to: "/carrito" }, { label: "Checkout" }]} />
      <h1 className="font-display text-3xl font-black sm:text-4xl">Checkout</h1>
      <p className="mt-1 text-sm text-muted-foreground">Completa tus datos para procesar el pedido.</p>

      <form onSubmit={handleSubmit} className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Section title="Datos de contacto">
            <Grid2>
              <Field label="Nombre" error={errors.firstName}>
                <input className={inputCls} value={form.firstName ?? ""} onChange={(e) => update("firstName", e.target.value)} autoComplete="given-name" />
              </Field>
              <Field label="Apellido" error={errors.lastName}>
                <input className={inputCls} value={form.lastName ?? ""} onChange={(e) => update("lastName", e.target.value)} autoComplete="family-name" />
              </Field>
              <Field label="Teléfono" error={errors.phone}>
                <input className={inputCls} type="tel" value={form.phone ?? ""} onChange={(e) => update("phone", e.target.value)} autoComplete="tel" placeholder="322 000 0000" />
              </Field>
              <Field label="Correo" error={errors.email}>
                <input className={inputCls} type="email" value={form.email ?? ""} onChange={(e) => update("email", e.target.value)} autoComplete="email" />
              </Field>
            </Grid2>
          </Section>

          <Section title="Dirección de envío">
            <Grid2>
              <Field label="Departamento" error={errors.department}>
                <input className={inputCls} value={form.department ?? ""} onChange={(e) => update("department", e.target.value)} placeholder="Valle del Cauca" autoComplete="address-level1" />
              </Field>
              <Field label="Ciudad" error={errors.city}>
                <input className={inputCls} value={form.city ?? ""} onChange={(e) => update("city", e.target.value)} placeholder="Cali" autoComplete="address-level2" />
              </Field>
              <Field label="Dirección" error={errors.address} full>
                <input className={inputCls} value={form.address ?? ""} onChange={(e) => update("address", e.target.value)} placeholder="Cra 15 #8-100" autoComplete="street-address" />
              </Field>
              <Field label="Barrio (opcional)" error={errors.neighborhood} full>
                <input className={inputCls} value={form.neighborhood ?? ""} onChange={(e) => update("neighborhood", e.target.value)} />
              </Field>
              <Field label="Observaciones (opcional)" error={errors.notes} full>
                <textarea className={`${inputCls} min-h-[80px]`} value={form.notes ?? ""} onChange={(e) => update("notes", e.target.value)} placeholder="Ej: referencia, horario de entrega…" />
              </Field>
            </Grid2>
          </Section>

          <Section title="Método de envío">
            <div className="space-y-2">
              {shippingMethods.map((m) => {
                const active = form.shippingMethod === m.id;
                return (
                  <label
                    key={m.id}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-md border p-3 transition ${
                      active ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="ship"
                        className="mt-1 accent-primary"
                        checked={active}
                        onChange={() => update("shippingMethod", m.id)}
                      />
                      <div>
                        <div className="text-sm font-semibold">{m.label}</div>
                        <div className="text-xs text-muted-foreground">{m.eta}</div>
                      </div>
                    </div>
                    <div className="text-sm font-bold">{m.price === 0 ? "Gratis" : formatPrice(m.price)}</div>
                  </label>
                );
              })}
            </div>
          </Section>
        </div>

        <aside className="h-fit rounded-xl border border-border bg-card p-5 lg:sticky lg:top-20">
          <h2 className="font-display text-lg font-black">Resumen</h2>
          <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto text-sm">
            {detailedItems.map((i) => (
              <li key={i.key} className="flex justify-between gap-2">
                <span className="text-muted-foreground">
                  {i.qty}× {i.product.brand} {i.product.model}
                </span>
                <span className="whitespace-nowrap font-medium">{formatPrice(i.subtotal)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-1.5 border-t border-border pt-4 text-sm">
            <Row label={`Productos (${count})`} value={formatPrice(total)} />
            <Row label="Envío" value={shipping.price === 0 ? "Gratis" : formatPrice(shipping.price)} />
          </div>
          <div className="mt-3 flex items-baseline justify-between border-t border-border pt-3">
            <span className="text-sm font-semibold text-muted-foreground">Total</span>
            <span className="font-display text-2xl font-black">{formatPrice(grandTotal)}</span>
          </div>
          <button type="submit" className="mt-5 w-full rounded-md bg-primary py-3.5 text-sm font-bold text-primary-foreground hover:bg-primary/90">
            Continuar al pago
          </button>
          <Link to="/carrito" className="mt-2 block text-center text-xs text-muted-foreground hover:text-foreground">
            Editar carrito
          </Link>
        </aside>
      </form>
    </div>
  );
}

const inputCls =
  "w-full rounded-md border border-border bg-background px-3 py-2.5 text-sm outline-none transition focus:border-primary";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="font-display text-lg font-black">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}
function Grid2({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>;
}
function Field({ label, error, full, children }: { label: string; error?: string; full?: boolean; children: React.ReactNode }) {
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`} data-error={error ? "true" : undefined}>
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-destructive">{error}</span>}
    </label>
  );
}
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}
