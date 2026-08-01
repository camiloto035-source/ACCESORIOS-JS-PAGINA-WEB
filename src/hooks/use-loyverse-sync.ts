// Hook cliente que sincroniza el catálogo con Loyverse.
// - Fetch inicial al montar.
// - Polling cada N minutos como fallback si no hay webhook activo.
// - En caso de error, mantiene el catálogo actual (JSON seed / cache) intacto.
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getLoyverseCatalog } from "@/lib/loyverse.functions";
import { applyLoyverseCatalog } from "@/lib/catalog-store";

const POLL_INTERVAL_MS = 5 * 60 * 1000; // 5 min

export type LoyverseSyncState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ok"; at: number; matchedVariants: number; addedProducts: number }
  | { status: "error"; message: string; at: number };

export function useLoyverseSync(
  opts: { poll?: boolean; enabled?: boolean } = { poll: true, enabled: true },
): LoyverseSyncState {
  const enabled = opts.enabled ?? true;
  const [state, setState] = useState<LoyverseSyncState>({ status: "idle" });
  const fetchCatalog = useServerFn(getLoyverseCatalog);
  const inFlight = useRef(false);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (inFlight.current) return;
      inFlight.current = true;
      setState({ status: "loading" });
      try {
        const result = await fetchCatalog();
        if (cancelled) return;
        if ("error" in result) {
          setState({ status: "error", message: result.error, at: Date.now() });
          return;
        }
        const stats = applyLoyverseCatalog({
          categories: result.categories,
          products: result.products,
        });
        setState({
          status: "ok",
          at: Date.now(),
          matchedVariants: stats.matchedVariants,
          addedProducts: stats.addedProducts,
        });
      } catch (err) {
        if (cancelled) return;
        setState({
          status: "error",
          message: err instanceof Error ? err.message : String(err),
          at: Date.now(),
        });
      } finally {
        inFlight.current = false;
      }
    }

    if (!enabled) return;
    run();
    const t = opts.poll ? setInterval(run, POLL_INTERVAL_MS) : undefined;
    return () => {
      cancelled = true;
      if (t) clearInterval(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return state;
}
