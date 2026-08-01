// Persistencia + tipos del flujo de checkout (frontend-only por ahora).
// Cuando se conecte una pasarela real (Wompi / Mercado Pago / PayU) solo hay
// que reemplazar `createOrderMock` por la llamada real al backend/serverFn.

import { z } from "zod";

export const CHECKOUT_STORAGE_KEY = "motogear.checkout.v1";

export const shippingMethods = [
  {
    id: "cali_domicilio",
    label: "Domicilio en Cali",
    price: 8000,
    eta: "1–2 días hábiles",
  },
  {
    id: "nacional",
    label: "Envío nacional (Servientrega / Interrapidísimo)",
    price: 18000,
    eta: "2–5 días hábiles",
  },
  {
    id: "recoger",
    label: "Recoger en la tienda",
    price: 0,
    eta: "Cra 15 #8-100, Cali",
  },
] as const;

export type ShippingMethodId = (typeof shippingMethods)[number]["id"];

export const checkoutSchema = z.object({
  firstName: z.string().trim().min(2, "Ingresa tu nombre").max(60),
  lastName: z.string().trim().min(2, "Ingresa tu apellido").max(60),
  phone: z
    .string()
    .trim()
    .min(7, "Ingresa un teléfono válido")
    .max(20)
    .regex(/^[0-9+\s()-]+$/, "Solo números y símbolos"),
  email: z.string().trim().email("Correo inválido").max(120),
  department: z.string().trim().min(2, "Ingresa el departamento").max(60),
  city: z.string().trim().min(2, "Ingresa la ciudad").max(60),
  address: z.string().trim().min(4, "Ingresa la dirección").max(160),
  neighborhood: z.string().trim().max(80).optional().or(z.literal("")),
  notes: z.string().trim().max(300).optional().or(z.literal("")),
  shippingMethod: z.enum(["cali_domicilio", "nacional", "recoger"]),
});

export type CheckoutData = z.infer<typeof checkoutSchema>;

export function getShipping(id: ShippingMethodId) {
  return shippingMethods.find((s) => s.id === id)!;
}

export function loadCheckout(): Partial<CheckoutData> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CHECKOUT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveCheckout(data: Partial<CheckoutData>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* quota */
  }
}
