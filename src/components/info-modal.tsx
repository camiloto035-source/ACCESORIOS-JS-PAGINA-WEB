import { useEffect } from "react";
import { X, MapPin, Clock, Phone, Instagram, CreditCard, QrCode } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { STORE, whatsappUrl } from "@/lib/config";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function InfoModal({ open, onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const socials = [
    STORE.social.instagram && { label: "Instagram", href: STORE.social.instagram, icon: Instagram, handle: "@accesorioss_js" },
    STORE.social.tiktok && { label: "TikTok", href: STORE.social.tiktok, icon: TikTokIcon, handle: "@accesoriosjs1" },
  ].filter(Boolean) as { label: string; href: string; icon: React.ComponentType<{ className?: string }>; handle: string }[];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-border bg-card shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border bg-gradient-to-br from-primary/15 via-card to-card px-5 py-4">
          <div>
            <h2 id="info-modal-title" className="font-display text-xl font-black">{STORE.name}</h2>
            <p className="text-xs text-muted-foreground">{STORE.tagline}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="grid h-9 w-9 place-items-center rounded-md border border-border bg-background/60 hover:border-primary/60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <ul className="space-y-4 text-sm">
            <InfoRow icon={MapPin} title="Dirección">
              {STORE.address}<br />
              {STORE.city}
            </InfoRow>

            <InfoRow icon={Clock} title="Horarios">
              {STORE.hours.map((h) => (
                <div key={h.label}>
                  <span className="font-medium">{h.label}:</span> {h.hours}
                </div>
              ))}
            </InfoRow>

            <InfoRow icon={Phone} title="WhatsApp">
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-whatsapp hover:underline"
              >
                {STORE.whatsappDisplay}
              </a>
            </InfoRow>

            {socials.length > 0 && (
              <InfoRow icon={Instagram} title="Redes sociales">
                <div className="flex flex-col gap-1.5">
                  {socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-primary hover:underline"
                    >
                      <s.icon className="h-4 w-4" />
                      <span className="font-medium">{s.label}</span>
                      <span className="text-muted-foreground">· {s.handle}</span>
                    </a>
                  ))}
                </div>
              </InfoRow>
            )}

            <InfoRow icon={CreditCard} title="Métodos de pago">
              <div className="flex flex-wrap gap-1.5">
                {STORE.paymentMethods.map((m) => (
                  <span key={m} className="rounded-md border border-border bg-secondary/40 px-2 py-1 text-xs font-medium">
                    {m}
                  </span>
                ))}
              </div>
            </InfoRow>

            <InfoRow icon={QrCode} title="Compartir catálogo">
              <Link
                to="/qr"
                onClick={onClose}
                className="inline-flex items-center gap-2 rounded-md border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/20"
              >
                Ver código QR
              </Link>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Descárgalo para tarjetas, afiches o publicidad.
              </p>
            </InfoRow>
          </ul>
        </div>
      </div>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex gap-3">
      <div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-md bg-primary/15 text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{title}</div>
        <div className="mt-0.5 text-foreground/90">{children}</div>
      </div>
    </li>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.5 3a5.5 5.5 0 0 0 4 4V10a8.5 8.5 0 0 1-4-1v6a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3V3h3z" />
    </svg>
  );
}
