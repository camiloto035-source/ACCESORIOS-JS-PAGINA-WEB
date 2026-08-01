// Endpoint público para recibir webhooks de Loyverse.
// Loyverse NO firma los webhooks con HMAC por defecto (a la fecha de este
// código no existe un secreto compartido documentado). Para reducir riesgo:
//  1) Se acepta un header opcional `x-loyverse-secret` que puedes configurar
//     al crear el webhook (query param o header proxied), y se compara con
//     process.env.LOYVERSE_WEBHOOK_SECRET si está definido.
//  2) Si el secreto no está configurado, el endpoint solo invalida caché
//     interna (no realiza escrituras sensibles).
//
// Eventos esperados: items.update, inventory_levels.update, categories.update.

import { createFileRoute } from "@tanstack/react-router";

async function handlePayload(payload: unknown) {
  const { invalidateLoyverseCache } = await import("@/lib/loyverse.server");
  // Estrategia simple y segura: al recibir cualquier evento válido, limpiamos
  // toda la caché de Loyverse. En la próxima request del cliente los datos
  // se re-obtienen frescos desde la API.
  invalidateLoyverseCache();
  console.log("[loyverse webhook] cache invalidated. payload keys:", Object.keys(payload as object ?? {}));
}

export const Route = createFileRoute("/api/public/webhooks/loyverse")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const configuredSecret = process.env.LOYVERSE_WEBHOOK_SECRET;
        if (configuredSecret) {
          const provided = request.headers.get("x-loyverse-secret");
          if (provided !== configuredSecret) {
            return new Response("Unauthorized", { status: 401 });
          }
        }
        let payload: unknown = null;
        try {
          payload = await request.json();
        } catch {
          return new Response("Invalid JSON", { status: 400 });
        }
        await handlePayload(payload);
        return Response.json({ ok: true });
      },
      GET: async () => Response.json({ ok: true, ready: true }),
    },
  },
});
