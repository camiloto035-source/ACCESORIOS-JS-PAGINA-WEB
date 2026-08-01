import { X } from "lucide-react";
import { useEffect } from "react";
import {
  APPAREL_SIZE_TABLE,
  HELMET_SIZE_TABLE,
  type SizeGuideKind,
} from "@/lib/product-info";

interface Props {
  kind: SizeGuideKind;
  open: boolean;
  onClose: () => void;
}

export function SizeGuideModal({ kind, open, onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || kind === "none") return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-border bg-card p-5 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-black">
              ¿Cómo elijo mi talla?
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {kind === "helmet"
                ? "Mide la circunferencia de tu cabeza justo encima de las cejas y orejas con una cinta métrica."
                : "Mide sobre la ropa que usarías debajo de la chaqueta. Si estás entre dos tallas, elige la más grande."}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-md border border-border bg-secondary p-1.5 hover:border-primary/60"
            aria-label="Cerrar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {kind === "helmet" ? (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="py-2">Talla</th>
                <th className="py-2">Circunferencia de la cabeza</th>
              </tr>
            </thead>
            <tbody>
              {HELMET_SIZE_TABLE.map((r) => (
                <tr key={r.size} className="border-b border-border/50">
                  <td className="py-2 font-semibold">{r.size}</td>
                  <td className="py-2">{r.cm}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="py-2">Talla</th>
                <th className="py-2">Pecho</th>
                <th className="py-2">Cintura</th>
              </tr>
            </thead>
            <tbody>
              {APPAREL_SIZE_TABLE.map((r) => (
                <tr key={r.size} className="border-b border-border/50">
                  <td className="py-2 font-semibold">{r.size}</td>
                  <td className="py-2">{r.pecho}</td>
                  <td className="py-2">{r.cintura}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <p className="mt-4 text-xs text-muted-foreground">
          Guía de referencia. Las medidas pueden variar entre marcas y modelos.
          Si tienes dudas, escríbenos por WhatsApp y te ayudamos.
        </p>
      </div>
    </div>
  );
}
