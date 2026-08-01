import { createFileRoute } from "@tanstack/react-router";
import { CaliLanding } from "@/components/cali-landing";

const config = {
  slug: "chaquetas-cali",
  category: "chaquetas",
  h1: "Chaquetas para moto en Cali",
  intro:
    "Chaquetas para moto en Cali para hombre y mujer. Protección, cortaviento, reflectivas e impermeables. Marcas Jass y Dorsa.",
  seoText: [
    "Contamos con líneas específicas para hombre y mujer, con tallas desde S hasta XXL, pensadas para el clima colombiano.",
    "Ventilación, resistencia al viento y protección en caso de caída. Escríbenos por WhatsApp y te asesoramos según tu uso.",
  ],
};

export const Route = createFileRoute("/chaquetas-cali")({
  head: () => ({
    meta: [
      { title: "Chaquetas para Moto en Cali — Hombre y Mujer | Accesorios JS" },
      { name: "description", content: "Chaquetas para moto en Cali para hombre y mujer. Protección, cortaviento, reflectivas e impermeables. Envío en Cali." },
      { name: "keywords", content: "chaqueta moto Cali, chaqueta cortaviento Cali, chaqueta impermeable moto Cali, chaqueta reflectiva Cali" },
      { property: "og:title", content: "Chaquetas para Moto en Cali | Accesorios JS" },
      { property: "og:description", content: "Chaquetas para moto en Cali para todos los estilos." },
      { property: "og:url", content: "https://www.accesoriosjs.com/chaquetas-cali" },
    ],
    links: [{ rel: "canonical", href: "https://www.accesoriosjs.com/chaquetas-cali" }],
  }),
  component: () => <CaliLanding config={config} />,
});
