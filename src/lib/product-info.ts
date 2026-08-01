// Ficha técnica y descripción corta por producto. NO se auto-inventan specs:
// si no hay dato confirmado, el campo queda como "Pendiente de completar"
// para que el dueño lo edite después. Se puede sobrescribir por código
// específico en OVERRIDES.

import type { Product } from "@/lib/catalog-store";

export const PENDING = "Pendiente de completar";

export type SizeGuideKind = "helmet" | "apparel" | "none";

export interface ProductInfo {
  shortDescription: string;
  specs: { label: string; value: string }[];
  sizeGuide: SizeGuideKind;
}

// Descripciones cortas y specs por categoría. Todos los valores concretos
// como certificaciones, peso, materiales quedan como "Pendiente de completar"
// hasta que se confirmen.
function defaultsFor(product: Product): ProductInfo {
  const cat = product.category;
  if (cat === "cascos") {
    return {
      shortDescription:
        `Casco ${product.brand} ${product.model} para uso urbano y en ruta. ` +
        `Diseño pensado para brindar seguridad y comodidad en el día a día del motociclista.`,
      specs: [
        { label: "Material del casco", value: PENDING },
        { label: "Certificación (DOT/ECE)", value: PENDING },
        { label: "Peso aproximado", value: PENDING },
        { label: "Sistema de ajuste", value: PENDING },
        { label: "Ventilación", value: PENDING },
        { label: "Visor", value: PENDING },
      ],
      sizeGuide: "helmet",
    };
  }
  if (cat === "chaquetas") {
    return {
      shortDescription:
        `Chaqueta ${product.brand} ${product.model}. ` +
        `Pensada para el uso diario en moto, combinando protección, comodidad y estilo.`,
      specs: [
        { label: "Material exterior", value: PENDING },
        { label: "Protecciones", value: PENDING },
        { label: "Impermeable / Cortaviento", value: PENDING },
        { label: "Género", value: product.gender ?? PENDING },
        { label: "Reflectivos", value: PENDING },
      ],
      sizeGuide: "apparel",
    };
  }
  if (cat === "impermeables") {
    return {
      shortDescription:
        `Impermeable ${product.brand} ${product.model}. ` +
        `Ideal para conducir bajo lluvia manteniéndote seco y visible en la vía.`,
      specs: [
        { label: "Material", value: PENDING },
        { label: "Tipo (siliconado/PVC/sudadera)", value: PENDING },
        { label: "Reflectivos", value: PENDING },
        { label: "Tallas disponibles", value: product.sizes.join(", ") || PENDING },
      ],
      sizeGuide: "apparel",
    };
  }
  if (cat === "maleteros") {
    return {
      shortDescription:
        `Maletero ${product.brand} ${product.model}. ` +
        `Almacenamiento seguro para tus objetos personales en trayectos largos y cortos.`,
      specs: [
        { label: "Capacidad", value: product.type ?? PENDING },
        { label: "Material", value: PENDING },
        { label: "Sistema de cierre", value: PENDING },
        { label: "Base universal", value: PENDING },
      ],
      sizeGuide: "none",
    };
  }
  if (cat === "chalecos") {
    return {
      shortDescription:
        `Chaleco ${product.brand} ${product.model}. ` +
        `Diseñado para mejorar tu visibilidad en la vía.`,
      specs: [
        { label: "Material", value: PENDING },
        { label: "Reflectivos", value: PENDING },
        { label: "Cierre", value: PENDING },
      ],
      sizeGuide: "apparel",
    };
  }
  // accesorios y otras categorías
  return {
    shortDescription:
      `${product.brand} ${product.model}. Accesorio para motociclistas disponible en Accesorios JS.`,
    specs: [
      { label: "Compatibilidad", value: PENDING },
      { label: "Material", value: PENDING },
      { label: "Descripción detallada", value: PENDING },
    ],
    sizeGuide: "none",
  };
}

// Overrides por código de producto (para completar manualmente sin tocar más código).
const OVERRIDES: Record<string, Partial<ProductInfo>> = {
  // Ejemplo:
  // "CASCOS-ICH-501": {
  //   shortDescription: "Texto real confirmado…",
  //   specs: [{ label: "Certificación", value: "DOT" }, ...],
  // },
};

export function getProductInfo(product: Product): ProductInfo {
  const base = defaultsFor(product);
  const ov = OVERRIDES[product.code];
  if (!ov) return base;
  return {
    shortDescription: ov.shortDescription ?? base.shortDescription,
    specs: ov.specs ?? base.specs,
    sizeGuide: ov.sizeGuide ?? base.sizeGuide,
  };
}

// Tablas de tallas de referencia. Editables aquí.
export const HELMET_SIZE_TABLE: { size: string; cm: string }[] = [
  { size: "XS", cm: "53 – 54 cm" },
  { size: "S", cm: "55 – 56 cm" },
  { size: "M", cm: "57 – 58 cm" },
  { size: "L", cm: "59 – 60 cm" },
  { size: "XL", cm: "61 – 62 cm" },
  { size: "XXL", cm: "63 – 64 cm" },
];

export const APPAREL_SIZE_TABLE: {
  size: string;
  pecho: string;
  cintura: string;
}[] = [
  { size: "S", pecho: "88 – 94 cm", cintura: "74 – 80 cm" },
  { size: "M", pecho: "95 – 101 cm", cintura: "81 – 87 cm" },
  { size: "L", pecho: "102 – 108 cm", cintura: "88 – 94 cm" },
  { size: "XL", pecho: "109 – 115 cm", cintura: "95 – 101 cm" },
  { size: "XXL", pecho: "116 – 122 cm", cintura: "102 – 108 cm" },
];
