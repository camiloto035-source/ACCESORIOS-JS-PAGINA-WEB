import { createFileRoute } from "@tanstack/react-router";
import { CaliLanding } from "@/components/cali-landing";

const config = {
  slug: "cascos-cali",
  category: "cascos",
  h1: "Cascos para moto en Cali",
  intro:
    "En Accesorios JS encuentras los mejores cascos para moto en Cali. Marcas ICH, HRO, Shaft, XSeguro, Xone y Tatto con garantía de fábrica y precios competitivos.",
  seoText: [
    "Tenemos cascos cerrados, abatibles, abiertos, cross e infantiles para todas las edades. Cada casco cumple con las normas de seguridad y viene con visores anti-rayaduras.",
    "Somos distribuidores en Cali con años de experiencia. Puedes pasar por nuestra tienda física en Cra 15 #8-100 o pedir a domicilio en toda la ciudad. Envíos también a nivel nacional.",
    "Pagos con Nequi, Daviplata, Addi, tarjeta y efectivo. Escríbenos por WhatsApp y te asesoramos según el tipo de moto y uso que le vas a dar.",
  ],
};

export const Route = createFileRoute("/cascos-cali")({
  head: () => ({
    meta: [
      { title: "Cascos para Moto en Cali — ICH, HRO, Shaft | Accesorios JS" },
      { name: "description", content: "Cascos para moto en Cali. Marcas ICH, HRO, Shaft, XSeguro. Cerrados, abatibles, cross e infantiles. Envío a Cali y toda Colombia." },
      { name: "keywords", content: "cascos moto Cali, casco ICH Cali, casco HRO Cali, cascos abatibles Cali, cascos infantiles Cali" },
      { property: "og:title", content: "Cascos para Moto en Cali | Accesorios JS" },
      { property: "og:description", content: "Cascos para moto en Cali al mejor precio. Marcas reconocidas con garantía." },
      { property: "og:url", content: "https://www.accesoriosjs.com/cascos-cali" },
    ],
    links: [{ rel: "canonical", href: "https://www.accesoriosjs.com/cascos-cali" }],
  }),
  component: () => <CaliLanding config={config} />,
});
