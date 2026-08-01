CREATE POLICY "Ver fotos de visores" ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'visores');
CREATE POLICY "Admins suben fotos de visores" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'visores' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins actualizan fotos de visores" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'visores' AND public.has_role(auth.uid(), 'admin'))
  WITH CHECK (bucket_id = 'visores' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins borran fotos de visores" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'visores' AND public.has_role(auth.uid(), 'admin'));