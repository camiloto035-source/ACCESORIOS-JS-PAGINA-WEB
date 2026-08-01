CREATE OR REPLACE FUNCTION public.get_review_summaries(_product_codes TEXT[] DEFAULT NULL)
RETURNS TABLE (product_code TEXT, review_count BIGINT, average_rating NUMERIC)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT r.product_code,
         count(*)::BIGINT AS review_count,
         round(avg(r.rating)::NUMERIC, 2) AS average_rating
  FROM public.product_reviews r
  WHERE r.status = 'approved'
    AND (_product_codes IS NULL OR r.product_code = ANY(_product_codes))
  GROUP BY r.product_code;
$$;