-- Remove table-wide SELECT so anon/authenticated cannot read sensitive columns
REVOKE SELECT ON public.product_reviews FROM anon;
REVOKE SELECT ON public.product_reviews FROM authenticated;

-- Column-level SELECT: excludes author_email and order_reference
GRANT SELECT (id, product_code, sku, rating, author_name, title, comment, status, verified_purchase, user_id, created_at, updated_at)
  ON public.product_reviews TO anon;
GRANT SELECT (id, product_code, sku, rating, author_name, title, comment, status, verified_purchase, user_id, created_at, updated_at)
  ON public.product_reviews TO authenticated;

-- Keep write paths intact
GRANT INSERT, UPDATE, DELETE ON public.product_reviews TO authenticated;
GRANT INSERT ON public.product_reviews TO anon;
GRANT ALL ON public.product_reviews TO service_role;