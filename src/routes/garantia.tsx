import { createFileRoute } from "@tanstack/react-router";
import { PolicyPage } from "@/components/policy-page";

export const Route = createFileRoute("/garantia")({
  head: () => ({
    meta: [
      { title: "Garantía — Accesorios JS" },
      {
        name: "description",
        content:
          "Qué cubre la garantía, plazos y cómo hacer efectiva la garantía de tus productos Accesorios JS.",
      },
      { property: "og:title", content: "Garantía — Accesorios JS" },
      { property: "og:description", content: "Qué cubre y cómo reclamarla." },
      { property: "og:url", content: "https://accesoriosjs.com/garantia" },
    ],
    links: [{ rel: "canonical", href: "https://accesoriosjs.com/garantia" }],
  }),
  component: GarantiaPage,
});

function GarantiaPage() {
  return (
    <PolicyPage title="Garantía" updatedAt="[Completar: fecha]">
      <h2>1. Plazo</h2>
      <p>
        Nuestros productos tienen una garantía de [Completar: ejemplo 3 meses]
        contados a partir de la fecha de compra, salvo indicación diferente en
        la ficha del producto.
      </p>

      <h2>2. Qué cubre</h2>
      <ul>
        <li>Defectos de fábrica en materiales o ensamblaje.</li>
        <li>Fallas en broches, cierres, cinturones y sistemas de ajuste.</li>
        <li>
          [Completar: casos específicos por categoría — por ejemplo,
          descarrilamiento del visor en cascos].
        </li>
      </ul>

      <h2>3. Qué no cubre</h2>
      <ul>
        <li>Daños por uso indebido, caída, golpe o accidente.</li>
        <li>Desgaste natural por uso.</li>
        <li>Modificaciones o intervenciones por terceros.</li>
        <li>Pérdida o robo del producto.</li>
      </ul>

      <h2>4. Cómo se reclama</h2>
      <ol className="mt-3 list-decimal space-y-1 pl-5">
        <li>Escríbenos por WhatsApp con tu número de pedido.</li>
        <li>Envía fotos y/o video del defecto.</li>
        <li>
          Coordinamos revisión en tienda o por envío ([Completar: ejemplo el
          cliente asume el envío de ida y nosotros el de regreso si procede la
          garantía]).
        </li>
        <li>
          Respuesta en [Completar: ejemplo hasta 15 días hábiles], que puede
          resultar en reparación, cambio por otro producto o reembolso según
          disponibilidad.
        </li>
      </ol>

      <h2>5. Contacto</h2>
      <p>
        Para reclamos de garantía usa la página de contacto o escríbenos
        directamente por WhatsApp.
      </p>
    </PolicyPage>
  );
}
