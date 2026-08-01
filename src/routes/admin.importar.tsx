import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";
import { parseInventoryWorkbook, type ParsedWorkbook } from "@/lib/excel-import";
import { applyImport, useAllProducts as useProducts, type Product } from "@/lib/catalog-store";

export const Route = createFileRoute("/admin/importar")({
  ssr: false,
  component: AdminImport,
});

function AdminImport() {
  const current = useProducts();
  const [parsed, setParsed] = useState<ParsedWorkbook | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [removeMissing, setRemoveMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ created: number; updated: number; variantsTouched: number; removed: number } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFile = async (file: File) => {
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const buf = await file.arrayBuffer();
      const out = parseInventoryWorkbook(buf);
      if (out.products.length === 0) throw new Error("No se encontraron productos en la hoja INVENTARIO.");
      setParsed(out);
      setFileName(file.name);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo leer el archivo.");
      setParsed(null);
    } finally {
      setLoading(false);
    }
  };

  const confirm = () => {
    if (!parsed) return;
    const r = applyImport(parsed.products, { removeMissing });
    setResult(r);
    setParsed(null);
    setFileName(null);
  };

  const diff = parsed ? computeDiff(current, parsed.products, removeMissing) : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-black">Importar Excel</h1>
        <p className="text-sm text-muted-foreground">
          Sube tu archivo de inventario para sincronizar precios, stock y nuevos productos.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-border bg-background/40 py-12 text-center transition hover:border-primary/60">
          <FileSpreadsheet className="h-10 w-10 text-primary" />
          <div>
            <div className="font-semibold">
              {fileName ? `Archivo: ${fileName}` : "Haz clic para seleccionar tu archivo .xlsx"}
            </div>
            <div className="text-xs text-muted-foreground">
              Debe contener una hoja llamada <code>INVENTARIO</code> con columnas SKU, Categoría, Marca, Modelo, Talla,
              Color, Precio Venta, Stock Actual.
            </div>
          </div>
          <input
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && void handleFile(e.target.files[0])}
          />
          <span className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground">
            <Upload className="h-4 w-4" /> Subir archivo
          </span>
        </label>

        {loading && <p className="mt-3 text-sm text-muted-foreground">Leyendo archivo...</p>}
        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4" /> {error}
          </div>
        )}
      </div>

      {parsed && diff && (
        <div className="space-y-4 rounded-xl border border-border bg-card p-6">
          <h2 className="font-display text-xl font-bold">Vista previa</h2>
          <div className="grid gap-3 sm:grid-cols-4">
            <Stat label="Filas leídas" value={parsed.rowCount} />
            <Stat label="Productos nuevos" value={diff.newProducts.length} accent="text-primary" />
            <Stat label="A actualizar" value={diff.updatedProducts.length} />
            <Stat label="A eliminar" value={diff.removedProducts.length} accent={removeMissing ? "text-destructive" : "text-muted-foreground"} />
          </div>

          <label className="flex items-start gap-2 rounded-md border border-border bg-background p-3 text-sm">
            <input
              type="checkbox"
              checked={removeMissing}
              onChange={(e) => setRemoveMissing(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              <span className="font-semibold">Eliminar productos faltantes</span>
              <br />
              <span className="text-xs text-muted-foreground">
                Si está activado, los productos del catálogo que no estén en el Excel serán removidos. Por defecto se
                conservan.
              </span>
            </span>
          </label>

          <details className="rounded-md border border-border bg-background">
            <summary className="cursor-pointer px-3 py-2 text-sm font-semibold">
              Productos nuevos ({diff.newProducts.length})
            </summary>
            <ul className="max-h-56 overflow-y-auto px-4 py-2 text-xs">
              {diff.newProducts.map((p) => (
                <li key={p.code} className="border-t border-border/60 py-1 first:border-0">
                  <span className="font-semibold">{p.brand} {p.model}</span>{" "}
                  <span className="text-muted-foreground">— {p.variants.length} variantes</span>
                </li>
              ))}
              {diff.newProducts.length === 0 && <li className="py-1 text-muted-foreground">Ninguno.</li>}
            </ul>
          </details>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={confirm}
              className="inline-flex items-center gap-1 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <CheckCircle2 className="h-4 w-4" /> Aplicar cambios
            </button>
            <button
              onClick={() => {
                setParsed(null);
                setFileName(null);
              }}
              className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-4 py-2 text-sm font-medium hover:border-primary/60"
            >
              <RefreshCw className="h-4 w-4" /> Cancelar
            </button>
          </div>
        </div>
      )}

      {result && (
        <div className="rounded-xl border border-whatsapp/40 bg-whatsapp/10 p-5">
          <h2 className="font-display text-lg font-bold text-foreground">Importación aplicada</h2>
          <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
            <li>
              <strong>{result.created}</strong> productos nuevos
            </li>
            <li>
              <strong>{result.updated}</strong> productos actualizados
            </li>
            <li>
              <strong>{result.variantsTouched}</strong> variantes procesadas
            </li>
            <li>
              <strong>{result.removed}</strong> productos eliminados
            </li>
          </ul>
          <Link
            to="/admin/productos"
            className="mt-3 inline-block text-sm font-semibold text-primary hover:underline"
          >
            Ver productos →
          </Link>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: string }) {
  return (
    <div className="rounded-md border border-border bg-background p-3">
      <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`mt-1 font-display text-2xl font-black ${accent ?? ""}`}>{value}</div>
    </div>
  );
}

function computeDiff(current: Product[], incoming: Product[], removeMissing: boolean) {
  const map = new Map(current.map((p) => [p.code, p] as const));
  const newProducts: Product[] = [];
  const updatedProducts: Product[] = [];
  for (const p of incoming) {
    if (map.has(p.code)) updatedProducts.push(p);
    else newProducts.push(p);
  }
  const incomingCodes = new Set(incoming.map((p) => p.code));
  const removedProducts = removeMissing ? current.filter((p) => !incomingCodes.has(p.code)) : [];
  return { newProducts, updatedProducts, removedProducts };
}
