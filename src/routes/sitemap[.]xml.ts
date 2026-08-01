import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import seed from "@/data/inventory-seed.json";
import { HIDDEN_ACCESSORY_BRANDS, HIDDEN_CATEGORIES } from "@/lib/catalog-store";

const BASE_URL = "https://accesoriosjs.com";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/catalogo", changefreq: "daily", priority: "0.9" },
          { path: "/contacto", changefreq: "monthly", priority: "0.6" },
          { path: "/qr", changefreq: "yearly", priority: "0.3" },
          { path: "/cascos-cali", changefreq: "weekly", priority: "0.9" },
          { path: "/chaquetas-cali", changefreq: "weekly", priority: "0.9" },
          { path: "/impermeables-cali", changefreq: "weekly", priority: "0.9" },
          { path: "/maleteros-cali", changefreq: "weekly", priority: "0.9" },
          { path: "/accesorios-moto-cali", changefreq: "weekly", priority: "0.9" },
          { path: "/guia-cascos", changefreq: "monthly", priority: "0.7" },
          { path: "/guias", changefreq: "monthly", priority: "0.7" },
          { path: "/guias/talla-casco-moto", changefreq: "monthly", priority: "0.7" },
          { path: "/guias/certificacion-dot-ece", changefreq: "monthly", priority: "0.7" },
          { path: "/guias/accesorios-moto-clima-colombia", changefreq: "monthly", priority: "0.7" },


          { path: "/politica-de-envios", changefreq: "monthly", priority: "0.4" },
          { path: "/cambios-y-devoluciones", changefreq: "monthly", priority: "0.4" },
          { path: "/garantia", changefreq: "monthly", priority: "0.4" },
          { path: "/terminos-y-condiciones", changefreq: "yearly", priority: "0.3" },
          { path: "/politica-de-privacidad", changefreq: "yearly", priority: "0.3" },
        ];




        const categories = (seed as any).categories ?? [];
        for (const c of categories) {
          if (HIDDEN_CATEGORIES.includes(c.slug)) continue;
          entries.push({
            path: `/catalogo?cat=${encodeURIComponent(c.slug)}`,
            changefreq: "weekly",
            priority: "0.8",
          });
        }

        const products = (seed as any).products ?? [];
        for (const p of products) {
          if (HIDDEN_CATEGORIES.includes(p.category)) continue;
          if (p.category === "accesorios" && HIDDEN_ACCESSORY_BRANDS.has(p.brand)) continue;
          entries.push({
            path: `/producto/${encodeURIComponent(p.code)}`,
            changefreq: "weekly",
            priority: "0.7",
          });
        }

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
