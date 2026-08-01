// Reseñas de producto (Supabase). Independientes de Loyverse.
// Lectura pública de reseñas aprobadas y envío de nuevas (siempre 'pending')
// van directo por el cliente Supabase: la seguridad la aplica RLS.
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface PublicReview {
  id: string;
  author_name: string;
  rating: number;
  title: string | null;
  comment: string;
  verified_purchase: boolean;
  created_at: string;
}

export interface ReviewSummary {
  average: number;
  count: number;
}

export interface NewReviewInput {
  productCode: string;
  sku?: string | null;
  authorName: string;
  authorEmail?: string | null;
  rating: number;
  title?: string | null;
  comment: string;
}

/** Envía una reseña. Siempre entra como `pending` (moderación manual). */
export async function submitReview(input: NewReviewInput): Promise<{ error?: string }> {
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user?.id ?? null;

  const { error } = await supabase.from("product_reviews").insert({
    product_code: input.productCode,
    sku: input.sku?.trim() || null,
    rating: input.rating,
    author_name: input.authorName.trim(),
    author_email: input.authorEmail?.trim() || null,
    title: input.title?.trim() || null,
    comment: input.comment.trim(),
    status: "pending",
    verified_purchase: false, // se activará con compradores verificados (Wompi)
    user_id: userId,
  });

  if (error) return { error: error.message };
  return {};
}

export interface ProductReviewsState {
  loading: boolean;
  reviews: PublicReview[];
  summary: ReviewSummary;
  error?: string;
  reload: () => void;
}

export function useProductReviews(productCode: string): ProductReviewsState {
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [error, setError] = useState<string | undefined>();
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void (async () => {
      const { data, error: err } = await supabase
        .from("product_reviews")
        .select("id, author_name, rating, title, comment, verified_purchase, created_at")
        .eq("product_code", productCode)
        .eq("status", "approved")
        .order("created_at", { ascending: false })
        .limit(50);
      if (cancelled) return;
      if (err) {
        setError(err.message);
        setReviews([]);
      } else {
        setError(undefined);
        setReviews((data ?? []) as PublicReview[]);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [productCode, tick]);

  const count = reviews.length;
  const average = count
    ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10
    : 0;

  return { loading, reviews, summary: { average, count }, error, reload };
}

/**
 * Resúmenes (promedio + conteo) de muchos productos a la vez.
 * Usado por la sección "Mejor valorados" cuando se active.
 */
export function useReviewSummaries(productCodes?: string[]): Map<string, ReviewSummary> {
  const [map, setMap] = useState<Map<string, ReviewSummary>>(new Map());
  const key = productCodes ? productCodes.join(",") : "";

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const { data, error } = await supabase.rpc("get_review_summaries", {
        _product_codes: productCodes && productCodes.length ? productCodes : undefined,
      });
      if (cancelled || error || !data) return;
      const next = new Map<string, ReviewSummary>();
      for (const row of data) {
        next.set(row.product_code, {
          average: Number(row.average_rating ?? 0),
          count: Number(row.review_count ?? 0),
        });
      }
      setMap(next);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return map;
}
