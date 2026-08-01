import { getProductImage, type Product } from "@/lib/products";

interface Props {
  product: Product;
  color?: string;
  className?: string;
}

/**
 * Muestra la imagen de un producto. Si no hay foto real, usa el placeholder
 * de la categoría definido en /public/images/<Categoria>/_placeholder.jpg.
 *
 * Para asociar las fotos reales: ver public/images/README.md.
 */
export function ProductImage({ product, color, className }: Props) {
  const src = getProductImage(product, color);
  return (
    <img
      src={src}
      alt={`${product.brand} ${product.model}${color ? " " + color : ""}`}
      loading="lazy"
      className={className}
    />
  );
}
