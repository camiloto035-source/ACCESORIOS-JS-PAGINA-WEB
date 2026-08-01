
-- Restrict has_role to only allow checking the caller's own uid (prevents enumeration)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
      AND _user_id = auth.uid()
  );
$function$;

-- Explicit deny policies for INSERT/UPDATE/DELETE on user_roles (no client-side role modification)
CREATE POLICY "Deny all client inserts on user_roles"
  ON public.user_roles FOR INSERT TO authenticated, anon
  WITH CHECK (false);

CREATE POLICY "Deny all client updates on user_roles"
  ON public.user_roles FOR UPDATE TO authenticated, anon
  USING (false) WITH CHECK (false);

CREATE POLICY "Deny all client deletes on user_roles"
  ON public.user_roles FOR DELETE TO authenticated, anon
  USING (false);
