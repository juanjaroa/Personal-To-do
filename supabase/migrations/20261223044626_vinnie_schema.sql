-- Vinnie · fase 0: schemas, tablas y reglas por fila.
--
-- `vinnie` es lo que la app ve por la API (hay que añadirlo a «Exposed schemas»).
-- `vinnie_private` guarda funciones internas y no se expone.
--
-- Tareas, proyectos, eventos de finalización y marcas de borrado solo se leen
-- desde la app: se escribirán con las funciones de sincronización (fase 2), que
-- aplican la fusión por campo. Toda escritura de un usuario en esas tablas debe
-- tomar `pg_advisory_xact_lock` sobre su id, para que pedir «lo que tenga seq
-- mayor que N» no se salte cambios de transacciones aún abiertas.

create schema vinnie;
create schema vinnie_private;

revoke all on schema vinnie from public;
revoke all on schema vinnie_private from public;
grant usage on schema vinnie to authenticated, service_role;

alter default privileges in schema vinnie_private revoke execute on functions from public;

-- Orden global de cambios para la sincronización incremental.
create sequence vinnie.change_seq as bigint;

create function vinnie_private.set_seq()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.seq := nextval('vinnie.change_seq');
  return new;
end;
$$;
revoke execute on function vinnie_private.set_seq() from public;

-- ---------- Datos sincronizables ----------

create table vinnie.projects (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  description text not null default '',
  color text check (color ~ '^#[0-9a-fA-F]{6}$'),
  icon text,
  created_at timestamptz not null,
  updated_at timestamptz not null,
  deleted_at timestamptz,
  version integer not null default 1,
  field_versions jsonb not null default '{}',
  seq bigint not null
);

create table vinnie.tasks (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 500),
  notes text not null default '',
  status text not null default 'pending'
    check (status in ('pending', 'in_progress', 'completed', 'archived')),
  priority text not null default 'none'
    check (priority in ('critical', 'high', 'medium', 'low', 'none')),
  due_date date,
  -- Sin clave foránea: puede referir a un proyecto aún no subido o ya purgado.
  project_id uuid,
  location text not null default 'overview' check (location in ('inbox', 'overview')),
  created_at timestamptz not null,
  updated_at timestamptz not null,
  deleted_at timestamptz,
  version integer not null default 1,
  field_versions jsonb not null default '{}',
  seq bigint not null
);

-- Solo se añaden: no hay conflictos.
create table vinnie.completion_events (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  task_id uuid not null,
  completed_at timestamptz not null,
  seq bigint not null
);

-- Marca de lo borrado definitivamente: impide que otro dispositivo lo resucite.
create table vinnie.purged (
  entity text not null check (entity in ('task', 'project', 'completion_event')),
  id uuid not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  purged_at timestamptz not null default now(),
  seq bigint not null,
  primary key (entity, id)
);

create index tasks_user_seq on vinnie.tasks (user_id, seq);
create index projects_user_seq on vinnie.projects (user_id, seq);
create index completion_events_user_seq on vinnie.completion_events (user_id, seq);
create index purged_user_seq on vinnie.purged (user_id, seq);

create trigger set_seq before insert or update on vinnie.tasks
  for each row execute function vinnie_private.set_seq();
create trigger set_seq before insert or update on vinnie.projects
  for each row execute function vinnie_private.set_seq();
create trigger set_seq before insert or update on vinnie.completion_events
  for each row execute function vinnie_private.set_seq();
create trigger set_seq before insert or update on vinnie.purged
  for each row execute function vinnie_private.set_seq();

-- ---------- Cuenta, dispositivos y avisos ----------

create table vinnie.devices (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null default '' check (char_length(name) <= 100),
  user_agent text not null default '',
  session_id uuid,
  created_at timestamptz not null default now(),
  last_sync_at timestamptz,
  revoked_at timestamptz
);
create index devices_user on vinnie.devices (user_id);

-- Tema y densidad no están aquí: son de cada dispositivo.
create table vinnie.user_settings (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  timezone text not null default 'UTC',
  morning_summary time not null default '08:00',
  evening_summary time not null default '20:00',
  summaries_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

create table vinnie.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  device_id uuid not null references vinnie.devices (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  last_success_at timestamptz,
  failure_count integer not null default 0
);
create index push_subscriptions_user on vinnie.push_subscriptions (user_id);
create index push_subscriptions_device on vinnie.push_subscriptions (device_id);

-- Historial de avisos (spec §7.5). Se conserva 90 días.
create table vinnie.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('morning_summary', 'evening_summary')),
  for_date date not null,
  payload jsonb not null default '{}',
  created_at timestamptz not null default now(),
  delivered_at timestamptz,
  read_at timestamptz,
  unique (user_id, kind, for_date)
);
create index notifications_user_created on vinnie.notifications (user_id, created_at desc);

-- ---------- Reglas por fila ----------

alter table vinnie.tasks enable row level security;
alter table vinnie.projects enable row level security;
alter table vinnie.completion_events enable row level security;
alter table vinnie.purged enable row level security;
alter table vinnie.devices enable row level security;
alter table vinnie.user_settings enable row level security;
alter table vinnie.push_subscriptions enable row level security;
alter table vinnie.notifications enable row level security;

create policy "leer lo propio" on vinnie.tasks
  for select to authenticated using (user_id = (select auth.uid()));
create policy "leer lo propio" on vinnie.projects
  for select to authenticated using (user_id = (select auth.uid()));
create policy "leer lo propio" on vinnie.completion_events
  for select to authenticated using (user_id = (select auth.uid()));
create policy "leer lo propio" on vinnie.purged
  for select to authenticated using (user_id = (select auth.uid()));

create policy "gestionar lo propio" on vinnie.devices
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "gestionar lo propio" on vinnie.user_settings
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "gestionar lo propio" on vinnie.push_subscriptions
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "leer lo propio" on vinnie.notifications
  for select to authenticated using (user_id = (select auth.uid()));
create policy "marcar como leído lo propio" on vinnie.notifications
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ---------- Permisos ----------

grant select on vinnie.tasks, vinnie.projects, vinnie.completion_events, vinnie.purged
  to authenticated;
grant select, insert, update, delete
  on vinnie.devices, vinnie.user_settings, vinnie.push_subscriptions
  to authenticated;
grant select on vinnie.notifications to authenticated;
grant update (read_at) on vinnie.notifications to authenticated;

grant all on all tables in schema vinnie to service_role;
grant all on all sequences in schema vinnie to service_role;
