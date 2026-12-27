-- Vinnie · fase 0: invitaciones y administración (spec §9.2).
--
-- El registro es privado: el hook «Before User Created» rechaza cualquier cuenta
-- nueva sin una invitación válida para su correo (sin usar, sin revocar y sin
-- caducar; caducan a los 3 días). La invitación se marca como usada cuando el
-- correo queda confirmado, no al crear la cuenta: así nadie puede gastarla
-- registrándose con contraseña sin acceso a ese correo.

create table vinnie.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create function vinnie_private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from vinnie.admins where user_id = (select auth.uid()));
$$;
revoke execute on function vinnie_private.is_admin() from public;
grant usage on schema vinnie_private to authenticated;
grant execute on function vinnie_private.is_admin() to authenticated;

create table vinnie.invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(email) and position('@' in email) > 1),
  -- Solo el hash: el token en claro va únicamente en el enlace enviado.
  token_hash text not null unique,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '3 days',
  confirmed_at timestamptz,
  used_by uuid references auth.users (id) on delete set null,
  revoked_at timestamptz
);
create index invitations_email on vinnie.invitations (email);
create index invitations_created_by on vinnie.invitations (created_by);
create index invitations_used_by on vinnie.invitations (used_by);

alter table vinnie.admins enable row level security;
alter table vinnie.invitations enable row level security;

-- Cada usuario puede saber si él es administrador; nadie ve la lista completa.
create policy "ver si soy administrador" on vinnie.admins
  for select to authenticated using (user_id = (select auth.uid()));

create policy "administrador: ver" on vinnie.invitations
  for select to authenticated using ((select vinnie_private.is_admin()));
create policy "administrador: crear" on vinnie.invitations
  for insert to authenticated with check ((select vinnie_private.is_admin()));
create policy "administrador: revocar" on vinnie.invitations
  for update to authenticated
  using ((select vinnie_private.is_admin())) with check ((select vinnie_private.is_admin()));

grant select on vinnie.admins to authenticated;
grant select on vinnie.invitations to authenticated;
grant insert (email, token_hash) on vinnie.invitations to authenticated;
grant update (revoked_at) on vinnie.invitations to authenticated;
grant all on vinnie.admins, vinnie.invitations to service_role;

-- Hook «Before User Created»: se activa en Authentication > Hooks.
create function vinnie_private.before_user_created(event jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_email text := lower(event -> 'user' ->> 'email');
begin
  if v_email is not null and exists (
    select 1 from vinnie.invitations i
    where i.email = v_email
      and i.confirmed_at is null
      and i.revoked_at is null
      and i.expires_at > now()
  ) then
    return '{}'::jsonb;
  end if;

  return jsonb_build_object(
    'error', jsonb_build_object(
      'http_code', 403,
      'message', 'Se necesita una invitación válida para crear una cuenta.'
    )
  );
end;
$$;
revoke execute on function vinnie_private.before_user_created(jsonb) from public, anon, authenticated;
grant usage on schema vinnie_private to supabase_auth_admin;
grant execute on function vinnie_private.before_user_created(jsonb) to supabase_auth_admin;

-- Marca la invitación como usada cuando el correo queda confirmado (con Google
-- llega ya confirmado al crear la cuenta).
create function vinnie_private.mark_invitation_used()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email_confirmed_at is not null
     and (tg_op = 'INSERT' or old.email_confirmed_at is null) then
    update vinnie.invitations
    set confirmed_at = now(), used_by = new.id
    where id = (
      select i.id from vinnie.invitations i
      where i.email = lower(new.email)
        and i.confirmed_at is null
        and i.revoked_at is null
        and i.expires_at > now()
      order by i.created_at desc
      limit 1
    );
  end if;
  return null;
end;
$$;
revoke execute on function vinnie_private.mark_invitation_used() from public;

create trigger vinnie_mark_invitation_used
  after insert or update of email_confirmed_at on auth.users
  for each row execute function vinnie_private.mark_invitation_used();
