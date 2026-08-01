import { createFileRoute } from "@tanstack/react-router";
import { PolicyPage } from "@/components/policy-page";

export const Route = createFileRoute("/politica-de-envios")({
  head: () => ({
    meta: [
      { title: "Política de envíos — Accesorios JS" },
      {
        name: "description",
        content:
          "Zonas de cobertura, tiempos estimados y costos de envío en Colombia para pedidos de Accesorios JS.",
      },
      { property: "og:title", content: "Política de envíos — Accesorios JS" },
      {
        property: "og:description",
        content: "Cobertura, tiempos y costos de envío en Colombia.",
      },
      { property: "og:url", content: "https://accesoriosjs.com/politica-de-envios" },
    ],
    links: [{ rel: "canonical", href: "https://accesoriosjs.com/politica-de-envios" }],
  }),
  component: EnviosPage,
});

function EnviosPage() {
  return (
    <PolicyPage title="Política de envíos" updatedAt="[Completar: fecha]">
      <h2>1. Cobertura</h2>
      <p>
        Realizamos envíos a todo Colombia. Las principales ciudades tienen entrega
        más rápida; zonas apartadas pueden requerir tiempos adicionales.
      </p>
      <ul>
        <li>
          <strong>Cali y área metropolitana:</strong> [Completar: ejemplo entrega
          en el mismo día o al día hábil siguiente]
        </li>
        <li>
          <strong>Ciudades principales (Bogotá, Medellín, Barranquilla, etc.):</strong>{" "}
          [Completar: ejemplo 2 a 4 días hábiles]
        </li>
        <li>
          <strong>Municipios y zonas rurales:</strong> [Completar: ejemplo 3 a 7
          días hábiles]
        </li>
      </ul>

      <h2>2. Tiempos estimados</h2>
      <p>
        Los pedidos confirmados antes de las [Completar: ejemplo 2:00 p.m.] se
        despachan el mismo día hábil. Los realizados después se despachan al
        siguiente día hábil.
      </p>

      <h2>3. Costos de envío</h2>
      <ul>
        <li>
          <strong>Cali:</strong> [Completar: ejemplo $10.000 o gratis a partir
          de $X]
        </li>
        <li>
          <strong>Nacional:</strong> [Completar: ejemplo $18.000 – $25.000 según
          destino]
        </li>
        <li>
          <strong>Recogida en tienda:</strong> Sin costo.
        </li>
      </ul>

      <h2>4. Transportadora</h2>
      <p>
        Trabajamos con [Completar: transportadoras aliadas, ej. Servientrega,
        Coordinadora, Interrapidísimo]. El cliente recibirá un número de guía
        para hacer seguimiento.
      </p>

      <h2>5. ¿Quién asume el envío?</h2>
      <p>
        [Completar: por ejemplo — El costo del envío corre por cuenta del
        cliente, salvo compras superiores a $X en las que asumimos el envío.]
      </p>

      <h2>6. Pedidos fuera de cobertura</h2>
      <p>
        Si tu dirección está en una zona sin cobertura habitual, contáctanos
        por WhatsApp para coordinar una alternativa.
      </p>
    </PolicyPage>
  );
}
