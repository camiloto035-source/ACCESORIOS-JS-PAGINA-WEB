// Tipos oficiales de la API de Loyverse (subset utilizado por la tienda).
// Docs: https://developer.loyverse.com/docs/

export interface LoyverseCategory {
  id: string;
  name: string;
  color?: string | null;
  created_at?: string;
  deleted_at?: string | null;
}

export interface LoyverseStorePrice {
  store_id: string;
  pricing_type: "FIXED" | "VARIABLE";
  price: number | null;
  available_for_sale: boolean;
  optimal_stock: number | null;
  low_stock: number | null;
}

export interface LoyverseVariant {
  variant_id: string;
  item_id: string;
  sku: string | null;
  reference_variant_id?: string | null;
  option1_value: string | null;
  option2_value: string | null;
  option3_value: string | null;
  barcode: string | null;
  cost: number;
  purchase_cost: number;
  default_pricing_type: "FIXED" | "VARIABLE";
  default_price: number | null;
  stores: LoyverseStorePrice[];
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export interface LoyverseItem {
  id: string;
  handle: string;
  reference_id: string | null;
  item_name: string;
  description: string | null;
  track_stock: boolean;
  sold_by_weight: boolean;
  is_composite: boolean;
  category_id: string | null;
  tax_ids: string[];
  modifier_ids: string[];
  form?: string;
  color?: string;
  image_url: string | null;
  option1_name: string | null;
  option2_name: string | null;
  option3_name: string | null;
  variants: LoyverseVariant[];
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export interface LoyverseInventoryLevel {
  variant_id: string;
  store_id: string;
  in_stock: number;
  updated_at?: string;
}

export interface LoyverseStore {
  id: string;
  name: string;
  address?: string | null;
  city?: string | null;
  region?: string | null;
  country_code?: string | null;
  deleted_at?: string | null;
}

export interface LoyverseModifier {
  id: string;
  name: string;
  options: { id: string; name: string; price: number }[];
}

export interface LoyverseWebhook {
  id: string;
  url: string;
  events: string[];
  created_at?: string;
  updated_at?: string;
}

export interface PaginatedResponse<T> {
  cursor?: string;
  items?: T[];
  categories?: T[];
  inventory_levels?: T[];
  variants?: T[];
  modifiers?: T[];
  webhooks?: T[];
  stores?: T[];
  receipts?: T[];
}

// ── Recibos (ventas) ──────────────────────────────────────────────────────
// GET /v1.0/receipts — usado para calcular el ranking de productos más
// vendidos a partir de ventas reales registradas en el POS.
export interface LoyverseLineItem {
  id?: string;
  item_id: string | null;
  variant_id: string | null;
  item_name: string | null;
  variant_name?: string | null;
  sku: string | null;
  quantity: number;
  price: number | null;
  gross_total_money?: number;
  total_money?: number;
  total_discount?: number;
}

export interface LoyverseReceipt {
  receipt_number: string;
  receipt_type: "SALE" | "REFUND";
  refund_for?: string | null;
  order?: string | null;
  store_id: string;
  receipt_date: string;
  created_at?: string;
  updated_at?: string;
  cancelled_at?: string | null;
  total_money: number;
  line_items: LoyverseLineItem[];
}
