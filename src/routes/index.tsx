import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck, Truck, MessageCircle, Info } from "lucide-react";
import { useState } from "react";
import heroImg from "@/assets/hero-helmet.jpg";
import { useCategories, useProducts } from "@/lib/catalog-store";
import { ProductCard } from "@/components/product-card";
import { InfoModal } from "@/components/info-modal";
import { STORE } from "@/lib/config";
import { ProductRail } from "@/components/product-rail";
import { useTopSellers } from "@/hooks/use-top-sellers";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Accesorios JS Cali — Cascos y accesorios para moto" },
      {
        name: "description",
        content:
          "Tienda de accesorios para moto en Cali: cascos, chaquetas, impermeables, maleteros, visores y más. Envíos a todo Colombia. Pedidos por WhatsApp o pago en línea.",
      },
      {
        name: "keywords",
        content:
          "cascos para moto Cali, accesorios para moto Cali, impermeables para moto Cali, maleteros para moto Cali, visores para casco Cali, tienda de accesorios para moto Cali, Accesorios JS",
      },
      { property: "og:title", content: "Accesorios JS Cali — Cascos y accesorios para moto" },
      { property: "og:description", content: "Cascos, chaquetas, impermeables, maleteros y accesorios para moto en Cali." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.accesoriosjs.com/" },
      { property: "og:locale", content: "es_CO" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Accesorios JS Cali — Cascos y accesorios para moto" },
      { name: "twitter:description", content: "Catálogo de cascos, chaquetas, impermeables y más en Cali." },
    ],
    links: [{ rel: "canonical", href: "https://www.accesoriosjs.com/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Accesorios JS",
          url: "https://www.accesoriosjs.com",
          inLanguage: "es-CO",
          potentialAction: {
            "@type": "SearchAction",
            target: "https://www.accesoriosjs.com/catalogo?q={search_term_string}",
            "query-input": "required name=search_term_string",
          },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Accesorios JS",
          url: "https://www.accesoriosjs.com",
          logo: "https://www.accesoriosjs.com/og-image.jpg",
          sameAs: [
            "https://www.instagram.com/accesorioss_js/",
            "https://www.tiktok.com/@accesoriosjs1",
          ],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: "Accesorios JS",
          description: "Tienda de accesorios para moto en Cali: cascos, chaquetas, impermeables, maleteros y visores.",
          url: "https://www.accesoriosjs.com",
          telephone: "+57 322 593 7155",
          address: {
            "@type": "PostalAddress",
            streetAddress: "Cra 15 #8-100",
            addressLocality: "Cali",
            addressRegion: "Valle del Cauca",
            addressCountry: "CO",
          },
          openingHours: "Mo-Su 08:00-18:00",
          areaServed: "Cali, Valle del Cauca, Colombia",
          sameAs: [
            "https://www.instagram.com/accesorioss_js/",
            "https://www.tiktok.com/@accesoriosjs1",
          ],
        }),
      },
    ],

  }),
  component: Home,
});

function Home() {
  const products = useProducts();
  const categories = useCategories();
  const featured = products.filter((p) => p.featured).slice(0, 8);
  const fallbackFeatured = featured.length === 0 ? products.slice(0, 8) : featured;
  const news = products.filter((p) => p.isNew).slice(0, 4);
  const [infoOpen, setInfoOpen] = useState(false);
  const topSellers = useTopSellers();
  const railCtx = {
    products,
    salesBySku: topSellers.salesBySku,
    soldItems: topSellers.soldItems,
    ratingsByCode: new Map<string, { average: number; count: number }>(),
  };

  return (
    <div>
      <InfoModal open={infoOpen} onClose={() => setInfoOpen(false)} />
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0">
          <img
            src={heroImg}
            alt=""
            width={1600}
            height={1024}
            className="h-full w-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        </div>
        <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 sm:py-24 md:py-32">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Nueva temporada
            </span>
            <h1 className="mt-4 font-display text-4xl font-black leading-[1.05] sm:text-6xl md:text-7xl">
              Cascos y accesorios para moto en Cali — Equípate para{" "}
              <span className="text-gradient-red">la carretera</span>.
            </h1>

            <p className="mt-4 max-w-lg text-base text-foreground/80 sm:text-lg">
              Cascos, chaquetas, guantes y más. Protección certificada y diseño premium para motociclistas exigentes.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/catalogo"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition hover:bg-primary/90"
              >
                Ver catálogo <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/catalogo"
                search={{ cat: "cascos" }}
                className="inline-flex items-center gap-2 rounded-md border border-border bg-background/50 px-5 py-3 text-sm font-semibold text-foreground backdrop-blur transition hover:border-primary/60"
              >
                Cascos
              </Link>
              <button
                type="button"
                onClick={() => setInfoOpen(true)}
                className="inline-flex items-center gap-2 rounded-md border border-primary/40 bg-primary/10 px-5 py-3 text-sm font-semibold text-primary backdrop-blur transition hover:bg-primary/20"
              >
                <Info className="h-4 w-4" /> Más información
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST */}
      <section className="border-b border-border bg-card/30">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 py-6 sm:grid-cols-3 sm:px-6">
          {[
            { icon: ShieldCheck, t: "Productos certificados", s: "Cascos DOT y protecciones CE" },
            { icon: Truck, t: "Envíos a todo el país", s: "Despacho rápido y seguro" },
            { icon: MessageCircle, t: "Pedido por WhatsApp", s: "Atención personalizada" },
          ].map(({ icon: Icon, t, s }) => (
            <div key={t} className="flex items-center gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-primary/15 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold">{t}</div>
                <div className="text-xs text-muted-foreground">{s}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MÁS VENDIDOS (ventas reales de Loyverse) */}
      <ProductRail id="bestsellers" ctx={railCtx} loading={topSellers.loading} />

      {/* FEATURED */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-black sm:text-3xl">Destacados</h2>
          <Link to="/catalogo" className="text-sm font-semibold text-primary hover:underline">
            Ver más
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {fallbackFeatured.map((p) => (
            <ProductCard key={p.code} product={p} />
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-black sm:text-3xl">Categorías</h2>
            <p className="text-sm text-muted-foreground">Encuentra exactamente lo que necesitas.</p>
          </div>
          <Link to="/catalogo" className="text-sm font-semibold text-primary hover:underline">
            Ver todo
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <Link
              key={c.slug}
              to="/catalogo"
              search={{ cat: c.slug }}
              className="group relative flex aspect-square flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border border-border bg-card p-4 text-center transition hover:border-primary/60 hover:shadow-glow"
            >
              <div className="absolute inset-0 bg-grid opacity-30" />
              <div className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-primary/15 blur-3xl transition group-hover:bg-primary/25" />
              <span className="relative text-3xl">{c.icon}</span>
              <span className="relative text-sm font-semibold">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>



      {/* NEW */}
      {news.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-black sm:text-3xl">Nuevos ingresos</h2>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {news.map((p) => (
              <ProductCard key={p.code} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
