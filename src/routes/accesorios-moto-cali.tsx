import { createFileRoute } from "@tanstack/react-router";
import { CaliLanding } from "@/components/cali-landing";

const config = {
  slug: "accesorios-moto-cali",
  category: "accesorios",
  h1: "Accesorios para moto en Cali",
  intro:
    "Todos los accesorios que tu moto necesita: candados, alforjas, llaveros, cargadores USB y más.",
  seoText: [
    "Repuestos y accesorios de marcas confiables. Si buscas algo específico que no ves en el catálogo, escríbenos.",
    "Local físico en Cra 15 #8-100 en Cali. Domicilios en toda la ciudad y envíos a Colombia.",
  ],
};

export const Route = createFileRoute("/accesorios-moto-cali")({
  head: () => ({
    meta: [
      { title: "Accesorios para Moto en Cali — Candados, Alforjas, Llaveros | Accesorios JS" },
      { name: "description", content: "Accesorios para moto en Cali. Candados, alforjas, llaveros, cargadores USB y más. Envío en Cali." },
      { name: "keywords", content: "accesorios moto Cali, candado moto Cali, alforjas moto Cali, llaveros moto Cali" },
      { property: "og:title", content: "Accesorios para Moto en Cali | Accesorios JS" },
      { property: "og:description", content: "Accesorios y repuestos para moto en Cali." },
      { property: "og:url", content: "https://www.accesoriosjs.com/accesorios-moto-cali" },
    ],
    links: [{ rel: "canonical", href: "https://www.accesoriosjs.com/accesorios-moto-cali" }],
  }),
  component: () => <CaliLanding config={config} />,
});
