-- ============ VISORES ============
CREATE TABLE public.visores (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  marca TEXT NOT NULL,
  modelo TEXT NOT NULL,
  tono TEXT NOT NULL,
  observaciones TEXT,
  external_ref TEXT,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (marca, modelo, tono)
);

GRANT SELECT ON public.visores TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.visores TO authenticated;
GRANT ALL ON public.visores TO service_role;

ALTER TABLE public.visores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Cualquiera puede leer visores" ON public.visores
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins crean visores" ON public.visores
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins editan visores" ON public.visores
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins borran visores" ON public.visores
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER visores_updated_at BEFORE UPDATE ON public.visores
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ FOTOS DE VISORES ============
CREATE TABLE public.visor_fotos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  visor_id UUID NOT NULL REFERENCES public.visores(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  tipo TEXT NOT NULL DEFAULT 'otra',
  orden INTEGER NOT NULL DEFAULT 0,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT visor_fotos_tipo_check CHECK (tipo IN ('frontal','lateral','anclaje','pin','otra'))
);

CREATE INDEX visor_fotos_visor_id_idx ON public.visor_fotos(visor_id);

GRANT SELECT ON public.visor_fotos TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.visor_fotos TO authenticated;
GRANT ALL ON public.visor_fotos TO service_role;

ALTER TABLE public.visor_fotos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Cualquiera puede leer fotos" ON public.visor_fotos
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins crean fotos" ON public.visor_fotos
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins editan fotos" ON public.visor_fotos
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins borran fotos" ON public.visor_fotos
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER visor_fotos_updated_at BEFORE UPDATE ON public.visor_fotos
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ COMPATIBILIDADES ============
CREATE TABLE public.compatibilidades (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  casco_marca TEXT NOT NULL,
  casco_modelo TEXT NOT NULL,
  visor_id UUID REFERENCES public.visores(id) ON DELETE SET NULL,
  visor_marca TEXT NOT NULL,
  visor_modelo TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'Pendiente de confirmar',
  observaciones TEXT,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT compatibilidades_estado_check CHECK (
    estado IN ('Confirmado por prueba','Confirmado por fabricante','Pendiente de confirmar','No compatible')
  )
);

CREATE INDEX compatibilidades_casco_idx ON public.compatibilidades(casco_marca, casco_modelo);
CREATE INDEX compatibilidades_visor_idx ON public.compatibilidades(visor_marca, visor_modelo);

GRANT SELECT ON public.compatibilidades TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.compatibilidades TO authenticated;
GRANT ALL ON public.compatibilidades TO service_role;

ALTER TABLE public.compatibilidades ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Cualquiera puede leer compatibilidades" ON public.compatibilidades
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Reporte publico queda pendiente" ON public.compatibilidades
  FOR INSERT TO anon, authenticated
  WITH CHECK (estado = 'Pendiente de confirmar' AND created_by IS NULL);
CREATE POLICY "Admins crean compatibilidades" ON public.compatibilidades
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins editan compatibilidades" ON public.compatibilidades
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins borran compatibilidades" ON public.compatibilidades
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER compatibilidades_updated_at BEFORE UPDATE ON public.compatibilidades
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();