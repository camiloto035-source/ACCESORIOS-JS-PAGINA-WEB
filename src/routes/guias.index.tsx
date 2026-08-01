import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";

const GUIDES = [
  {
    to: "/guias/talla-casco-moto",
    title: "Cómo elegir la talla correcta de tu casco de moto",
    excerpt:
      "Mide tu cabeza, entiende la tabla de tallas y comprueba el ajuste antes de comprar tu casco.",
  },
  {
    to: "/guias/certificacion-dot-ece",
    title: "Diferencia entre certificación DOT y ECE en cascos",
    excerpt:
      "Qué prueba cada norma, cómo se ven las etiquetas y cuál te conviene para rodar en Colombia.",
  },
  {
    to: "/guias/accesorios-moto-clima-colombia",
    title: "Guía para elegir accesorios de moto según el clima en Colombia",
    excerpt:
      "Impermeables, chaquetas y maleteros según si ruedas en Cali, la costa, el eje cafetero o Bogotá.",
  },
] as const;

export const Route = createFileRoute("/guias/")({
  head: () => ({
    meta: [
      { title: "Guías para motociclistas — Cascos, chaquetas y accesorios | Accesorios JS" },
      {
        name: "description",
        content:
          "Guías prácticas para motociclistas en Colombia: cómo elegir la talla de tu casco, diferencias entre DOT y ECE y qué accesorios usar según el clima.",
      },
      { property: "og:title", content: "Guías para motociclistas | Accesorios JS Cali" },
      { property: "og:description", content: "Consejos reales para elegir casco, chaqueta, impermeable y accesorios de moto en Colombia." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.accesoriosjs.com/guias" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Guías para motociclistas | Accesorios JS" },
      { name: "twitter:description", content: "Cómo elegir casco, certificaciones y accesorios según el clima." },
    ],
    links: [{ rel: "canonical", href: "https://www.accesoriosjs.com/guias" }],
  }),
  component: GuiasIndex,
});

function GuiasIndex() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <Breadcrumbs items={[{ label: "Guías" }]} />
      <header>
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
          <BookOpen className="h-3.5 w-3.5" /> Guías
        </span>
        <h1 className="mt-3 font-display text-3xl font-black leading-tight sm:text-5xl">
          Guías para motociclistas
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Todo lo que necesitas saber antes de comprar tu casco, chaqueta o accesorios de moto en Colombia.
        </p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {GUIDES.map((g) => (
          <Link
            key={g.to}
            to={g.to}
            className="rounded-2xl border border-border bg-card p-5 transition hover:border-primary/60"
          >
            <h2 className="font-display text-xl font-black leading-snug">{g.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{g.excerpt}</p>
            <span className="mt-3 inline-block text-sm font-semibold text-primary">Leer guía →</span>
          </Link>
        ))}
      </div>

      <p className="mt-8 text-sm text-muted-foreground">
        ¿Ya sabes qué buscas?{" "}
        <Link to="/catalogo" className="font-semibold text-primary hover:underline">
          Ve directo al catálogo
        </Link>
        .
      </p>
    </div>
  );
}
