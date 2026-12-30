-- =====================================================================
-- Glucly: cuentas, familias compartidas y datos sincronizados.
-- Pegar entero en Supabase → SQL Editor → New query → Run. Se puede
-- volver a correr sin perder datos (solo crea lo que falta).
--
-- Modelo:
--   families        una familia (o un paciente adulto) que comparte datos
--   family_members  quién está en cada familia y con qué rol:
--                     owner      creó la familia; invita y saca miembros
--                     caregiver  cuidador: ve y edita (mamá, papá, abuelos)
--                     viewer     solo lectura (escuela, colonia)
--   invites         códigos de invitación de un solo uso (vencen en 7 días)
--   records         los datos de la app (pacientes, plan, insulina aplicada,
--                   lecturas, cetonas, bajas, alimentos) como JSON. Cada
--                   familia ve solo lo suyo (Row Level Security).
-- =====================================================================

create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  created_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.family_members (
  family_id uuid not null references public.families (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('owner', 'caregiver', 'viewer')),
  display_name text not null default '' check (char_length(display_name) <= 60),
  email text,
  joined_at timestamptz not null default now(),
  primary key (family_id, user_id)
);
create index if not exists family_members_user on public.family_members (user_id);

create table if not exists public.invites (
  code text primary key,
  family_id uuid not null references public.families (id) on delete cascade,
  role text not null check (role in ('caregiver', 'viewer')),
  created_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  used_by uuid references auth.users (id) on delete set null,
  used_at timestamptz
);

create table if not exists public.records (
  family_id uuid not null references public.families (id) on delete cascade,
  kind text not null check (kind in ('patient', 'item', 'reading', 'dose', 'product', 'ketone', 'hypo')),
  id text not null check (char_length(id) <= 120),
  data jsonb,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid(),
  primary key (family_id, kind, id)
);
create index if not exists records_family_updated on public.records (family_id, updated_at);

-- La hora de cada cambio la pone el servidor (sirve para sincronizar "lo nuevo desde X").
create or replace function public.touch_record() returns trigger
language plpgsql set search_path = public as $$
begin
  new.updated_at := clock_timestamp();
  new.updated_by := auth.uid();
  return new;
end $$;
drop trigger if exists records_touch on public.records;
create trigger records_touch before insert or update on public.records
  for each row execute function public.touch_record();

-- ---------- Funciones de permisos ----------

create or replace function public.member_role(fid uuid) returns text
language sql stable security definer set search_path = public as $$
  select role from public.family_members where family_id = fid and user_id = auth.uid()
$$;

create or replace function public.is_member(fid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.member_role(fid) is not null
$$;

create or replace function public.can_write(fid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.member_role(fid) in ('owner', 'caregiver'), false)
$$;

create or replace function public.is_owner(fid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.member_role(fid) = 'owner', false)
$$;

-- ---------- Row Level Security ----------

alter table public.families enable row level security;
alter table public.family_members enable row level security;
alter table public.invites enable row level security;
alter table public.records enable row level security;

drop policy if exists families_select on public.families;
create policy families_select on public.families for select to authenticated using (public.is_member(id));
drop policy if exists families_update on public.families;
create policy families_update on public.families for update to authenticated using (public.is_owner(id)) with check (public.is_owner(id));

drop policy if exists members_select on public.family_members;
create policy members_select on public.family_members for select to authenticated using (public.is_member(family_id));
-- El dueño puede sacar a alguien; cualquiera puede irse (salvo el dueño, para no dejar la familia sin dueño).
drop policy if exists members_delete on public.family_members;
create policy members_delete on public.family_members for delete to authenticated
  using ((public.is_owner(family_id) and user_id <> auth.uid()) or (user_id = auth.uid() and role <> 'owner'));

drop policy if exists invites_select on public.invites;
create policy invites_select on public.invites for select to authenticated using (public.can_write(family_id));
drop policy if exists invites_delete on public.invites;
create policy invites_delete on public.invites for delete to authenticated using (public.can_write(family_id));

drop policy if exists records_select on public.records;
create policy records_select on public.records for select to authenticated using (public.is_member(family_id));
drop policy if exists records_insert on public.records;
create policy records_insert on public.records for insert to authenticated with check (public.can_write(family_id));
drop policy if exists records_update on public.records;
create policy records_update on public.records for update to authenticated
  using (public.can_write(family_id)) with check (public.can_write(family_id));
-- No se borra físicamente: se marca deleted = true (así el borrado llega a todos los teléfonos).

-- ---------- Acciones (las únicas formas de crear familias e invitar) ----------

create or replace function public.create_family(p_name text, p_display_name text) returns uuid
language plpgsql security definer set search_path = public as $$
declare fid uuid;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  insert into public.families (name, created_by) values (left(trim(p_name), 80), auth.uid()) returning id into fid;
  insert into public.family_members (family_id, user_id, role, display_name, email)
    values (fid, auth.uid(), 'owner', left(trim(coalesce(p_display_name, '')), 60), auth.jwt() ->> 'email');
  return fid;
end $$;

create or replace function public.create_invite(p_family uuid, p_role text) returns text
language plpgsql security definer set search_path = public as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  c text;
  i int;
begin
  if not public.can_write(p_family) then raise exception 'not allowed'; end if;
  if p_role not in ('caregiver', 'viewer') then raise exception 'bad role'; end if;
  loop
    c := '';
    for i in 1..8 loop
      c := c || substr(alphabet, 1 + (get_byte(uuid_send(gen_random_uuid()), 0) % 32), 1);
    end loop;
    exit when not exists (select 1 from public.invites where code = c);
  end loop;
  insert into public.invites (code, family_id, role, created_by) values (c, p_family, p_role, auth.uid());
  return c;
end $$;

create or replace function public.accept_invite(p_code text, p_display_name text) returns uuid
language plpgsql security definer set search_path = public as $$
declare inv public.invites;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  select * into inv from public.invites
    where code = upper(regexp_replace(p_code, '[^A-Za-z0-9]', '', 'g'))
      and used_at is null and expires_at > now()
    for update;
  if not found then raise exception 'invalid or expired code'; end if;
  insert into public.family_members (family_id, user_id, role, display_name, email)
    values (inv.family_id, auth.uid(), inv.role, left(trim(coalesce(p_display_name, '')), 60), auth.jwt() ->> 'email')
    on conflict (family_id, user_id) do nothing;
  update public.invites set used_by = auth.uid(), used_at = now() where code = inv.code;
  return inv.family_id;
end $$;

create or replace function public.set_display_name(p_family uuid, p_display_name text) returns void
language sql security definer set search_path = public as $$
  update public.family_members set display_name = left(trim(p_display_name), 60)
  where family_id = p_family and user_id = auth.uid()
$$;

-- ---------- Accesos ----------

revoke all on public.families, public.family_members, public.invites, public.records from anon;
grant select, update on public.families to authenticated;
grant select, delete on public.family_members to authenticated;
grant select, delete on public.invites to authenticated;
grant select, insert, update on public.records to authenticated;

revoke execute on function public.create_family(text, text), public.create_invite(uuid, text),
  public.accept_invite(text, text), public.set_display_name(uuid, text),
  public.member_role(uuid), public.is_member(uuid), public.can_write(uuid), public.is_owner(uuid) from public, anon;
grant execute on function public.create_family(text, text), public.create_invite(uuid, text),
  public.accept_invite(text, text), public.set_display_name(uuid, text),
  public.member_role(uuid), public.is_member(uuid), public.can_write(uuid), public.is_owner(uuid) to authenticated;

-- Cambios en vivo entre teléfonos (Supabase Realtime).
do $$
begin
  if not exists (
    select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'records'
  ) then
    alter publication supabase_realtime add table public.records;
  end if;
end $$;
