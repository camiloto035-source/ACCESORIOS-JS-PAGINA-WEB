import { createFileRoute } from "@tanstack/react-router";
import { PolicyPage } from "@/components/policy-page";

export const Route = createFileRoute("/cambios-y-devoluciones")({
  head: () => ({
    meta: [
      { title: "Cambios y devoluciones — Accesorios JS" },
      {
        name: "description",
        content:
          "Plazos, condiciones y proceso para cambios y devoluciones de productos en Accesorios JS.",
      },
      { property: "og:title", content: "Cambios y devoluciones — Accesorios JS" },
      { property: "og:description", content: "Plazos, condiciones y proceso." },
      {
        property: "og:url",
        content: "https://accesoriosjs.com/cambios-y-devoluciones",
      },
    ],
    links: [
      { rel: "canonical", href: "https://accesoriosjs.com/cambios-y-devoluciones" },
    ],
  }),
  component: CambiosPage,
});

function CambiosPage() {
  return (
    <PolicyPage title="Cambios y devoluciones" updatedAt="[Completar: fecha]">
      <h2>1. Plazo para solicitar cambio</h2>
      <p>
        Puedes solicitar un cambio dentro de los [Completar: ejemplo 5 días
        hábiles] siguientes a la entrega del producto.
      </p>

      <h2>2. Condiciones</h2>
      <ul>
        <li>
          El producto debe estar sin uso, sin daños y con su empaque original.
        </li>
        <li>Debe conservar etiquetas, calcomanías y accesorios incluidos.</li>
        <li>Debes presentar la factura o comprobante de compra.</li>
        <li>
          Los cascos no deben mostrar rayones, olor a uso ni marcas en el
          acolchado interior.
        </li>
      </ul>

      <h2>3. Productos no aplicables</h2>
      <p>
        Por higiene y seguridad, no aplican cambios ni devoluciones en:
        [Completar: por ejemplo — productos íntimos, personalizados o de
        liquidación].
      </p>

      <h2>4. Proceso</h2>
      <ol className="mt-3 list-decimal space-y-1 pl-5">
        <li>Escríbenos por WhatsApp con tu número de pedido y motivo.</li>
        <li>
          Coordinamos la recepción del producto (en tienda o por envío según
          el caso).
        </li>
        <li>
          Revisamos que cumpla las condiciones ([Completar: ejemplo 1 a 3 días
          hábiles]).
        </li>
        <li>
          Aplicamos el cambio por otra talla/color o generamos un bono/reembolso
          según tu preferencia y disponibilidad.
        </li>
      </ol>

      <h2>5. Costos</h2>
      <p>
        [Completar: por ejemplo — El costo de envío para cambios lo asume el
        cliente, salvo cuando el cambio es por error nuestro o producto
        defectuoso.]
      </p>

      <h2>6. Devoluciones por defecto de fábrica</h2>
      <p>
        Los productos con defecto de fábrica se cubren bajo la política de{" "}
        garantía. Consulta la sección correspondiente.
      </p>
    </PolicyPage>
  );
}
