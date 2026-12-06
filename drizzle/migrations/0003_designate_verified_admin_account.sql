CREATE TABLE public.admin_account_allowlist (email text PRIMARY KEY);
GRANT ALL ON public.admin_account_allowlist TO service_role;
ALTER TABLE public.admin_account_allowlist ENABLE ROW LEVEL SECURITY;
INSERT INTO public.admin_account_allowlist (email) VALUES ('nayemahamed219@gmail.com');
CREATE OR REPLACE FUNCTION public.grant_first_admin()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF new.email_confirmed_at IS NOT NULL AND EXISTS (SELECT 1 FROM public.admin_account_allowlist WHERE email = lower(new.email)) THEN
  INSERT INTO public.user_roles (user_id, role) VALUES (new.id, 'admin') ON CONFLICT (user_id, role) DO NOTHING;
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_email_confirmed_grant_admin AFTER UPDATE OF email_confirmed_at ON auth.users FOR EACH ROW EXECUTE FUNCTION public.grant_first_admin();
INSERT INTO public.user_roles (user_id, role) SELECT id, 'admin'::public.app_role FROM auth.users WHERE email_confirmed_at IS NOT NULL AND lower(email) IN (SELECT email FROM public.admin_account_allowlist) ON CONFLICT (user_id, role) DO NOTHING;