import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronLeft, Minus, Plus, ShoppingBag, Check, AlertCircle, Ruler } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { formatPrice, getCategory, getProductImages, getVariant, productTotalStock } from "@/lib/products";
import { useProduct, useProducts } from "@/lib/catalog-store";
import { ProductCard } from "@/components/product-card";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { useCart } from "@/lib/cart";
import { getProductInfo, PENDING } from "@/lib/product-info";
import { SizeGuideModal } from "@/components/size-guide-modal";
import { ProductReviews } from "@/components/product-reviews";
import { TrustBadges } from "@/components/trust-badges";
import seed from "@/data/inventory-seed.json";

type SeedVariant = { color: string; size: string; stock: number; price: number };
type SeedProduct = { code: string; brand: string; model: string; category: string; type?: string; description?: string; basePrice?: number; colors?: string[]; sizes?: string[]; variants?: SeedVariant[]; imagesByColor?: Record<string, string[]> };
const SEED_BY_CODE = new Map<string, SeedProduct>(
  (seed.products as SeedProduct[]).map((p) => [p.code, p]),
);

const CAT_SINGULAR: Record<string, string> = {
  cascos: "Casco",
  chaquetas: "Chaqueta",
  impermeables: "Impermeable",
  chalecos: "Chaleco",
  maleteros: "Maletero",
  accesorios: "Accesorio",
};
const CAT_PLURAL: Record<string, string> = {
  cascos: "Cascos",
  chaquetas: "Chaquetas",
  impermeables: "Impermeables",
  chalecos: "Chalecos",
  maleteros: "Maleteros",
  accesorios: "Accesorios",
};

export function productHeading(p: { brand: string; model: string; category: string }) {
  const singular = CAT_SINGULAR[p.category] ?? "Producto";
  const plural = CAT_PLURAL[p.category] ?? "Accesorios";
  return {
    name: `${singular} ${p.brand} ${p.model}`.trim(),
    context: `${plural} para moto en Cali`,
  };
}

function copPrice(n: number) {
  return `$${new Intl.NumberFormat("es-CO").format(Math.round(n))}`;
}

/** Meta-description única por producto, construida con sus atributos reales. */
function buildDescription(p: SeedProduct): string {
  const { name } = productHeading(p);
  const colors = p.colors?.length ?? 0;
  const sizes = p.sizes?.length ?? 0;
  const prices = (p.variants ?? []).map((v) => v.price).filter((n) => n > 0);
  const min = prices.length > 0 ? Math.min(...prices) : (p.basePrice ?? 0);

  const bits: string[] = [];
  if (p.type) bits.push(`tipo ${p.type.toLowerCase()}`);
  if (colors > 1) bits.push(`${colors} colores disponibles`);
  else if (colors === 1 && p.colors) bits.push(`color ${p.colors[0].toLowerCase()}`);
  if (sizes > 1) bits.push(`tallas ${p.sizes!.join("/")}`);
  if (min > 0) bits.push(`desde ${copPrice(min)}`);

  const detail = bits.length > 0 ? ` ${bits.join(", ")}.` : "";
  return `${name} en Cali —${detail} Envío a toda Colombia, pago en línea y atención por WhatsApp en Accesorios JS.`.replace(/\s+/g, " ").slice(0, 300);
}

export const Route = createFileRoute("/producto/$code")({
  head: ({ params }) => {
    const p = SEED_BY_CODE.get(params.code);
    const url = `https://www.accesoriosjs.com/producto/${params.code}`;
    const heading = p ? productHeading(p) : null;
    const name = heading ? heading.name : params.code;
    const title = heading ? `${name} — ${heading.context} | Accesorios JS` : `${params.code} — Accesorios JS Cali`;
    const description = p
      ? buildDescription(p)
      : `Compra ${params.code} en Accesorios JS Cali: precios, colores, tallas y disponibilidad.`;
    const firstImg = p?.imagesByColor ? Object.values(p.imagesByColor).find((arr) => arr && arr.length > 0)?.[0] : undefined;
    const ogImage = firstImg
      ? (firstImg.startsWith("http") ? firstImg : `https://www.accesoriosjs.com${firstImg}`)
      : "https://www.accesoriosjs.com/og-image.jpg";

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { property: "og:url", content: url },
        { property: "og:image", content: ogImage },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: ogImage },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },

  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-display text-3xl font-black">Producto no encontrado</h1>
      <Link to="/catalogo" className="mt-4 inline-block text-primary hover:underline">
        Volver al catálogo
      </Link>
    </div>
  ),
  errorComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-display text-3xl font-black">No se pudo cargar el producto</h1>
    </div>
  ),
  component: ProductDetail,
});


function ProductDetail() {
  const { code } = Route.useParams();
  const product = useProduct(code);
  const allProducts = useProducts();
  const { add } = useCart();

  if (!product) throw notFound();

  // Solo mostrar colores que tengan al menos una imagen real asociada.
  // Si ningún color tiene imágenes, permitimos todos (placeholder de categoría).
  const availableColors = useMemo(() => {
    const byColor = product.imagesByColor ?? {};
    const withImages = product.colors.filter((c) => (byColor[c]?.length ?? 0) > 0);
    return withImages.length > 0 ? withImages : product.colors;
  }, [product]);

  const hasMultipleColors = availableColors.length > 1;
  const hasMultipleSizes = product.sizes.length > 1;

  // Si solo hay una opción, queda pre-seleccionada
  const [color, setColor] = useState<string | null>(hasMultipleColors ? null : availableColors[0] ?? null);
  const [size, setSize] = useState<string | null>(hasMultipleSizes ? null : product.sizes[0] ?? null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [touched, setTouched] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [calca, setCalca] = useState<string | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const info = useMemo(() => getProductInfo(product), [product]);
  const filledSpecs = useMemo(
    () => info.specs.filter((s) => s.value && s.value !== PENDING),
    [info],
  );



  // Calcas disponibles para el color activo (si el producto las tiene)
  const calcasForColor = useMemo(() => {
    if (!color) return null;
    const map = product.calcasByColor?.[color];
    if (!map) return null;
    const entries = Object.entries(map).filter(([, imgs]) => imgs && imgs.length > 0);
    return entries.length > 0 ? entries : null;
  }, [product, color]);

  // Al cambiar de color, elegir la primera calca disponible (o limpiar)
  useEffect(() => {
    if (calcasForColor && calcasForColor.length > 0) {
      setCalca((prev) => (prev && calcasForColor.some(([n]) => n === prev) ? prev : calcasForColor[0][0]));
    } else {
      setCalca(null);
    }
  }, [calcasForColor]);

  const images = useMemo(() => {
    if (calcasForColor && calca) {
      const found = calcasForColor.find(([n]) => n === calca);
      if (found) return found[1];
    }
    return getProductImages(product, color ?? undefined);
  }, [product, color, calcasForColor, calca]);
  useEffect(() => { setActiveImage(0); }, [color, calca, product.code]);


  const totalStock = productTotalStock(product);
  const pendingInventory = product.variants.length === 0;
  const outOfStock = !pendingInventory && totalStock === 0;

  const selectedVariant = useMemo(() => {
    if (!color || !size) return undefined;
    return getVariant(product, color, size);
  }, [product, color, size]);

  const unitPrice = selectedVariant?.price ?? product.basePrice;
  const variantStock = selectedVariant?.stock ?? 0;

  const errors: string[] = [];
  if (touched && hasMultipleColors && !color) errors.push("Seleccione un color.");
  if (touched && hasMultipleSizes && !size) errors.push("Seleccione una talla.");
  if (color && size && selectedVariant && selectedVariant.stock === 0)
    errors.push("Esta combinación está agotada.");

  const canAdd =
    !outOfStock &&
    !!color &&
    !!size &&
    !!selectedVariant &&
    selectedVariant.stock > 0 &&
    qty <= selectedVariant.stock;

  const handleAdd = () => {
    setTouched(true);
    if (!color || !size || !selectedVariant || selectedVariant.stock === 0) return;
    if (qty > selectedVariant.stock) {
      setQty(selectedVariant.stock);
      return;
    }
    add({ code: product.code, color, size, qty, unitPrice });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const related = allProducts.filter((p) => p.category === product.category && p.code !== product.code).slice(0, 4);

  // Saber qué colores/tallas están disponibles según la selección actual
  const colorHasStock = (c: string) => product.variants.some((v) => v.color === c && v.stock > 0);
  const sizeHasStock = (s: string) =>
    product.variants.some((v) => v.size === s && (color ? v.color === color : true) && v.stock > 0);

  // JSON-LD Product para Google/Merchant (generado desde los datos reales del producto)
  const heading = productHeading(product);
  const toAbs = (src?: string) =>
    !src ? undefined : src.startsWith("http") ? src : `https://www.accesoriosjs.com${src}`;
  const productImages = images.map(toAbs).filter(Boolean) as string[];
  const seoDescription = buildDescription(product as unknown as SeedProduct);
  const offerPrice = unitPrice > 0 ? unitPrice : product.basePrice;
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: heading.name,
    sku: product.code,
    mpn: product.code,
    brand: { "@type": "Brand", name: product.brand },
    description: product.description ? `${product.description}. ${seoDescription}` : seoDescription,
    image: productImages.length > 0 ? productImages : undefined,
    color: product.colors,
    category: getCategory(product.category)?.name ?? product.category,
    offers: {
      "@type": "Offer",
      priceCurrency: "COP",
      price: offerPrice,
      itemCondition: "https://schema.org/NewCondition",
      availability: outOfStock || pendingInventory
        ? "https://schema.org/OutOfStock"
        : "https://schema.org/InStock",
      url: `https://www.accesoriosjs.com/producto/${product.code}`,
      seller: { "@type": "Organization", name: "Accesorios JS" },
    },
  };
  const catName = getCategory(product.category)?.name ?? product.category;


  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs
        items={[
          { label: "Catálogo", to: "/catalogo" },
          { label: catName, to: "/catalogo", search: { cat: product.category } },
          { label: `${product.brand} ${product.model}` },
        ]}
      />
      <Link
        to="/catalogo"
        search={{ cat: product.category }}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" /> Catálogo
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-2xl border border-border bg-card">
            <img
              src={images[activeImage] ?? images[0]}
              alt={`${product.brand} ${product.model}${color ? " " + color : ""}`}
              className="h-full w-full object-contain object-center p-3"
            />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-md border bg-card transition ${
                    i === activeImage ? "border-primary" : "border-border hover:border-primary/60"
                  }`}
                  aria-label={`Foto ${i + 1}`}
                >
                  <img src={src} alt="" className="h-full w-full object-contain object-center p-1" />
                </button>
              ))}
            </div>
          )}
          {calcasForColor && calcasForColor.length > 0 && (
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Calca</span>
                {calca && <span className="text-xs font-semibold text-foreground">{calca}</span>}
              </div>
              <div className="flex flex-wrap gap-2">
                {calcasForColor.map(([name]) => {
                  const active = calca === name;
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setCalca(name)}
                      className={`rounded-md border px-3 py-2 text-sm transition ${
                        active
                          ? "border-primary bg-primary/15 text-primary"
                          : "border-border hover:border-primary/60"
                      }`}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>


        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">{product.brand}</p>
          <h1 className="mt-1 font-display text-3xl font-black sm:text-4xl">
            {heading.name}
            <span className="mt-1 block text-base font-semibold text-muted-foreground sm:text-lg">
              {heading.context}
            </span>
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">Código: {product.code}</p>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-display text-4xl font-black">{formatPrice(unitPrice)}</span>
            {pendingInventory ? (
              <span className="rounded-md bg-secondary px-2 py-1 text-xs font-bold uppercase text-muted-foreground">
                Pendiente de inventario
              </span>
            ) : outOfStock ? (
              <span className="rounded-md bg-destructive/15 px-2 py-1 text-xs font-bold uppercase text-destructive">
                Agotado
              </span>
            ) : selectedVariant ? (
              <span className="rounded-md bg-whatsapp/15 px-2 py-1 text-xs font-bold uppercase text-whatsapp">
                En stock · {variantStock}
              </span>
            ) : (
              <span className="rounded-md bg-secondary px-2 py-1 text-xs font-bold uppercase text-muted-foreground">
                Selecciona opciones
              </span>
            )}
          </div>

          <p className="mt-6 leading-relaxed text-foreground/85">{product.description}</p>

          {/* Selector de color */}
          {!outOfStock && (
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Color {hasMultipleColors && <span className="text-destructive">*</span>}
                </span>
                {color && <span className="text-xs font-semibold text-foreground">{color}</span>}
              </div>
              <div className="flex flex-wrap gap-2">
                {availableColors.map((c) => {
                  const available = colorHasStock(c);
                  const active = color === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      disabled={!available}
                      onClick={() => {
                        setColor(c);
                        // si la talla actual no existe para este color, resetear
                        if (size && !product.variants.some((v) => v.color === c && v.size === size && v.stock > 0)) {
                          setSize(hasMultipleSizes ? null : product.sizes[0] ?? null);
                        }
                      }}
                      className={`rounded-md border px-3 py-2 text-sm transition ${
                        active
                          ? "border-primary bg-primary/15 text-primary"
                          : available
                            ? "border-border hover:border-primary/60"
                            : "cursor-not-allowed border-border bg-secondary/40 text-muted-foreground line-through"
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Selector de talla */}
          {!outOfStock && (
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Talla {hasMultipleSizes && <span className="text-destructive">*</span>}
                </span>
                <div className="flex items-center gap-2">
                  {size && <span className="text-xs font-semibold text-foreground">{size}</span>}
                  {info.sizeGuide !== "none" && (
                    <button
                      type="button"
                      onClick={() => setSizeGuideOpen(true)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      <Ruler className="h-3.5 w-3.5" /> ¿Cómo elijo mi talla?
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => {
                  const available = sizeHasStock(s);
                  const active = size === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={!available}
                      onClick={() => setSize(s)}
                      className={`min-w-[44px] rounded-md border px-3 py-2 text-sm font-semibold transition ${
                        active
                          ? "border-primary bg-primary/15 text-primary"
                          : available
                            ? "border-border hover:border-primary/60"
                            : "cursor-not-allowed border-border bg-secondary/40 text-muted-foreground line-through"
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mensajes de error */}
          {errors.length > 0 && (
            <div className="mt-4 space-y-1 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2">
              {errors.map((e, i) => (
                <p key={i} className="flex items-center gap-2 text-sm font-medium text-destructive">
                  <AlertCircle className="h-4 w-4" /> {e}
                </p>
              ))}
            </div>
          )}

          {!outOfStock && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-md border border-border bg-card">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="grid h-11 w-11 place-items-center hover:bg-secondary"
                  aria-label="Restar"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-semibold">{qty}</span>
                <button
                  onClick={() => setQty((q) => (selectedVariant ? Math.min(selectedVariant.stock, q + 1) : q + 1))}
                  className="grid h-11 w-11 place-items-center hover:bg-secondary"
                  aria-label="Sumar"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={handleAdd}
                aria-disabled={!canAdd}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-semibold transition sm:flex-none ${
                  canAdd
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "bg-secondary text-muted-foreground hover:bg-secondary/80"
                }`}
              >
                {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                {added ? "Agregado" : "Agregar al carrito"}
              </button>
              <Link
                to="/carrito"
                className="inline-flex items-center justify-center rounded-md border border-border bg-card px-5 py-3 text-sm font-semibold hover:border-primary/60"
              >
                Ver carrito
              </Link>
            </div>
          )}

          {!canAdd && !outOfStock && !touched && (hasMultipleColors || hasMultipleSizes) && (
            <p className="mt-3 text-xs text-muted-foreground">
              {hasMultipleColors && !color && "Selecciona un color"}
              {hasMultipleColors && !color && hasMultipleSizes && !size && " y "}
              {hasMultipleSizes && !size && "selecciona una talla"} para continuar.
            </p>
          )}

          {/* Bloque de confianza cerca del CTA */}
          <TrustBadges className="mt-5" />

          {/* Ficha técnica */}
          <div className="mt-8 border-t border-border pt-6">
            <h2 className="font-display text-lg font-black">Descripción</h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground/85">
              {info.shortDescription}
            </p>

            {filledSpecs.length > 0 && (
              <>
                <h2 className="mt-6 font-display text-lg font-black">
                  Especificaciones técnicas
                </h2>
                <dl className="mt-3 divide-y divide-border rounded-md border border-border bg-card/40 text-sm">
                  {filledSpecs.map((s) => (
                    <div
                      key={s.label}
                      className="flex flex-col gap-0.5 px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                    >
                      <dt className="text-muted-foreground">{s.label}</dt>
                      <dd className="font-semibold text-foreground">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}

          </div>
        </div>
      </div>

      <SizeGuideModal
        kind={info.sizeGuide}
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
      />


      <ProductReviews productCode={product.code} />

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-2xl font-black">También te puede interesar</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.code} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
