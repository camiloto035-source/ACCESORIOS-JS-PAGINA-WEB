import { useEffect, useState } from "react";
import { resolveFotoUrl, TIPO_FOTO_LABEL, type VisorFoto } from "@/lib/wiki-compat";

export function VisorFotoImg({ foto, className }: { foto: VisorFoto; className?: string }) {
  const [src, setSrc] = useState<string>("");

  useEffect(() => {
    let alive = true;
    resolveFotoUrl(foto.url)
      .then((u) => alive && setSrc(u))
      .catch(() => alive && setSrc(""));
    return () => {
      alive = false;
    };
  }, [foto.url]);

  return (
    <figure className={className}>
      <div className="aspect-square overflow-hidden rounded-lg border border-border bg-secondary">
        {src ? (
          <img
            src={src}
            alt={`Visor — ${TIPO_FOTO_LABEL[foto.tipo]}`}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-[10px] text-muted-foreground">
            Sin vista previa
          </div>
        )}
      </div>
      <figcaption className="mt-1 text-center text-[10px] text-muted-foreground">
        {TIPO_FOTO_LABEL[foto.tipo]}
      </figcaption>
    </figure>
  );
}
