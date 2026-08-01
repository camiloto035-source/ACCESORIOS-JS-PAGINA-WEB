import { Shield, Truck, MessageCircle } from "lucide-react";

export function TrustBadges({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground ${className}`}
    >
      <span className="inline-flex items-center gap-1.5">
        <Shield className="h-3.5 w-3.5 text-primary" />
        Compra segura
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Truck className="h-3.5 w-3.5 text-primary" />
        Envíos a todo Colombia
      </span>
      <span className="inline-flex items-center gap-1.5">
        <MessageCircle className="h-3.5 w-3.5 text-primary" />
        Atención por WhatsApp
      </span>
    </div>
  );
}
