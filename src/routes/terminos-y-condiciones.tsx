import { createFileRoute } from "@tanstack/react-router";
import { PolicyPage } from "@/components/policy-page";

export const Route = createFileRoute("/terminos-y-condiciones")({
  head: () => ({
    meta: [
      { title: "Términos y condiciones — Accesorios JS" },
      {
        name: "description",
        content:
          "Términos y condiciones de uso del sitio web y las compras en Accesorios JS.",
      },
      { property: "og:title", content: "Términos y condiciones — Accesorios JS" },
      {
        property: "og:description",
        content: "Condiciones de uso del sitio y de compra.",
      },
      {
        property: "og:url",
        content: "https://accesoriosjs.com/terminos-y-condiciones",
      },
    ],
    links: [
      { rel: "canonical", href: "https://accesoriosjs.com/terminos-y-condiciones" },
    ],
  }),
  component: TerminosPage,
});

function TerminosPage() {
  return (
    <PolicyPage title="Términos y condiciones" updatedAt="[Completar: fecha]">
      <h2>1. Datos del titular</h2>
      <p>
        Este sitio web es operado por <strong>Accesorios JS</strong>,
        establecimiento de comercio dedicado a la venta de accesorios para
        motociclistas, ubicado en [Completar: dirección], Cali, Colombia.
        Contacto: [Completar: correo] · [Completar: WhatsApp].
      </p>

      <h2>2. Aceptación</h2>
      <p>
        Al usar este sitio y/o realizar una compra, aceptas estos términos.
        Si no estás de acuerdo, no utilices el sitio.
      </p>

      <h2>3. Productos y precios</h2>
      <p>
        Los precios están expresados en pesos colombianos (COP) e incluyen IVA
        cuando aplica. Podemos actualizar precios y disponibilidad sin previo
        aviso. Las imágenes son ilustrativas.
      </p>

      <h2>4. Proceso de compra</h2>
      <p>
        El pedido se confirma una vez recibido el pago o coordinado el pago
        contraentrega. Nos reservamos el derecho de rechazar pedidos por falta
        de stock, error en el precio o fraude.
      </p>

      <h2>5. Envíos, cambios y garantía</h2>
      <p>
        Se rigen por las políticas específicas publicadas en este sitio: envíos,
        cambios y devoluciones, y garantía.
      </p>

      <h2>6. Propiedad intelectual</h2>
      <p>
        Los contenidos, logos, imágenes y textos son propiedad de Accesorios JS
        o de sus respectivos titulares. No pueden ser reproducidos sin
        autorización.
      </p>

      <h2>7. Limitación de responsabilidad</h2>
      <p>
        Los productos deben usarse conforme a su finalidad y a las
        recomendaciones del fabricante. Accesorios JS no se hace responsable
        por daños derivados del uso indebido.
      </p>

      <h2>8. Ley aplicable</h2>
      <p>
        Estos términos se rigen por las leyes de la República de Colombia. Las
        disputas se resolverán ante los jueces competentes de Cali.
      </p>

      <h2>9. Contacto</h2>
      <p>
        Para consultas escríbenos por WhatsApp o al correo [Completar: correo
        de contacto].
      </p>
    </PolicyPage>
  );
}
