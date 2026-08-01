import { Link } from "@tanstack/react-router";
import { CATEGORIES } from "@/lib/products";
import { STORE } from "@/lib/config";
import logoAsset from "@/assets/accesorios-js-logo.jpeg.asset.json";
import { PaymentIcons } from "@/components/payment-icons";

const POLICY_LINKS: { to: "/politica-de-envios" | "/cambios-y-devoluciones" | "/garantia" | "/terminos-y-condiciones" | "/politica-de-privacidad"; label: string }[] = [
  { to: "/politica-de-envios", label: "Política de envíos" },
  { to: "/cambios-y-devoluciones", label: "Cambios y devoluciones" },
  { to: "/garantia", label: "Garantía" },
  { to: "/terminos-y-condiciones", label: "Términos y condiciones" },
  { to: "/politica-de-privacidad", label: "Política de privacidad" },
];


export function SiteFooter() {
  const socials = Object.entries(STORE.social).filter(([, url]) => Boolean(url));

  return (
    <footer className="mt-16 border-t border-border bg-card/30">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <img
              src={logoAsset.url}
              alt={`${STORE.name} logo`}
              width={48}
              height={48}
              className="h-12 w-12 rounded-full object-cover"
            />
            <div className="font-display text-xl font-black">{STORE.name}</div>
          </div>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Equipamiento y accesorios para motociclistas. Calidad, seguridad y estilo en cada ruta.
          </p>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Categorías</div>
          <ul className="mt-3 grid grid-cols-2 gap-1.5 text-sm">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link to="/catalogo" search={{ cat: c.slug }} className="text-foreground/80 hover:text-primary">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Contacto</div>
          <ul className="mt-3 space-y-1.5 text-sm text-foreground/80">
            <li>
              <a href={STORE.whatsappLink} target="_blank" rel="noreferrer" className="hover:text-primary">
                WhatsApp: {STORE.whatsappDisplay}
              </a>
            </li>
            <li>{STORE.address}</li>
            <li>
              <Link to="/contacto" className="hover:text-primary">
                Página de contacto
              </Link>
            </li>
            {socials.length > 0 && (
              <li className="flex gap-3 pt-1">
                {socials.map(([name, url]) => (
                  <a key={name} href={url} className="capitalize hover:text-primary" target="_blank" rel="noreferrer">
                    {name}
                  </a>
                ))}
              </li>
            )}
          </ul>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Horario</div>
          <ul className="mt-3 space-y-1.5 text-sm text-foreground/80">
            {STORE.hours.map((h) => (
              <li key={h.label}>
                <div className="font-medium">{h.label}</div>
                <div className="text-muted-foreground">{h.hours}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Información
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
              {POLICY_LINKS.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-foreground/80 hover:text-primary">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Medios de pago
            </div>
            <PaymentIcons className="mt-3" />
            <p className="mt-2 text-[11px] text-muted-foreground">
              Íconos de referencia. Los medios reales se confirman al pedido.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {STORE.name}. Todos los derechos reservados. ·{" "}
        <Link to="/admin" className="hover:text-primary">
          Admin
        </Link>
      </div>
    </footer>
  );
}

