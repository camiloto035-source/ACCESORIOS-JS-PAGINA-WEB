// Configuración global del negocio.
// Centralizada aquí para que más adelante pueda editarse desde el panel admin.
// Los campos marcados como "" / [] están preparados para llenarse después
// (redes sociales, Google Maps, etc.) sin tocar componentes.

export type BusinessHours = {
  label: string; // Ej: "Lunes a Domingo"
  hours: string; // Ej: "8:00 AM - 6:00 PM"
};

export type SocialLinks = {
  instagram: string;
  facebook: string;
  tiktok: string;
  youtube: string;
};

export const STORE = {
  name: "Accesorios JS",
  tagline: "Accesorios para motociclistas",

  // WhatsApp en formato internacional sin '+', Colombia: 57 + número
  whatsappNumber: "573225937155",
  whatsappDisplay: "322 593 7155",
  whatsappLink: "https://wa.me/573225937155",

  // Dirección física
  address: "Cra 15 #8-100",
  city: "Cali, Colombia",

  // Email de contacto (opcional, se llena luego)
  email: "",

  // Horarios de atención (editable a futuro)
  hours: [
    { label: "Lunes a Domingo", hours: "8:00 AM - 6:00 PM" },
  ] as BusinessHours[],

  // Redes sociales
  social: {
    instagram: "https://www.instagram.com/accesorioss_js/",
    facebook: "",
    tiktok: "https://www.tiktok.com/@accesoriosjs1",
    youtube: "",
  } as SocialLinks,

  // Métodos de pago aceptados en el local
  paymentMethods: [
    "Efectivo",
    "Addi",
    "Nequi",
    "Transferencia",
    "Datáfono (tarjeta débito/crédito)",
  ],

  // Google Maps — pega aquí el enlace (embed o share) cuando lo tengas
  googleMapsUrl: "",
  googleMapsEmbedUrl: "",

  // Mensaje por defecto enviado al hacer clic en el botón flotante
  whatsappDefaultMessage: "Hola Accesorios JS, quisiera más información sobre sus productos.",
};

// Helper: construye un enlace de WhatsApp con un mensaje pre-cargado
export function whatsappUrl(message?: string) {
  const text = encodeURIComponent(message ?? STORE.whatsappDefaultMessage);
  return `https://wa.me/${STORE.whatsappNumber}?text=${text}`;
}
