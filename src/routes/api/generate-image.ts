// Generación de imágenes para el panel admin. Usa Lovable AI Gateway
// (openai/gpt-image-2, modo no-stream) y devuelve la imagen como base64.
// La clave LOVABLE_API_KEY está inyectada por Lovable Cloud en el runtime.
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/generate-image")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env.LOVABLE_API_KEY;
        if (!apiKey) return new Response("Missing LOVABLE_API_KEY", { status: 500 });

        let prompt = "";
        try {
          const body = (await request.json()) as { prompt?: string };
          prompt = (body.prompt ?? "").trim();
        } catch {
          /* ignore */
        }
        if (!prompt) return new Response("Missing prompt", { status: 400 });

        const upstream = await fetch("https://ai.gateway.lovable.dev/v1/images/generations", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "openai/gpt-image-2",
            prompt,
            size: "1024x1024",
            quality: "low",
            n: 1,
          }),
        });

        if (!upstream.ok) {
          const text = await upstream.text().catch(() => "");
          return new Response(text || "Image gateway error", { status: upstream.status });
        }

        const json = (await upstream.json()) as { data?: Array<{ b64_json?: string }> };
        const b64 = json.data?.[0]?.b64_json;
        if (!b64) return new Response("No image data returned", { status: 502 });
        return Response.json({ b64_json: b64 });
      },
    },
  },
});
