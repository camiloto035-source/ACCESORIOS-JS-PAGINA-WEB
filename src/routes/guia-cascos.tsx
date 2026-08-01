import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, CheckCircle2, AlertTriangle } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";

export const Route = createFileRoute("/guia-cascos")({
  head: () => ({
    meta: [
      { title: "Guía de cascos para moto: DOT, ECE y NTC 4533 — Accesorios JS Cali" },
      {
        name: "description",
        content:
          "Aprende a identificar un casco para moto certificado (DOT, ECE 22.06 y NTC 4533 en Colombia). Guía práctica para elegir el casco correcto y proteger tu vida.",
      },
      { name: "keywords", content: "cascos para moto, certificacion cascos moto, DOT, ECE 22.06, NTC 4533, cascos moto Cali" },
      { property: "og:title", content: "Guía de cascos para moto: certificaciones DOT, ECE y NTC" },
      { property: "og:description", content: "Cómo identificar un casco certificado en Colombia y elegir el correcto para tu moto." },
      { property: "og:type", content: "article" },
      { property: "og:url", content: "https://www.accesoriosjs.com/guia-cascos" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Guía de cascos para moto: DOT, ECE y NTC 4533" },
      { name: "twitter:description", content: "Aprende a elegir un casco certificado y seguro." },
    ],
    links: [{ rel: "canonical", href: "https://www.accesoriosjs.com/guia-cascos" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Article",
          headline: "Guía de cascos para moto: DOT, ECE y NTC 4533",
          description:
            "Cómo identificar un casco para moto certificado (DOT, ECE 22.06 y NTC 4533) en Colombia y elegir el correcto para tu moto.",
          author: { "@type": "Organization", name: "Accesorios JS" },
          publisher: {
            "@type": "Organization",
            name: "Accesorios JS",
            logo: { "@type": "ImageObject", url: "https://www.accesoriosjs.com/og-image.jpg" },
          },
          mainEntityOfPage: "https://www.accesoriosjs.com/guia-cascos",
          inLanguage: "es-CO",
        }),
      },
    ],
  }),
  component: GuiaCascos,
});

function GuiaCascos() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Breadcrumbs items={[{ label: "Guía de cascos" }]} />
      <header>
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
          <ShieldCheck className="h-3.5 w-3.5" /> Seguridad primero
        </span>
        <h1 className="mt-3 font-display text-3xl font-black leading-tight sm:text-5xl">
          Guía de cascos para moto: DOT, ECE y NTC 4533
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Un casco certificado puede ser la diferencia entre un susto y una tragedia. Te explicamos las
          tres certificaciones que debes conocer en Colombia y cómo reconocer un casco genuino.
        </p>
      </header>

      <section className="mt-10 space-y-4">
        <h2 className="font-display text-2xl font-black">¿Por qué importa la certificación?</h2>
        <p>
          En Colombia, el <strong>Código Nacional de Tránsito</strong> exige el uso de casco certificado tanto
          para el conductor como para el pasajero. Una certificación no es un adorno: es la prueba de que el
          casco fue sometido a pruebas de impacto, penetración, sistema de retención y campo visual.
        </p>
      </section>

      <section className="mt-10 space-y-4">
        <h2 className="font-display text-2xl font-black">NTC 4533 — La norma colombiana</h2>
        <p>
          Es la norma técnica colombiana obligatoria. La emite ICONTEC y garantiza que el casco cumple con los
          requisitos mínimos de seguridad para circular en el país. Todo casco vendido legalmente en Colombia
          debe tenerla.
        </p>
        <div className="rounded-lg border border-primary/30 bg-primary/5 p-4">
          <p className="flex items-start gap-2 text-sm">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>
              <strong>Cómo verificarla:</strong> busca el sello <em>NTC 4533</em> en la parte trasera o en la
              etiqueta interna del casco.
            </span>
          </p>
        </div>
      </section>

      <section className="mt-10 space-y-4">
        <h2 className="font-display text-2xl font-black">DOT — Estados Unidos</h2>
        <p>
          <strong>DOT FMVSS 218</strong> es el estándar del Departamento de Transporte de EE.UU. Es la
          certificación más común en cascos importados y evalúa impacto, penetración y correa de retención.
        </p>
        <p>
          <strong>Cómo verificarla:</strong> pegatina <em>DOT</em> en la parte trasera. Los cascos falsos suelen
          traer una etiqueta impresa en papel de mala calidad o mal centrada.
        </p>
      </section>

      <section className="mt-10 space-y-4">
        <h2 className="font-display text-2xl font-black">ECE 22.06 — La más exigente</h2>
        <p>
          Es la certificación europea, reconocida en más de 50 países. La versión <strong>22.06</strong> (2020)
          es más estricta que la anterior 22.05: agrega pruebas de impacto rotacional, más puntos de impacto y
          pruebas con visor y accesorios.
        </p>
        <p>
          Si buscas máxima seguridad, prioriza cascos con <strong>ECE 22.06</strong>. Suelen costar más porque
          usan materiales de mejor calidad.
        </p>
      </section>

      <section className="mt-10 space-y-4 rounded-xl border border-destructive/40 bg-destructive/5 p-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-black text-destructive">
          <AlertTriangle className="h-5 w-5" /> Señales de un casco falso
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-sm">
          <li>Peso menor a 1 kg (los cascos certificados pesan entre 1.2 y 1.8 kg).</li>
          <li>Interior sin acolchado o con espuma delgada que se hunde fácilmente.</li>
          <li>Correa de retención con hebilla plástica frágil.</li>
          <li>Etiquetas de certificación impresas en papel adhesivo económico.</li>
          <li>Precio sospechosamente bajo (menos de $80.000 COP en Colombia).</li>
        </ul>
      </section>

      <section className="mt-10 space-y-4">
        <h2 className="font-display text-2xl font-black">Talla correcta: igual de importante</h2>
        <p>
          Un casco certificado que te queda grande <em>no protege</em>. Mide el contorno de tu cabeza (2 cm
          arriba de las cejas) y compara con la tabla de tallas del fabricante. Debe quedar ajustado sin
          apretar y no debe moverse al sacudir la cabeza.
        </p>
      </section>

      <div className="mt-12 rounded-xl border border-border bg-card p-6 text-center">
        <h2 className="font-display text-2xl font-black">Elige un casco certificado en Cali</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          En <strong>Accesorios JS</strong> solo vendemos cascos con certificación válida. Marcas como HRO, ICH,
          Shaft, Xseguro y más.
        </p>
        <Link
          to="/catalogo"
          search={{ cat: "cascos" }}
          className="mt-4 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition hover:bg-primary/90"
        >
          Ver catálogo de cascos
        </Link>
      </div>
    </article>
  );
}
