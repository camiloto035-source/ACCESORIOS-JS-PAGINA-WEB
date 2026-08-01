import { createFileRoute, Link } from "@tanstack/react-router";
import { Ruler } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";

const TITLE = "Cómo elegir la talla correcta de tu casco de moto";
const DESC =
  "Aprende a medir tu cabeza, leer la tabla de tallas y comprobar el ajuste de tu casco de moto. Guía práctica de Accesorios JS en Cali.";
const URL = "https://www.accesoriosjs.com/guias/talla-casco-moto";

export const Route = createFileRoute("/guias/talla-casco-moto")({
  head: () => ({
    meta: [
      { title: `${TITLE} | Accesorios JS Cali` },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "article" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Article",
          headline: TITLE,
          description: DESC,
          author: { "@type": "Organization", name: "Accesorios JS" },
          publisher: { "@type": "Organization", name: "Accesorios JS" },
          mainEntityOfPage: URL,
          inLanguage: "es-CO",
        }),
      },
    ],
  }),
  component: Guide,
});

function Guide() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Breadcrumbs items={[{ label: "Guías", to: "/guias" }, { label: "Talla del casco" }]} />
      <header>
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
          <Ruler className="h-3.5 w-3.5" /> Guía de tallas
        </span>
        <h1 className="mt-3 font-display text-3xl font-black leading-tight sm:text-5xl">{TITLE}</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Un casco de la talla equivocada no protege bien: se mueve en un impacto, cansa el cuello y
          termina guardado en la casa. Te explicamos cómo acertar a la primera.
        </p>
      </header>

      <div className="mt-8 space-y-6 leading-relaxed text-foreground/90">
        <section>
          <h2 className="font-display text-2xl font-black">1. Mide el contorno de tu cabeza</h2>
          <p className="mt-2">
            Toma una cinta métrica de costura y pásala alrededor de tu cabeza, aproximadamente un
            centímetro por encima de las cejas y por la parte más ancha de la nuca. La cinta debe
            quedar horizontal y ajustada sin apretar. Repite la medición tres veces y quédate con el
            número mayor: es normal variar medio centímetro entre intentos. Si no tienes cinta
            métrica, usa una cuerda o el cable del cargador y luego mídelo con una regla. Anota el
            resultado en centímetros; ese número, y no tu percepción de "cabeza grande o pequeña",
            es el que define tu talla.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-black">2. Traduce los centímetros a talla</h2>
          <p className="mt-2">
            La mayoría de fabricantes usa una escala parecida: 53–54 cm equivale a XS, 55–56 cm a S,
            57–58 cm a M, 59–60 cm a L y 61–62 cm a XL. Si tu medida cae justo en el límite entre
            dos tallas, elige la menor cuando el casco tenga acolchado grueso (los interiores ceden
            entre un 3 % y un 5 % con el uso) y la mayor si usas gafas o llevas el pelo largo
            recogido. Ten en cuenta que la escala cambia levemente entre marcas: un M de una marca
            puede sentirse como un L de otra, así que confirma siempre la tabla del modelo que te
            interesa antes de pagar.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-black">3. Comprueba el ajuste real</h2>
          <p className="mt-2">
            Con el casco puesto y la correa abrochada, haz tres pruebas. Primera: mueve la cabeza de
            lado a lado y de arriba abajo; la piel de las mejillas y la frente debe moverse con el
            casco, no el casco sobre tu piel. Segunda: intenta girar el casco con las manos; si rota
            libremente, está grande. Tercera: toma la parte trasera e intenta sacarlo hacia adelante
            por encima de la cabeza; si sale, esa talla no te protege. Un casco nuevo debe sentirse
            firme, incluso algo apretado en las mejillas, pero sin generar puntos de presión ni
            dolor en la frente después de diez minutos de uso.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-black">4. Forma de cabeza y tipo de casco</h2>
          <p className="mt-2">
            Además de la talla existe la forma: cabezas redondas, ovaladas o intermedias. Si sientes
            presión en la frente y la nuca pero espacio a los lados, tu cabeza es más redonda que la
            horma del casco; si te aprieta a los lados, es más ovalada. Cambiar de modelo suele
            resolverlo mejor que subir de talla. El tipo de casco también influye: los abatibles y
            los cerrados ajustan la mejilla con más firmeza, mientras que los abiertos y los cross
            dejan sensación de mayor holgura. Los cascos infantiles se miden igual, pero nunca
            compres "para que le dure": un casco grande en un niño es un casco inútil.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-black">5. Cuándo reemplazarlo</h2>
          <p className="mt-2">
            El acolchado se comprime con el sudor y el uso, así que un casco que llevas tres o
            cuatro años puede quedarte flojo aunque tu cabeza no haya cambiado. Reemplázalo también
            después de cualquier caída, aunque no se vea daño externo: el poliestireno interior
            absorbe el golpe deformándose una sola vez.
          </p>
        </section>
      </div>

      <div className="mt-10 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-display text-xl font-black">¿Listo para elegir el tuyo?</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          En cada ficha de producto encuentras la tabla de tallas y las tallas con stock real.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            to="/catalogo"
            search={{ cat: "cascos" }}
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Ver cascos disponibles
          </Link>
          <Link
            to="/guias/certificacion-dot-ece"
            className="rounded-md border border-border px-4 py-2 text-sm font-semibold hover:border-primary/60"
          >
            DOT vs ECE
          </Link>
          <Link
            to="/guia-cascos"
            className="rounded-md border border-border px-4 py-2 text-sm font-semibold hover:border-primary/60"
          >
            Guía de cascos certificados
          </Link>
        </div>
      </div>
    </article>
  );
}
