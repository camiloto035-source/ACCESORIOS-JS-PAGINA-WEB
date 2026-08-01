import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { StarRating } from "@/components/star-rating";

export const Route = createFileRoute("/admin/resenas")({
  ssr: false,
  head: () => ({ meta: [{ title: "Reseñas — Admin" }, { name: "robots", content: "noindex" }] }),
  component: AdminReviews,
});

interface Row {
  id: string;
  product_code: string;
  author_name: string;
  rating: number;
  title: string | null;
  comment: string;
  status: string;
  created_at: string;
}

function AdminReviews() {
  const [rows, setRows] = useState<Row[]>([]);
  const [filter, setFilter] = useState<"pending" | "approved" | "rejected">("pending");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("product_reviews")
      .select("id, product_code, author_name, rating, title, comment, status, created_at")
      .eq("status", filter)
      .order("created_at", { ascending: false })
      .limit(100);
    setRows((data ?? []) as Row[]);
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function setStatus(id: string, status: "approved" | "rejected" | "pending") {
    await supabase.from("product_reviews").update({ status }).eq("id", id);
    void load();
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-black">Moderación de reseñas</h1>
      <div className="mt-4 flex gap-2">
        {(["pending", "approved", "rejected"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-md border px-3 py-1.5 text-xs font-semibold ${
              filter === s ? "border-primary bg-primary/10 text-primary" : "border-border bg-card"
            }`}
          >
            {s === "pending" ? "Pendientes" : s === "approved" ? "Aprobadas" : "Rechazadas"}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-muted-foreground">Cargando...</p>
      ) : rows.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">No hay reseñas en este estado.</p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-lg border border-border bg-card/40 p-4">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <StarRating value={r.rating} size={14} />
                <span className="font-semibold">{r.author_name}</span>
                <span className="text-xs text-muted-foreground">{r.product_code}</span>
                <span className="text-xs text-muted-foreground">
                  {new Date(r.created_at).toLocaleDateString("es-CO")}
                </span>
              </div>
              <p className="mt-2 text-sm text-foreground/85">{r.comment}</p>
              <div className="mt-3 flex gap-2">
                {r.status !== "approved" && (
                  <button
                    onClick={() => setStatus(r.id, "approved")}
                    className="rounded-md bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground"
                  >
                    Aprobar
                  </button>
                )}
                {r.status !== "rejected" && (
                  <button
                    onClick={() => setStatus(r.id, "rejected")}
                    className="rounded-md border border-border px-3 py-1.5 text-xs font-semibold"
                  >
                    Rechazar
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
