create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read their own roles" on public.user_roles for select to authenticated using ((select auth.uid()) = user_id);

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.admin_allowlist (
  email text primary key,
  created_at timestamptz not null default now()
);
grant all on public.admin_allowlist to service_role;
alter table public.admin_allowlist enable row level security;
insert into public.admin_allowlist (email) values ('it@nahrawess.tn');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  job_title text not null default '',
  phone text not null default '',
  avatar_url text not null default '',
  avatar_path text,
  updated_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Own profile and admins can read" on public.profiles for select to authenticated using ((select auth.uid()) = id or (select public.has_role((select auth.uid()), 'admin')));
create policy "Users update their own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), coalesce(new.raw_user_meta_data->>'picture', ''))
  on conflict (id) do nothing;
  if exists (select 1 from public.admin_allowlist where email = lower(new.email)) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end;
$$;
revoke execute on function public.handle_new_auth_user() from public, anon;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_auth_user();
insert into public.profiles (id, display_name, avatar_url)
select id, coalesce(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name', ''), coalesce(raw_user_meta_data->>'picture', '') from auth.users
on conflict (id) do nothing;
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where lower(email) = 'it@nahrawess.tn' on conflict do nothing;

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end;
$$;

create table public.room_types (
  id text primary key,
  name_en text not null, name_fr text not null, name_ar text not null,
  description_en text not null, description_fr text not null, description_ar text not null,
  rate_note_en text not null, rate_note_fr text not null, rate_note_ar text not null,
  default_adults integer not null default 2 check (default_adults between 1 and 3),
  source text not null default 'fact-sheet' check (source in ('booking', 'fact-sheet')),
  sort_order integer not null default 0,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
grant select on public.room_types to anon;
grant select, insert, update, delete on public.room_types to authenticated;
grant all on public.room_types to service_role;
alter table public.room_types enable row level security;
create policy "Public active rooms" on public.room_types for select to anon using (active);
create policy "Active rooms and admin read" on public.room_types for select to authenticated using (active or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert rooms" on public.room_types for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update rooms" on public.room_types for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete rooms" on public.room_types for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create trigger room_types_updated before update on public.room_types for each row execute function public.touch_updated_at();

create table public.room_photos (
  id uuid primary key default gen_random_uuid(),
  room_id text not null references public.room_types(id) on delete cascade,
  url text not null,
  storage_path text,
  alt_en text not null, alt_fr text not null, alt_ar text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index room_photos_room_order_idx on public.room_photos (room_id, sort_order);
grant select on public.room_photos to anon;
grant select, insert, update, delete on public.room_photos to authenticated;
grant all on public.room_photos to service_role;
alter table public.room_photos enable row level security;
create policy "Public photos for active rooms" on public.room_photos for select to anon using (room_id in (select id from public.room_types where active));
create policy "Active room photos and admin read" on public.room_photos for select to authenticated using (room_id in (select id from public.room_types where active) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert room photos" on public.room_photos for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update room photos" on public.room_photos for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete room photos" on public.room_photos for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.seasonal_rates (
  id uuid primary key default gen_random_uuid(),
  starts_on date not null unique,
  ends_on date not null,
  dp numeric(10,3) check (dp is null or dp >= 0),
  ais numeric(10,3) not null check (ais >= 0),
  single_supplement numeric(10,3) not null check (single_supplement >= 0),
  sea_supplement numeric(10,3) not null check (sea_supplement >= 0),
  family_supplement numeric(10,3) not null check (family_supplement >= 0),
  junior_supplement numeric(10,3) not null check (junior_supplement >= 0),
  minimum_nights integer not null default 1 check (minimum_nights between 1 and 30),
  active boolean not null default true,
  updated_at timestamptz not null default now(),
  check (ends_on >= starts_on)
);
create index seasonal_rates_dates_idx on public.seasonal_rates (starts_on, ends_on);
grant select on public.seasonal_rates to anon;
grant select, insert, update, delete on public.seasonal_rates to authenticated;
grant all on public.seasonal_rates to service_role;
alter table public.seasonal_rates enable row level security;
create policy "Public active rates" on public.seasonal_rates for select to anon using (active);
create policy "Active rates and admin read" on public.seasonal_rates for select to authenticated using (active or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert rates" on public.seasonal_rates for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update rates" on public.seasonal_rates for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete rates" on public.seasonal_rates for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create trigger seasonal_rates_updated before update on public.seasonal_rates for each row execute function public.touch_updated_at();

create or replace function public.validate_seasonal_rate()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.active and exists (select 1 from public.seasonal_rates s where s.active and s.id <> new.id and daterange(s.starts_on, s.ends_on, '[]') && daterange(new.starts_on, new.ends_on, '[]')) then
    raise exception 'Active seasonal rate dates cannot overlap';
  end if;
  return new;
end;
$$;
create trigger seasonal_rates_no_overlap before insert or update on public.seasonal_rates for each row execute function public.validate_seasonal_rate();

create table public.site_images (
  id uuid primary key default gen_random_uuid(),
  slot text not null,
  url text not null,
  storage_path text,
  alt_en text not null, alt_fr text not null, alt_ar text not null,
  sort_order integer not null default 0,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
create index site_images_slot_order_idx on public.site_images (slot, sort_order);
grant select on public.site_images to anon;
grant select, insert, update, delete on public.site_images to authenticated;
grant all on public.site_images to service_role;
alter table public.site_images enable row level security;
create policy "Public active site images" on public.site_images for select to anon using (active);
create policy "Active site images and admin read" on public.site_images for select to authenticated using (active or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert site images" on public.site_images for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update site images" on public.site_images for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete site images" on public.site_images for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create trigger site_images_updated before update on public.site_images for each row execute function public.touch_updated_at();

create table public.exchange_rates (
  currency text primary key check (currency ~ '^[A-Z]{3}$'),
  tnd_per_unit numeric(12,6) not null check (tnd_per_unit > 0),
  updated_at timestamptz not null default now()
);
grant select on public.exchange_rates to anon, authenticated;
grant insert, update, delete on public.exchange_rates to authenticated;
grant all on public.exchange_rates to service_role;
alter table public.exchange_rates enable row level security;
create policy "Anyone reads display exchange rates" on public.exchange_rates for select to anon, authenticated using (true);
create policy "Admins insert exchange rates" on public.exchange_rates for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update exchange rates" on public.exchange_rates for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete exchange rates" on public.exchange_rates for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create trigger exchange_rates_updated before update on public.exchange_rates for each row execute function public.touch_updated_at();

create table public.admin_activity (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  summary jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index admin_activity_actor_idx on public.admin_activity (actor_id, created_at desc);
grant select, insert on public.admin_activity to authenticated;
grant all on public.admin_activity to service_role;
alter table public.admin_activity enable row level security;
create policy "Admins read activity" on public.admin_activity for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins record activity" on public.admin_activity for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')) and actor_id = (select auth.uid()));

alter table public.booking_requests add column admin_notes text not null default '';
alter table public.contact_submissions add column admin_notes text not null default '';
grant select, update on public.booking_requests to authenticated;
grant select, update on public.contact_submissions to authenticated;
create policy "Admins read booking requests" on public.booking_requests for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update booking requests" on public.booking_requests for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins read contact submissions" on public.contact_submissions for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update contact submissions" on public.contact_submissions for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));

create policy "Public website image downloads" on storage.objects for select to anon using (bucket_id = 'website-images');
create policy "Signed-in website image downloads" on storage.objects for select to authenticated using (bucket_id = 'website-images');
create policy "Admins upload website images" on storage.objects for insert to authenticated with check (bucket_id = 'website-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update website images" on storage.objects for update to authenticated using (bucket_id = 'website-images' and (select public.has_role((select auth.uid()), 'admin'))) with check (bucket_id = 'website-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete website images" on storage.objects for delete to authenticated using (bucket_id = 'website-images' and (select public.has_role((select auth.uid()), 'admin')));
