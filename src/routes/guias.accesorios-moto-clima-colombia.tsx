import { createFileRoute, Link } from "@tanstack/react-router";
import { CloudRain } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";

const TITLE = "Guía para elegir accesorios de moto según el clima en Colombia";
const DESC =
  "Impermeables, chaquetas, maleteros y accesorios según el clima colombiano: lluvia en Cali, calor en la costa y frío en Bogotá. Guía de Accesorios JS.";
const URL = "https://www.accesoriosjs.com/guias/accesorios-moto-clima-colombia";

export const Route = createFileRoute("/guias/accesorios-moto-clima-colombia")({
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
      <Breadcrumbs items={[{ label: "Guías", to: "/guias" }, { label: "Accesorios y clima" }]} />
      <header>
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
          <CloudRain className="h-3.5 w-3.5" /> Clima
        </span>
        <h1 className="mt-3 font-display text-3xl font-black leading-tight sm:text-5xl">{TITLE}</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          En Colombia puedes pasar de un aguacero a 30 grados en la misma ruta. Estos son los
          accesorios que realmente valen la pena según dónde y cuándo ruedas.
        </p>
      </header>

      <div className="mt-8 space-y-6 leading-relaxed text-foreground/90">
        <section>
          <h2 className="font-display text-2xl font-black">Clima cálido y húmedo (Cali, costa, llanos)</h2>
          <p className="mt-2">
            Con calor constante, el enemigo es el sobrecalentamiento y la fatiga. Prioriza una
            chaqueta de malla o con paneles ventilados que deje pasar el aire pero conserve las
            protecciones en hombros, codos y espalda; rodar en camiseta ahorra calor y cuesta piel.
            Elige un casco con buena ventilación superior y extractores traseros, y considera un
            visor con tratamiento antiempañante para las lluvias de la tarde. Un chaleco reflectivo
            liviano encima cumple con la visibilidad sin sumar calor, y guantes ventilados evitan que
            las manos resbalen por el sudor.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-black">Temporada de lluvias</h2>
          <p className="mt-2">
            Un impermeable de dos piezas es la inversión más rentable del año. Los de material
            siliconado son livianos y se guardan en cualquier baúl, ideales para aguaceros cortos;
            los de PVC resisten mejor el uso diario e intenso; los tipo sudadera abrigan más y
            sirven para trayectos largos o zonas frías. Busca costuras selladas, puños ajustables y
            bandas reflectivas, porque bajo lluvia la visibilidad cae drásticamente. Complementa con
            un forro impermeable para el maletero o bolsas plásticas internas, y revisa el estado de
            las llantas: el agarre en pavimento mojado depende más del labrado que del accesorio.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-black">Clima frío y de montaña (Bogotá, altiplano, páramos)</h2>
          <p className="mt-2">
            Aquí funciona el sistema de capas: una primera capa térmica ajustada, una intermedia
            aislante y una chaqueta cortaviento que bloquee el aire frío. La sensación térmica a 60
            km/h puede ser diez grados menor que la temperatura real, así que sellar cuello, muñecas
            y cintura importa tanto como el grosor de la prenda. Los guantes cerrados y un buff o
            cuello evitan la pérdida de calor por las zonas expuestas, y un casco cerrado o abatible
            protege mejor que uno abierto en trayectos largos de carretera.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-black">Carga y viajes largos</h2>
          <p className="mt-2">
            Si haces domicilios o viajas entre ciudades, un maletero rígido de 35 a 45 litros
            mantiene tu carga seca y liberada de la espalda. Los de 35 litros bastan para un casco
            extra o un mercado pequeño; los de 45 litros son la opción para reparto y equipaje de
            fin de semana. Verifica que la base sea universal y que el cierre tenga llave, y
            distribuye el peso hacia adelante para no afectar la estabilidad. Súmale un cargador USB
            para el celular si usas navegación y un candado de disco para las paradas.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-black">Cómo armar tu kit por prioridad</h2>
          <p className="mt-2">
            Si vas a comprar por partes, este es el orden que recomendamos: casco certificado de tu
            talla, impermeable, chaqueta con protecciones, guantes, chaleco reflectivo y por último
            maletero y accesorios de comodidad. Cada paso reduce riesgo real, no solo incomodidad.
          </p>
        </section>
      </div>

      <div className="mt-10 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-display text-xl font-black">Arma tu kit</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            to="/catalogo"
            search={{ cat: "impermeables" }}
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Impermeables
          </Link>
          <Link
            to="/catalogo"
            search={{ cat: "chaquetas" }}
            className="rounded-md border border-border px-4 py-2 text-sm font-semibold hover:border-primary/60"
          >
            Chaquetas
          </Link>
          <Link
            to="/catalogo"
            search={{ cat: "maleteros" }}
            className="rounded-md border border-border px-4 py-2 text-sm font-semibold hover:border-primary/60"
          >
            Maleteros
          </Link>
          <Link
            to="/catalogo"
            search={{ cat: "accesorios" }}
            className="rounded-md border border-border px-4 py-2 text-sm font-semibold hover:border-primary/60"
          >
            Accesorios
          </Link>
        </div>
      </div>
    </article>
  );
}
