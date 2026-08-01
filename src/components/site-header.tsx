import { Link } from "@tanstack/react-router";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { CATEGORIES } from "@/lib/products";
import { STORE } from "@/lib/config";
import logoAsset from "@/assets/accesorios-js-logo.jpeg.asset.json";

export function SiteHeader() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto grid max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2" onClick={() => setOpen(false)}>
          <img
            src={logoAsset.url}
            alt={`${STORE.name} logo`}
            width={40}
            height={40}
            className="h-10 w-10 shrink-0 rounded-full object-cover"
          />
          <div className="min-w-0 leading-tight">
            <div className="font-display text-base font-black tracking-tight">{STORE.name}</div>
            <div className="hidden text-[10px] uppercase tracking-widest text-muted-foreground sm:block">
              {STORE.tagline}
            </div>
          </div>
        </Link>


        <nav className="hidden items-center justify-center gap-1 md:flex">
          <Link
            to="/catalogo"
            className="rounded-md px-3 py-2 text-sm font-medium text-foreground/80 transition hover:text-primary"
            activeProps={{ className: "text-primary" }}
          >
            Catálogo
          </Link>
          {CATEGORIES.slice(0, 4).map((c) => (
            <Link
              key={c.slug}
              to="/catalogo"
              search={{ cat: c.slug }}
              className="rounded-md px-3 py-2 text-sm font-medium text-foreground/80 transition hover:text-primary"
            >
              {c.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link
            to="/catalogo"
            aria-label="Buscar"
            className="grid h-10 w-10 place-items-center rounded-md text-foreground/80 transition hover:bg-secondary hover:text-foreground"
          >
            <Search className="h-5 w-5" />
          </Link>
          <Link
            to="/carrito"
            aria-label="Carrito"
            className="relative grid h-10 w-10 place-items-center rounded-md text-foreground/80 transition hover:bg-secondary hover:text-foreground"
          >
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                {count}
              </span>
            )}
          </Link>
          <button
            onClick={() => setOpen((o) => !o)}
            aria-label="Menú"
            className="grid h-10 w-10 place-items-center rounded-md text-foreground/80 transition hover:bg-secondary hover:text-foreground md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col px-4 py-2">
            <Link
              to="/catalogo"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-3 text-sm font-medium hover:bg-secondary"
            >
              Todo el catálogo
            </Link>
            {CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                to="/catalogo"
                search={{ cat: c.slug }}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium hover:bg-secondary"
              >
                <span className="text-base">{c.icon}</span>
                {c.name}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
