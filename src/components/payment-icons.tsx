import { CreditCard, Banknote, Landmark, MessageCircle } from "lucide-react";

// Placeholders genéricos de métodos de pago. Reemplazar por logos reales
// (Visa, Mastercard, PSE, Nequi, Daviplata, etc.) cuando estén disponibles.
export function PaymentIcons({ className = "" }: { className?: string }) {
  const items = [
    { icon: CreditCard, label: "Tarjeta" },
    { icon: Landmark, label: "PSE" },
    { icon: Banknote, label: "Contraentrega" },
    { icon: MessageCircle, label: "WhatsApp" },
  ];
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {items.map(({ icon: Icon, label }) => (
        <div
          key={label}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-foreground/80"
          title={label}
        >
          <Icon className="h-3.5 w-3.5 text-primary" />
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
