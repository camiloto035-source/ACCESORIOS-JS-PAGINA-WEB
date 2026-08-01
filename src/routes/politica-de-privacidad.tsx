import { createFileRoute } from "@tanstack/react-router";
import { PolicyPage } from "@/components/policy-page";

export const Route = createFileRoute("/politica-de-privacidad")({
  head: () => ({
    meta: [
      { title: "Política de privacidad — Accesorios JS" },
      {
        name: "description",
        content:
          "Cómo Accesorios JS recolecta, usa y protege tus datos personales conforme a la Ley 1581 de 2012.",
      },
      { property: "og:title", content: "Política de privacidad — Accesorios JS" },
      {
        property: "og:description",
        content: "Tratamiento de datos personales en Accesorios JS.",
      },
      {
        property: "og:url",
        content: "https://accesoriosjs.com/politica-de-privacidad",
      },
    ],
    links: [
      { rel: "canonical", href: "https://accesoriosjs.com/politica-de-privacidad" },
    ],
  }),
  component: PrivacidadPage,
});

function PrivacidadPage() {
  return (
    <PolicyPage title="Política de privacidad" updatedAt="[Completar: fecha]">
      <h2>1. Responsable del tratamiento</h2>
      <p>
        <strong>Accesorios JS</strong>, con domicilio en [Completar: dirección],
        Cali, Colombia. Correo: [Completar: correo] · WhatsApp: [Completar].
      </p>

      <h2>2. Datos que recolectamos</h2>
      <ul>
        <li>Nombre, cédula (cuando aplique), teléfono y correo.</li>
        <li>Dirección de envío y ciudad.</li>
        <li>Datos de la compra (productos, monto, medio de pago).</li>
        <li>
          Información técnica del navegador (cookies, IP) para funcionamiento
          básico del sitio.
        </li>
      </ul>

      <h2>3. Finalidades</h2>
      <ul>
        <li>Procesar pedidos, envíos, cambios y garantías.</li>
        <li>Atender consultas y prestar soporte.</li>
        <li>Cumplir obligaciones legales y contables.</li>
        <li>
          Enviar comunicaciones sobre novedades y promociones (solo si aceptas
          recibirlas).
        </li>
      </ul>

      <h2>4. Base legal</h2>
      <p>
        Tratamos tus datos con base en tu autorización expresa (Ley 1581 de
        2012, Decreto 1377 de 2013) y en la ejecución del contrato de compra.
      </p>

      <h2>5. Compartición con terceros</h2>
      <p>
        Compartimos datos solo con proveedores necesarios para operar (por
        ejemplo, transportadoras y pasarelas de pago) bajo acuerdos de
        confidencialidad. No vendemos tus datos.
      </p>

      <h2>6. Conservación</h2>
      <p>
        Conservamos tus datos por el tiempo necesario para cumplir las
        finalidades y las obligaciones legales aplicables.
      </p>

      <h2>7. Tus derechos</h2>
      <p>
        Puedes conocer, actualizar, rectificar, suprimir tus datos y revocar la
        autorización escribiéndonos al correo o WhatsApp indicados.
      </p>

      <h2>8. Seguridad</h2>
      <p>
        Aplicamos medidas técnicas y administrativas razonables para proteger
        tus datos, aunque ningún sistema es 100% seguro.
      </p>

      <h2>9. Cambios</h2>
      <p>
        Podemos actualizar esta política; publicaremos la versión vigente en
        esta misma página.
      </p>
    </PolicyPage>
  );
}
