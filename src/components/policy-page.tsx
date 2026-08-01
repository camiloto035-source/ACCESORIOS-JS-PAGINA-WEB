import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

interface Props {
  title: string;
  updatedAt?: string;
  children: ReactNode;
}

export function PolicyPage({ title, updatedAt, children }: Props) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" /> Volver al inicio
      </Link>
      <h1 className="mt-4 font-display text-3xl font-black sm:text-4xl">
        {title}
      </h1>
      {updatedAt && (
        <p className="mt-1 text-xs text-muted-foreground">
          Última actualización: {updatedAt}
        </p>
      )}
      <div className="prose prose-invert mt-6 max-w-none text-foreground/85 [&_h2]:font-display [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-black [&_h2]:text-foreground [&_h3]:mt-6 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-foreground [&_p]:mt-3 [&_p]:leading-relaxed [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mt-1 [&_strong]:text-foreground">
        {children}
      </div>
      <p className="mt-10 text-xs text-muted-foreground">
        ¿Dudas sobre esta política? Escríbenos por{" "}
        <Link to="/contacto" className="text-primary hover:underline">
          la página de contacto
        </Link>
        .
      </p>
    </div>
  );
}
