import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronLeft, Save, Trash2, Plus, Image as ImageIcon, Sparkles, Upload } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  clearProductImage,
  deleteProduct,
  setProductImage,
  updateProduct,
  updateVariant,
  upsertProduct,
  useAllCategories as useCategories,
  useProduct,
  useAllProducts as useProducts,
  type Product,
  type Variant,
} from "@/lib/catalog-store";
import { getProductImage } from "@/lib/products";

export const Route = createFileRoute("/admin/producto/$code")({
  ssr: false,
  component: AdminProductEdit,
});

function blankProduct(): Product {
  return {
    code: "",
    category: "accesorios",
    brand: "",
    model: "",
    description: "",
    basePrice: 0,
    colors: [],
    sizes: [],
    variants: [],
  };
}

function AdminProductEdit() {
  const { code } = Route.useParams();
  const isNew = code === "nuevo";
  const navigate = useNavigate();
  const categories = useCategories();
  const allProducts = useProducts();
  const existing = useProduct(code);

  const [draft, setDraft] = useState<Product>(() => existing ?? blankProduct());

  // Sugerencias de "Tipo" según los tipos ya usados en la categoría.
  // Para cascos siempre incluye la lista estándar aunque aún no exista producto.
  const typeSuggestions = useMemo(() => {
    const set = new Set<string>();
    for (const p of allProducts) {
      if (p.category === draft.category && p.type) set.add(p.type);
    }
    if (draft.category === "cascos") {
      for (const t of ["Cerrado", "Abatible", "Abierto", "Cross", "Infantil"]) set.add(t);
    }
    return Array.from(set).sort();
  }, [allProducts, draft.category]);

  useEffect(() => {
    if (!isNew && existing) setDraft(existing);
  }, [existing, isNew]);

  if (!isNew && !existing) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <p className="text-sm text-muted-foreground">Producto no encontrado.</p>
        <Link to="/admin/productos" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
          Volver al listado
        </Link>
      </div>
    );
  }

  const product = draft;

  const saveBasics = () => {
    if (!product.brand || !product.model) {
      alert("Marca y modelo son obligatorios.");
      return;
    }
    let codeFinal = product.code;
    if (isNew) {
      codeFinal = [
        product.category,
        product.brand.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        product.model.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      ]
        .filter(Boolean)
        .join("-")
        .toUpperCase();
    }
    const next: Product = { ...product, code: codeFinal };
    upsertProduct(next);
    if (isNew) void navigate({ to: "/admin/producto/$code", params: { code: codeFinal } });
  };

  const handleDelete = () => {
    if (!existing) return;
    if (!confirm(`¿Eliminar el producto ${existing.brand} ${existing.model}?`)) return;
    deleteProduct(existing.code);
    void navigate({ to: "/admin/productos" });
  };

  return (
    <div className="space-y-6">
      <Link
        to="/admin/productos"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" /> Productos
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-black sm:text-3xl">
            {isNew ? "Nuevo producto" : `${product.brand} ${product.model}`}
          </h1>
          {!isNew && <p className="text-sm text-muted-foreground">Código: {product.code}</p>}
        </div>
        <div className="flex gap-2">
          {!isNew && (
            <button
              onClick={handleDelete}
              className="inline-flex items-center gap-1 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/20"
            >
              <Trash2 className="h-4 w-4" /> Eliminar
            </button>
          )}
          <button
            onClick={saveBasics}
            className="inline-flex items-center gap-1 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Save className="h-4 w-4" /> Guardar
          </button>
        </div>
      </div>

      <section className="grid gap-3 rounded-xl border border-border bg-card p-4 md:grid-cols-2">
        <Field label="Marca">
          <input
            value={product.brand}
            onChange={(e) => setDraft({ ...product, brand: e.target.value })}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Modelo">
          <input
            value={product.model}
            onChange={(e) => setDraft({ ...product, model: e.target.value })}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Categoría">
          <select
            value={product.category}
            onChange={(e) => setDraft({ ...product, category: e.target.value })}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label={product.category === "cascos" ? "Tipo de casco" : "Tipo (opcional)"}>
          <input
            list="product-type-suggestions"
            value={product.type ?? ""}
            onChange={(e) => setDraft({ ...product, type: e.target.value })}
            placeholder={product.category === "cascos" ? "Cerrado, Abatible, Abierto, Cross, Infantil" : ""}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <datalist id="product-type-suggestions">
            {typeSuggestions.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </Field>
        <Field label="Descripción" className="md:col-span-2">
          <textarea
            value={product.description}
            onChange={(e) => setDraft({ ...product, description: e.target.value })}
            rows={3}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </Field>
      </section>

      {!isNew && existing && <VariantsEditor product={existing} />}
      {!isNew && existing && <ImagesEditor product={existing} />}

      {isNew && (
        <p className="rounded-md border border-border bg-card p-4 text-sm text-muted-foreground">
          Guarda primero los datos básicos. Luego podrás añadir variantes (color/talla/stock) e imágenes.
        </p>
      )}
    </div>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function VariantsEditor({ product }: { product: Product }) {
  const [adding, setAdding] = useState(false);
  const [newV, setNewV] = useState<Variant>({ sku: "", color: "", size: "Único", stock: 0, price: product.basePrice });

  const addVariant = () => {
    if (!newV.sku || !newV.color) {
      alert("SKU y color son obligatorios.");
      return;
    }
    const next: Product = {
      ...product,
      variants: [...product.variants, newV],
      colors: Array.from(new Set([...product.colors, newV.color])),
      sizes: Array.from(new Set([...product.sizes, newV.size])),
    };
    upsertProduct(next);
    setAdding(false);
    setNewV({ sku: "", color: "", size: "Único", stock: 0, price: product.basePrice });
  };

  const removeVariant = (sku: string) => {
    if (!confirm("¿Eliminar esta variante?")) return;
    const variants = product.variants.filter((v) => v.sku !== sku);
    const colors = Array.from(new Set(variants.map((v) => v.color)));
    const sizes = Array.from(new Set(variants.map((v) => v.size)));
    upsertProduct({ ...product, variants, colors, sizes });
  };

  const markAllOut = () => {
    if (!confirm("Marcar todas las variantes como AGOTADAS?")) return;
    for (const v of product.variants) updateVariant(product.code, v.sku, { stock: 0 });
  };

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-lg font-bold">Variantes</h2>
        <div className="flex gap-2">
          <button
            onClick={markAllOut}
            className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium hover:border-destructive/60 hover:text-destructive"
          >
            Marcar todas agotadas
          </button>
          <button
            onClick={() => setAdding((a) => !a)}
            className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5" /> Variante
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-2 py-1">SKU</th>
              <th className="px-2 py-1">Color</th>
              <th className="px-2 py-1">Talla</th>
              <th className="px-2 py-1">Precio</th>
              <th className="px-2 py-1">Costo</th>
              <th className="px-2 py-1">Stock</th>
              <th className="px-2 py-1"></th>
            </tr>
          </thead>
          <tbody>
            {product.variants.map((v) => (
              <VariantRow key={v.sku} productCode={product.code} variant={v} onRemove={() => removeVariant(v.sku)} />
            ))}
            {adding && (
              <tr className="bg-primary/5">
                <td className="px-2 py-1">
                  <input
                    value={newV.sku}
                    onChange={(e) => setNewV({ ...newV, sku: e.target.value })}
                    className="w-24 rounded border border-input bg-background px-2 py-1 text-sm"
                    placeholder="sku"
                  />
                </td>
                <td className="px-2 py-1">
                  <input
                    value={newV.color}
                    onChange={(e) => setNewV({ ...newV, color: e.target.value })}
                    className="w-28 rounded border border-input bg-background px-2 py-1 text-sm"
                  />
                </td>
                <td className="px-2 py-1">
                  <input
                    value={newV.size}
                    onChange={(e) => setNewV({ ...newV, size: e.target.value })}
                    className="w-20 rounded border border-input bg-background px-2 py-1 text-sm"
                  />
                </td>
                <td className="px-2 py-1">
                  <input
                    type="number"
                    value={newV.price}
                    onChange={(e) => setNewV({ ...newV, price: Number(e.target.value) })}
                    className="w-28 rounded border border-input bg-background px-2 py-1 text-sm"
                  />
                </td>
                <td className="px-2 py-1">
                  <input
                    type="number"
                    value={newV.cost ?? 0}
                    onChange={(e) => setNewV({ ...newV, cost: Number(e.target.value) })}
                    className="w-24 rounded border border-input bg-background px-2 py-1 text-sm"
                  />
                </td>
                <td className="px-2 py-1">
                  <input
                    type="number"
                    value={newV.stock}
                    onChange={(e) => setNewV({ ...newV, stock: Number(e.target.value) })}
                    className="w-20 rounded border border-input bg-background px-2 py-1 text-sm"
                  />
                </td>
                <td className="px-2 py-1">
                  <button
                    onClick={addVariant}
                    className="rounded-md bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground"
                  >
                    Añadir
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function VariantRow({
  productCode,
  variant,
  onRemove,
}: {
  productCode: string;
  variant: Variant;
  onRemove: () => void;
}) {
  const [v, setV] = useState(variant);
  useEffect(() => setV(variant), [variant]);
  const dirty =
    v.price !== variant.price ||
    v.cost !== variant.cost ||
    v.stock !== variant.stock ||
    v.color !== variant.color ||
    v.size !== variant.size;

  return (
    <tr className="border-t border-border">
      <td className="px-2 py-1 font-mono text-xs">{v.sku}</td>
      <td className="px-2 py-1">
        <input
          value={v.color}
          onChange={(e) => setV({ ...v, color: e.target.value })}
          className="w-28 rounded border border-input bg-background px-2 py-1 text-sm"
        />
      </td>
      <td className="px-2 py-1">
        <input
          value={v.size}
          onChange={(e) => setV({ ...v, size: e.target.value })}
          className="w-20 rounded border border-input bg-background px-2 py-1 text-sm"
        />
      </td>
      <td className="px-2 py-1">
        <input
          type="number"
          value={v.price}
          onChange={(e) => setV({ ...v, price: Number(e.target.value) })}
          className="w-28 rounded border border-input bg-background px-2 py-1 text-sm"
        />
      </td>
      <td className="px-2 py-1">
        <input
          type="number"
          value={v.cost ?? 0}
          onChange={(e) => setV({ ...v, cost: Number(e.target.value) })}
          className="w-24 rounded border border-input bg-background px-2 py-1 text-sm"
        />
      </td>
      <td className="px-2 py-1">
        <input
          type="number"
          value={v.stock}
          onChange={(e) => setV({ ...v, stock: Number(e.target.value) })}
          className={`w-20 rounded border bg-background px-2 py-1 text-sm ${
            v.stock === 0 ? "border-destructive/60 text-destructive" : "border-input"
          }`}
        />
      </td>
      <td className="px-2 py-1 text-right">
        <div className="flex justify-end gap-1">
          {dirty && (
            <button
              onClick={() =>
                updateVariant(productCode, v.sku, {
                  price: v.price,
                  cost: v.cost,
                  stock: v.stock,
                  color: v.color,
                  size: v.size,
                })
              }
              className="rounded-md bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground"
            >
              Guardar
            </button>
          )}
          <button
            onClick={onRemove}
            className="rounded-md border border-border bg-background px-2 py-1 text-xs hover:border-destructive/60 hover:text-destructive"
            aria-label="Eliminar"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
}

function ImagesEditor({ product }: { product: Product }) {
  const colors = useMemo(
    () => (product.colors.length ? product.colors : ["Único"]),
    [product.colors],
  );
  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="mb-3 font-display text-lg font-bold">Imágenes</h2>
      <p className="mb-4 text-xs text-muted-foreground">
        Una imagen por color. Puedes subir una foto real o generar una con IA. Mientras no haya imagen, se muestra el
        placeholder de la categoría.
      </p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {colors.map((c) => (
          <ImageSlot key={c} product={product} color={c} />
        ))}
      </div>
    </section>
  );
}

function ImageSlot({ product, color }: { product: Product; color: string }) {
  const src = getProductImage(product, color);
  const hasReal = Boolean(product.imagesByColor?.[color]?.length);
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onFile = (file: File) => {
    setErr(null);
    if (file.size > 1_500_000) {
      setErr("Imagen muy grande (>1.5MB). Comprime o redimensiona antes.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setProductImage(product.code, color, String(reader.result));
    reader.readAsDataURL(file);
  };

  const generate = async () => {
    setErr(null);
    setBusy(true);
    try {
      const prompt = `Studio product photo of a ${product.category} for motorcyclist riders: ${product.brand} ${product.model}, color ${color}. Clean light grey background, soft studio lighting, centered, no text, no watermark, e-commerce style.`;
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = (await res.json()) as { b64_json?: string; error?: string };
      if (!data.b64_json) throw new Error(data.error || "Sin imagen");
      setProductImage(product.code, color, `data:image/png;base64,${data.b64_json}`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Error generando imagen");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-lg border border-border bg-background p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold">{color}</span>
        {hasReal && (
          <button
            onClick={() => clearProductImage(product.code, color)}
            className="text-[11px] text-muted-foreground hover:text-destructive"
          >
            Quitar
          </button>
        )}
      </div>
      <div className="relative aspect-square overflow-hidden rounded-md bg-secondary">
        <img src={src} alt={`${product.model} ${color}`} className="h-full w-full object-cover" />
        {!hasReal && (
          <div className="absolute inset-0 grid place-items-center bg-background/50 text-[10px] uppercase tracking-wider text-muted-foreground">
            <ImageIcon className="h-5 w-5" />
          </div>
        )}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
      />
      <div className="mt-2 flex gap-2">
        <button
          onClick={() => fileRef.current?.click()}
          className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-border bg-background px-2 py-1.5 text-xs font-medium hover:border-primary/60"
        >
          <Upload className="h-3.5 w-3.5" /> Subir
        </button>
        <button
          onClick={generate}
          disabled={busy}
          className="inline-flex flex-1 items-center justify-center gap-1 rounded-md bg-primary/15 px-2 py-1.5 text-xs font-semibold text-primary hover:bg-primary/25 disabled:opacity-50"
        >
          <Sparkles className="h-3.5 w-3.5" /> {busy ? "Generando..." : "IA"}
        </button>
      </div>
      {err && <p className="mt-1 text-[11px] text-destructive">{err}</p>}
    </div>
  );
}


