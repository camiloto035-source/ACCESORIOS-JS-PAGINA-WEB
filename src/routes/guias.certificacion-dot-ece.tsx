import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";

const TITLE = "Diferencia entre certificación DOT y ECE en cascos";
const DESC =
  "DOT vs ECE 22.06: qué prueba cada norma, cómo identificar la etiqueta y cuál certificación conviene para rodar en Colombia. Guía de Accesorios JS Cali.";
const URL = "https://www.accesoriosjs.com/guias/certificacion-dot-ece";

export const Route = createFileRoute("/guias/certificacion-dot-ece")({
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
      <Breadcrumbs items={[{ label: "Guías", to: "/guias" }, { label: "DOT vs ECE" }]} />
      <header>
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
          <ShieldCheck className="h-3.5 w-3.5" /> Certificaciones
        </span>
        <h1 className="mt-3 font-display text-3xl font-black leading-tight sm:text-5xl">{TITLE}</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Las siglas de la etiqueta no son adorno: indican qué pruebas superó el casco antes de
          llegar a tu cabeza. Esto es lo que significan DOT y ECE, y cómo se aplican en Colombia.
        </p>
      </header>

      <div className="mt-8 space-y-6 leading-relaxed text-foreground/90">
        <section>
          <h2 className="font-display text-2xl font-black">Qué es la certificación DOT</h2>
          <p className="mt-2">
            DOT corresponde al estándar FMVSS 218 del Departamento de Transporte de Estados Unidos.
            Evalúa la absorción de impacto dejando caer el casco sobre yunques plano y hemisférico,
            la resistencia a la penetración con un punzón, la firmeza del sistema de retención
            (correa y hebilla) y el campo de visión periférica. Su particularidad es que funciona
            por autocertificación: el fabricante declara que su modelo cumple y la autoridad hace
            pruebas de verificación por muestreo en el mercado. Un casco DOT auténtico lleva una
            etiqueta en la parte trasera con las letras "DOT" y la referencia FMVSS 218; una
            calcomanía suelta o pegada encima de la pintura es señal de alerta.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-black">Qué es la certificación ECE</h2>
          <p className="mt-2">
            ECE es el reglamento europeo (antes 22.05, hoy 22.06). A diferencia de DOT, exige que
            un laboratorio independiente pruebe y apruebe cada modelo antes de venderse, con
            auditorías periódicas de producción. La versión 22.06 añadió pruebas de impacto
            rotacional —el giro que sufre la cabeza en una caída real—, impactos a distintas
            velocidades y en más puntos del casco, evaluación del visor y pruebas de accesorios
            como los sistemas de comunicación. Se reconoce por una etiqueta cosida en la correa con
            un círculo y una letra E seguida del número del país que la homologó, más un código de
            aprobación que empieza por 05 o 06.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-black">Diferencias que sí te importan</h2>
          <p className="mt-2">
            En la práctica, ECE 22.06 es hoy el estándar más exigente por sus pruebas rotacionales y
            por la verificación previa e independiente. DOT sigue siendo una referencia válida y
            muchos cascos de calidad llevan ambas etiquetas. Lo que nunca debes aceptar es un casco
            sin ninguna certificación o con etiquetas claramente falsificadas: suelen usar
            poliestireno de baja densidad y calotas delgadas que se parten en el primer golpe.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-black">Y en Colombia, ¿qué exige la norma?</h2>
          <p className="mt-2">
            La normativa colombiana referencia la NTC 4533 para cascos protectores, y el Código
            Nacional de Tránsito obliga a conductor y parrillero a usar casco debidamente
            abrochado. Muchos cascos comercializados en el país homologan además DOT o ECE, lo que
            facilita comprobar su respaldo técnico. Al comprar, revisa que la etiqueta esté impresa
            o cosida de fábrica, que el casco traiga su ficha o manual y que el vendedor pueda
            decirte marca, modelo y talla exacta.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-black">Cómo revisar un casco en dos minutos</h2>
          <p className="mt-2">
            Busca la etiqueta en la correa o en la nuca, comprueba que la hebilla cierre con firmeza
            y no se deslice, presiona el interior para sentir que el poliestireno es rígido y no
            esponjoso, y verifica que el visor no distorsione la imagen al mirarlo de lado. Si algo
            de eso falla, no importa el precio: no es el casco que buscas.
          </p>
        </section>
      </div>

      <div className="mt-10 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-display text-xl font-black">Compra con respaldo</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Trabajamos marcas reconocidas y te mostramos el stock real de cada talla y color.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            to="/catalogo"
            search={{ cat: "cascos" }}
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Ver cascos en Cali
          </Link>
          <Link
            to="/guias/talla-casco-moto"
            className="rounded-md border border-border px-4 py-2 text-sm font-semibold hover:border-primary/60"
          >
            Cómo elegir tu talla
          </Link>
          <Link
            to="/cascos-cali"
            className="rounded-md border border-border px-4 py-2 text-sm font-semibold hover:border-primary/60"
          >
            Cascos para moto en Cali
          </Link>
        </div>
      </div>
    </article>
  );
}
