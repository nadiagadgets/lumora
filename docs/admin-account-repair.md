# Lumora admin account repair — pending external database access

## Status

The requested external database is not the database connected to this Lovable workspace. The available database tools cannot inspect or apply migrations to that external project. **Nothing below has been applied.** Do not run this repair against the connected Lovable Cloud database.

The connected database's existing system uses `public.user_roles`, `public.has_role(uuid, public.app_role)`, and `public.admin_account_allowlist`. Its `grant_first_admin()` trigger function provisions only confirmed, allowlisted accounts. The requested account was not found as a verified account in the connected database; that says nothing about its existence in the external database.

## Inspect the external database first

Run these read-only queries using an authorized connection to your external database. Confirm that the schema and provisioning triggers match before registering the repair below as a **new** migration in that database's migration workflow.

```sql
SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('user_roles', 'admin_account_allowlist')
ORDER BY table_name, ordinal_position;

SELECT p.proname, pg_get_functiondef(p.oid)
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname IN ('has_role', 'grant_first_admin');

SELECT tgname, pg_get_triggerdef(oid)
FROM pg_trigger
WHERE tgrelid = 'auth.users'::regclass AND NOT tgisinternal;

SELECT id, email_confirmed_at
FROM auth.users
WHERE lower(email) = 'mdnayemsd1@gmail.com';
```

## Proposed new migration: grant_current_verified_admin

This is a draft, not an applied or registered migration. Leave all old migration files unchanged. The single block is atomic, refuses a missing/unverified or ambiguous account, preserves existing allowlist entries and roles, and can run again without duplicate grants. It creates no user and does not touch videos or profiles.

```sql
DO $repair$
DECLARE
  admin_user_id uuid;
BEGIN
  SELECT id INTO STRICT admin_user_id
  FROM auth.users
  WHERE lower(email) = 'mdnayemsd1@gmail.com'
    AND email_confirmed_at IS NOT NULL
  FOR UPDATE;

  INSERT INTO public.admin_account_allowlist (email)
  VALUES ('mdnayemsd1@gmail.com')
  ON CONFLICT (email) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (admin_user_id, 'admin'::public.app_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  IF public.has_role(admin_user_id, 'admin'::public.app_role) IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'Admin role verification failed; repair rolled back';
  END IF;
EXCEPTION
  WHEN no_data_found THEN
    RAISE EXCEPTION 'Existing verified admin account not found; no changes applied';
  WHEN too_many_rows THEN
    RAISE EXCEPTION 'Multiple verified accounts match the admin email; no changes applied';
END;
$repair$;
```

Future provisioning requires the existing `grant_first_admin()` function to check this allowlist and the account-created/email-confirmed triggers to call it. If those are missing or differ in the external database, inspect them before writing a separate additive migration; this repair intentionally does not overwrite unknown functions or triggers.

## Verify after application

```sql
SELECT
  u.email_confirmed_at IS NOT NULL AS verified,
  public.has_role(u.id, 'admin'::public.app_role) AS is_admin,
  EXISTS (
    SELECT 1 FROM public.admin_account_allowlist a
    WHERE a.email = lower(u.email)
  ) AS allowlisted
FROM auth.users u
WHERE lower(u.email) = 'mdnayemsd1@gmail.com';
```

Expect one row with all three values `true`, then sign in at `/admin` using your existing password and refresh the dashboard to confirm access.

## Login and deployment configuration

`AdminLogin` already uses `supabase.auth.signInWithPassword`. The authenticated layout validates the session, the bearer middleware attaches the user's token, and each admin server function checks `has_role` using the user's RLS-scoped client. No frontend email allowlist or shared password grants access. No website design changes are required.

For your independently hosted copy, the browser build's `VITE_SUPABASE_URL` and server runtime's `SUPABASE_URL` must point to your requested external database, with that same project's public key in `VITE_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_PUBLISHABLE_KEY`. Rebuild after changing browser variables. Do not mix a browser session from one project with server authentication against another.

`SUPABASE_SERVICE_ROLE_KEY` must remain a server runtime secret, never a `VITE_` variable, source-code literal, or browser import. The existing admin login and video/profile operations do not need it; they use the authenticated user's client.

Committing this document saves the proposed repair to project code. Git sync does not apply database migrations; the external database still needs an authorized operator to register/apply the new migration and verify the real account.