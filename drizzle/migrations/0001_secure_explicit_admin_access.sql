CREATE OR REPLACE FUNCTION public.grant_first_admin()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  -- Accounts are assigned administrator access explicitly by the site owner.
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.grant_first_admin() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.grant_first_admin() TO service_role;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
REVOKE INSERT, UPDATE, DELETE ON public.user_roles FROM anon, authenticated;