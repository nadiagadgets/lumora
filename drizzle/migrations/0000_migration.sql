-- Roles
create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "Users can read own roles"
on public.user_roles for select to authenticated
using (auth.uid() = user_id);

-- First account ever created becomes admin
create or replace function public.grant_first_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(424242);
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created_grant_admin
after insert on auth.users
for each row execute function public.grant_first_admin();

-- Is there an admin yet? (lets the admin page show sign-up only before setup)
create or replace function public.admin_exists()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where role = 'admin')
$$;
grant execute on function public.admin_exists() to anon, authenticated;

-- Videos
create table public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  video_url text not null,
  source_type text not null default 'direct',
  embed_id text,
  thumbnail_url text,
  created_at timestamptz not null default now()
);
grant select on public.videos to anon;
grant select, insert, update, delete on public.videos to authenticated;
grant all on public.videos to service_role;
alter table public.videos enable row level security;

create policy "Anyone can view videos"
on public.videos for select to anon, authenticated
using (true);

create policy "Admins can add videos"
on public.videos for insert to authenticated
with check (public.has_role(auth.uid(), 'admin'));

create policy "Admins can update videos"
on public.videos for update to authenticated
using (public.has_role(auth.uid(), 'admin'));

create policy "Admins can delete videos"
on public.videos for delete to authenticated
using (public.has_role(auth.uid(), 'admin'));

-- Thumbnail storage policies (bucket created separately)
create policy "Admins upload thumbnails"
on storage.objects for insert to authenticated
with check (bucket_id = 'thumbnails' and public.has_role(auth.uid(), 'admin'));

create policy "Admins delete thumbnails"
on storage.objects for delete to authenticated
using (bucket_id = 'thumbnails' and public.has_role(auth.uid(), 'admin'));