import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { ChevronLeft, Download } from "lucide-react";
import { STORE } from "@/lib/config";

const URL_QR = "https://www.accesoriosjs.com";

export const Route = createFileRoute("/qr")({
  head: () => ({
    meta: [
      { title: "Código QR — Accesorios JS Cali" },
      {
        name: "description",
        content:
          "Descarga el código QR de Accesorios JS para compartir el catálogo en tarjetas, afiches y publicidad. Cascos y accesorios para moto en Cali.",
      },
      { property: "og:title", content: "Código QR — Accesorios JS Cali" },
      { property: "og:description", content: "Descarga el QR de nuestro catálogo online." },
      { property: "og:url", content: "https://www.accesoriosjs.com/qr" },
    ],
    links: [{ rel: "canonical", href: "https://www.accesoriosjs.com/qr" }],
  }),
  component: QrPage,
});

function QrPage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pngUrl, setPngUrl] = useState<string>("");
  const [svgUrl, setSvgUrl] = useState<string>("");

  useEffect(() => {
    // Alta resolución (1200px) para impresión
    const canvas = canvasRef.current;
    if (canvas) {
      QRCode.toCanvas(canvas, URL_QR, {
        width: 1200,
        margin: 2,
        errorCorrectionLevel: "H",
        color: { dark: "#0F172A", light: "#FFFFFF" },
      }).then(() => {
        setPngUrl(canvas.toDataURL("image/png"));
      });
    }
    QRCode.toString(URL_QR, {
      type: "svg",
      margin: 2,
      errorCorrectionLevel: "H",
      color: { dark: "#0F172A", light: "#FFFFFF" },
    }).then((svg) => {
      const blob = new Blob([svg], { type: "image/svg+xml" });
      setSvgUrl(URL.createObjectURL(blob));
    });
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="h-4 w-4" /> Volver al inicio
      </Link>

      <div className="mt-6 rounded-2xl border border-border bg-card p-6 sm:p-8">
        <h1 className="font-display text-3xl font-black sm:text-4xl">Código QR</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Este QR abre <strong className="text-foreground">{URL_QR}</strong>. Úsalo en tarjetas de presentación,
          afiches, vitrinas y publicidad de {STORE.name}.
        </p>

        <div className="mt-6 flex flex-col items-center gap-4">
          <div className="rounded-xl border border-border bg-white p-4 shadow-glow">
            <canvas ref={canvasRef} className="h-64 w-64 sm:h-80 sm:w-80" />
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={pngUrl || "#"}
              download="accesorios-js-qr.png"
              aria-disabled={!pngUrl}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Download className="h-4 w-4" /> Descargar PNG (alta calidad)
            </a>
            <a
              href={svgUrl || "#"}
              download="accesorios-js-qr.svg"
              aria-disabled={!svgUrl}
              className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-4 py-2.5 text-sm font-semibold hover:border-primary/60"
            >
              <Download className="h-4 w-4" /> Descargar SVG (vectorial)
            </a>
          </div>

          <p className="mt-2 max-w-md text-center text-xs text-muted-foreground">
            Consejo: usa el <strong>SVG</strong> para impresiones grandes (afiches, vallas) porque no pierde calidad al
            escalarlo. Usa el <strong>PNG</strong> para redes sociales, WhatsApp y tarjetas.
          </p>
        </div>
      </div>
    </div>
  );
}
