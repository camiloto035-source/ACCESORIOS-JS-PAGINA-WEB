import { createFileRoute } from "@tanstack/react-router";
import { CaliLanding } from "@/components/cali-landing";

const config = {
  slug: "impermeables-cali",
  category: "impermeables",
  h1: "Impermeables para moto en Cali",
  intro:
    "Prepárate para el invierno caleño. Impermeables tipo sudadera, siliconados y PVC. Chaqueta y pantalón incluidos.",
  seoText: [
    "Todos nuestros impermeables incluyen chaqueta, pantalón, cierres reforzados y bolsa portátil.",
    "Envío en Cali el mismo día por domicilio y a toda Colombia. Pagos con Nequi, Daviplata, Addi y tarjeta.",
  ],
};

export const Route = createFileRoute("/impermeables-cali")({
  head: () => ({
    meta: [
      { title: "Impermeables para Moto en Cali — Sudadera, Siliconados | Accesorios JS" },
      { name: "description", content: "Impermeables para moto en Cali. Tipo sudadera, siliconados y PVC. Chaqueta y pantalón incluidos. Envío en Cali." },
      { name: "keywords", content: "impermeable moto Cali, impermeable siliconado Cali, impermeable PVC moto Cali, traje lluvia moto Cali" },
      { property: "og:title", content: "Impermeables para Moto en Cali | Accesorios JS" },
      { property: "og:description", content: "Impermeables para moto resistentes al agua garantizada." },
      { property: "og:url", content: "https://www.accesoriosjs.com/impermeables-cali" },
    ],
    links: [{ rel: "canonical", href: "https://www.accesoriosjs.com/impermeables-cali" }],
  }),
  component: () => <CaliLanding config={config} />,
});
