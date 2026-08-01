import { createFileRoute } from "@tanstack/react-router";
import { CaliLanding } from "@/components/cali-landing";

const config = {
  slug: "maleteros-cali",
  category: "maleteros",
  h1: "Maleteros para moto en Cali",
  intro:
    "Aumenta la capacidad de carga de tu moto. Maleteros y baúles de 35L, 40L y 45L. Marcas Tomcat y YACG.",
  seoText: [
    "Todos nuestros maleteros incluyen base universal y llaves de seguridad. Modelos seleccionados traen luces stop LED.",
    "Te asesoramos qué capacidad se ajusta mejor a tu moto y tu uso. Escríbenos por WhatsApp.",
  ],
};

export const Route = createFileRoute("/maleteros-cali")({
  head: () => ({
    meta: [
      { title: "Maleteros para Moto en Cali — 35L, 40L, 45L | Accesorios JS" },
      { name: "description", content: "Maleteros y baúles para moto en Cali. Capacidades 35L, 40L y 45L. Marcas Tomcat y YACG con garantía." },
      { name: "keywords", content: "maletero moto Cali, baúl moto Cali, top case moto Cali, maletero 45L Cali" },
      { property: "og:title", content: "Maleteros para Moto en Cali | Accesorios JS" },
      { property: "og:description", content: "Maleteros de 35L, 40L y 45L con garantía." },
      { property: "og:url", content: "https://www.accesoriosjs.com/maleteros-cali" },
    ],
    links: [{ rel: "canonical", href: "https://www.accesoriosjs.com/maleteros-cali" }],
  }),
  component: () => <CaliLanding config={config} />,
});
