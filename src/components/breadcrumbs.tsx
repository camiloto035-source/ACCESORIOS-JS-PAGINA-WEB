import { Link } from "@tanstack/react-router";
import { ChevronRight, Home } from "lucide-react";

export interface Crumb {
  label: string;
  to?: string;
  search?: Record<string, string>;
}

/**
 * Breadcrumbs accesibles + JSON-LD BreadcrumbList automático.
 * Se renderizan como una tira compacta encima del título de la página.
 */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const base = "https://www.accesoriosjs.com";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      item: c.to ? `${base}${c.to}` : undefined,
    })),
  };

  return (
    <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1 text-xs text-muted-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Link to="/" className="inline-flex items-center gap-1 hover:text-foreground" aria-label="Inicio">
        <Home className="h-3.5 w-3.5" />
      </Link>
      {items.map((c, i) => (
        <span key={i} className="inline-flex items-center gap-1">
          <ChevronRight className="h-3.5 w-3.5 opacity-60" />
          {c.to && i < items.length - 1 ? (
            <Link
              to={c.to}
              search={c.search as never}
              className="hover:text-foreground"
            >
              {c.label}
            </Link>
          ) : (
            <span className="font-medium text-foreground/80" aria-current={i === items.length - 1 ? "page" : undefined}>
              {c.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
