import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Phone, Clock, Mail, MessageCircle } from "lucide-react";
import { STORE, whatsappUrl } from "@/lib/config";

export const Route = createFileRoute("/contacto")({
  head: () => ({
    meta: [
      { title: `Contacto — ${STORE.name}` },
      {
        name: "description",
        content: `Contáctanos en ${STORE.name}. WhatsApp ${STORE.whatsappDisplay}, ${STORE.address}. Atención lunes a domingo.`,
      },
      { property: "og:title", content: `Contacto — ${STORE.name}` },
      { property: "og:description", content: `Escríbenos por WhatsApp al ${STORE.whatsappDisplay} o visítanos en ${STORE.address}.` },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.accesoriosjs.com/contacto" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: `Contacto — ${STORE.name}` },
      { name: "twitter:description", content: `Escríbenos por WhatsApp al ${STORE.whatsappDisplay}.` },
    ],
    links: [{ rel: "canonical", href: "https://www.accesoriosjs.com/contacto" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: STORE.name,
          image: "https://www.accesoriosjs.com/og-image.jpg",
          telephone: `+${STORE.whatsappNumber}`,
          url: "https://www.accesoriosjs.com/contacto",
          address: {
            "@type": "PostalAddress",
            streetAddress: STORE.address,
            addressLocality: "Cali",
            addressRegion: "Valle del Cauca",
            addressCountry: "CO",
          },
          openingHours: "Mo-Su 08:00-18:00",
          areaServed: "Cali, Valle del Cauca, Colombia",
        }),
      },
    ],
  }),
  component: ContactPage,
});


function ContactPage() {
  const socials = Object.entries(STORE.social).filter(([, url]) => Boolean(url));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <header>
        <h1 className="font-display text-3xl font-black sm:text-4xl">Contacto</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Estamos para ayudarte. Escríbenos por WhatsApp o pásate por nuestro punto.
        </p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <a
          href={whatsappUrl()}
          target="_blank"
          rel="noreferrer"
          className="group flex items-start gap-3 rounded-xl border border-border bg-card p-5 transition hover:border-primary/60 hover:shadow-glow"
        >
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-primary/15 text-primary">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">WhatsApp</div>
            <div className="mt-1 font-display text-lg font-black">{STORE.whatsappDisplay}</div>
            <div className="mt-1 text-sm text-muted-foreground">Toca para iniciar una conversación</div>
          </div>
        </a>

        <a
          href={`tel:+${STORE.whatsappNumber}`}
          className="group flex items-start gap-3 rounded-xl border border-border bg-card p-5 transition hover:border-primary/60"
        >
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-primary/15 text-primary">
            <Phone className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Teléfono</div>
            <div className="mt-1 font-display text-lg font-black">+57 {STORE.whatsappDisplay}</div>
            <div className="mt-1 text-sm text-muted-foreground">Llamadas en horario de atención</div>
          </div>
        </a>

        <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-5">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-primary/15 text-primary">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Dirección</div>
            <div className="mt-1 font-display text-lg font-black">{STORE.address}</div>
            {STORE.city && <div className="mt-1 text-sm text-muted-foreground">{STORE.city}</div>}
            {STORE.googleMapsUrl && (
              <a
                href={STORE.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-sm font-semibold text-primary hover:underline"
              >
                Ver en Google Maps →
              </a>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-5">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-primary/15 text-primary">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Horario de atención</div>
            <ul className="mt-1 space-y-0.5 text-sm">
              {STORE.hours.map((h) => (
                <li key={h.label}>
                  <span className="font-semibold">{h.label}: </span>
                  <span className="text-muted-foreground">{h.hours}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {STORE.email && (
          <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-5">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-primary/15 text-primary">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Email</div>
              <a href={`mailto:${STORE.email}`} className="mt-1 block font-display text-lg font-black hover:text-primary">
                {STORE.email}
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Redes sociales — se muestran cuando se configuren */}
      {socials.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-xl font-black">Síguenos</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {socials.map(([name, url]) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="rounded-md border border-border bg-card px-4 py-2 text-sm font-medium capitalize hover:border-primary/60 hover:text-primary"
              >
                {name}
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Google Maps — se muestra cuando se pegue el enlace embed */}
      {STORE.googleMapsEmbedUrl && (
        <section className="mt-10">
          <h2 className="font-display text-xl font-black">Cómo llegar</h2>
          <div className="mt-3 overflow-hidden rounded-xl border border-border">
            <iframe
              title="Ubicación en Google Maps"
              src={STORE.googleMapsEmbedUrl}
              width="100%"
              height="360"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block w-full"
            />
          </div>
        </section>
      )}
    </div>
  );
}
