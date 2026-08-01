// Landing SEO para búsquedas locales tipo "cascos moto Cali".
// Un único componente reutilizable, con configuración por categoría.
import { Link } from "@tanstack/react-router";
import { useProducts } from "@/lib/catalog-store";
import { ProductCard } from "@/components/product-card";
import { STORE } from "@/lib/config";
import { Breadcrumbs } from "@/components/breadcrumbs";

export interface LandingConfig {
  slug: string;
  category: string;
  h1: string;
  intro: string;
  seoText: string[];
}

export function CaliLanding({ config }: { config: LandingConfig }) {
  const products = useProducts().filter((p) => p.category === config.category).slice(0, 8);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: config.h1,
    url: `https://www.accesoriosjs.com/${config.slug}`,
    isPartOf: { "@type": "WebSite", name: "Accesorios JS", url: "https://www.accesoriosjs.com" },
    about: {
      "@type": "LocalBusiness",
      name: STORE.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: STORE.address,
        addressLocality: "Cali",
        addressRegion: "Valle del Cauca",
        addressCountry: "CO",
      },
      telephone: `+${STORE.whatsappNumber}`,
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs items={[{ label: config.h1 }]} />
      <h1 className="font-display text-4xl font-black sm:text-5xl">{config.h1}</h1>
      <p className="mt-3 max-w-3xl text-lg text-muted-foreground">{config.intro}</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          to="/catalogo"
          search={{ cat: config.category }}
          className="rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Ver catálogo completo
        </Link>
        <a
          href={`https://wa.me/${STORE.whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-md border border-border bg-card px-5 py-2.5 text-sm font-semibold hover:border-primary/60"
        >
          Escribir por WhatsApp
        </a>
      </div>

      {products.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-black">Destacados</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => <ProductCard key={p.code} product={p} />)}
          </div>
        </section>
      )}

      <section className="mt-12 space-y-4 leading-relaxed text-foreground/85">
        {config.seoText.map((t, i) => <p key={i}>{t}</p>)}
      </section>

      <section className="mt-10 rounded-xl border border-border bg-card p-6">
        <h2 className="font-display text-xl font-black">Visítanos en Cali</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          <strong className="text-foreground">{STORE.name}</strong> — {STORE.address}, {STORE.city}
        </p>
        <p className="text-sm text-muted-foreground">Horario: Lunes a Domingo, 8:00 AM – 6:00 PM</p>
        <p className="text-sm text-muted-foreground">WhatsApp: {STORE.whatsappDisplay}</p>
      </section>
    </div>
  );
}
