// Bloque de reseñas en la ficha de producto. Datos en Supabase (RLS):
// solo se muestran reseñas aprobadas; las nuevas entran como 'pending'.
import { useState } from "react";
import { StarInput, StarRating } from "./star-rating";
import { submitReview, useProductReviews } from "@/hooks/use-product-reviews";

export function ProductReviews({ productCode }: { productCode: string }) {
  const { loading, reviews, summary, reload } = useProductReviews(productCode);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | undefined>();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2 || comment.trim().length < 5) {
      setError("Escribe tu nombre y un comentario de al menos 5 caracteres.");
      return;
    }
    setSending(true);
    setError(undefined);
    const res = await submitReview({
      productCode,
      authorName: name,
      authorEmail: email,
      rating,
      comment,
    });
    setSending(false);
    if (res.error) {
      setError("No pudimos enviar tu reseña. Inténtalo de nuevo.");
      return;
    }
    setDone(true);
    setName("");
    setEmail("");
    setComment("");
    setRating(5);
    reload();
  }

  return (
    <section className="mt-16 border-t border-border pt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-black">Reseñas</h2>
          {summary.count > 0 ? (
            <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
              <StarRating value={summary.average} />
              <span className="font-semibold text-foreground">{summary.average.toFixed(1)}</span>
              <span>
                ({summary.count} reseña{summary.count === 1 ? "" : "s"})
              </span>
            </div>
          ) : (
            <p className="mt-1 text-sm text-muted-foreground">
              Todavía no hay reseñas de este producto. ¡Sé el primero!
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-md border border-border bg-card px-4 py-2 text-sm font-semibold hover:border-primary/60"
        >
          {open ? "Cancelar" : "Escribir reseña"}
        </button>
      </div>

      {open && (
        <form
          onSubmit={onSubmit}
          className="mt-5 grid gap-3 rounded-lg border border-border bg-card/40 p-4"
        >
          <div>
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Tu calificación
            </span>
            <StarInput value={rating} onChange={setRating} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Nombre
              </span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
                required
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Correo (opcional, no se publica)
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
          </div>
          <label className="text-sm">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Tu opinión
            </span>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              maxLength={2000}
              required
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
          </label>
          {error && <p className="text-sm text-destructive">{error}</p>}
          {done && (
            <p className="text-sm text-primary">
              ¡Gracias! Tu reseña quedó registrada y se publicará tras ser revisada.
            </p>
          )}
          <div>
            <button
              type="submit"
              disabled={sending}
              className="rounded-md bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60"
            >
              {sending ? "Enviando..." : "Enviar reseña"}
            </button>
            <p className="mt-2 text-xs text-muted-foreground">
              Las reseñas se revisan antes de publicarse.
            </p>
          </div>
        </form>
      )}

      {!loading && reviews.length > 0 && (
        <ul className="mt-6 grid gap-4">
          {reviews.map((r) => (
            <li key={r.id} className="rounded-lg border border-border bg-card/40 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <StarRating value={r.rating} size={14} />
                <span className="text-sm font-semibold">{r.author_name}</span>
                {r.verified_purchase && (
                  <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                    Compra verificada
                  </span>
                )}
                <span className="text-xs text-muted-foreground">
                  {new Date(r.created_at).toLocaleDateString("es-CO")}
                </span>
              </div>
              {r.title && <p className="mt-1 text-sm font-semibold">{r.title}</p>}
              <p className="mt-1 text-sm leading-relaxed text-foreground/85">{r.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
