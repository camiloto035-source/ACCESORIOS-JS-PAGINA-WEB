-- 1. Tabla de reseñas
CREATE TABLE public.product_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_code TEXT NOT NULL,
  sku TEXT,
  rating SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  author_name TEXT NOT NULL CHECK (char_length(trim(author_name)) BETWEEN 2 AND 80),
  author_email TEXT,
  title TEXT CHECK (title IS NULL OR char_length(title) <= 120),
  comment TEXT NOT NULL CHECK (char_length(trim(comment)) BETWEEN 5 AND 2000),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  verified_purchase BOOLEAN NOT NULL DEFAULT false,
  order_reference TEXT,
  user_id UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_product_reviews_code_status ON public.product_reviews (product_code, status);
CREATE INDEX idx_product_reviews_user ON public.product_reviews (user_id);

-- 2. GRANTS
GRANT SELECT, INSERT ON public.product_reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_reviews TO authenticated;
GRANT ALL ON public.product_reviews TO service_role;

-- 3. RLS
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

-- 4. Políticas
CREATE POLICY "Anyone can read approved reviews"
  ON public.product_reviews FOR SELECT
  TO anon, authenticated
  USING (status = 'approved');

CREATE POLICY "Users can read their own reviews"
  ON public.product_reviews FOR SELECT
  TO authenticated
  USING (user_id IS NOT NULL AND user_id = auth.uid());

CREATE POLICY "Admins can read all reviews"
  ON public.product_reviews FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can submit a pending review"
  ON public.product_reviews FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'pending'
    AND verified_purchase = false
    AND (user_id IS NULL OR user_id = auth.uid())
  );

CREATE POLICY "Admins can update reviews"
  ON public.product_reviews FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete reviews"
  ON public.product_reviews FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 5. updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_product_reviews_updated_at
  BEFORE UPDATE ON public.product_reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 6. Resumen agregado público (promedio + conteo) sin exponer filas completas
CREATE OR REPLACE FUNCTION public.get_review_summaries(_product_codes TEXT[] DEFAULT NULL)
RETURNS TABLE (product_code TEXT, review_count BIGINT, average_rating NUMERIC)
LANGUAGE sql
STABLE
SECURITY DEFINER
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

GRANT EXECUTE ON FUNCTION public.get_review_summaries(TEXT[]) TO anon, authenticated, service_role;