# Servidor (Supabase)

Proyecto de Supabase «vinnie», en la organización In-House. El diseño completo
está en [`docs/diseno-tecnico.md`](../docs/diseno-tecnico.md).

## Qué hay

- **`vinnie`**: el schema que la app ve por la API. Tiene que estar en
  *Exposed schemas* (API settings).
  - Datos sincronizables: `tasks`, `projects`, `completion_events` y `purged`
    (marcas de borrado definitivo). La app solo los lee; se escribirán con las
    funciones de sincronización.
  - `devices`, `user_settings` y `push_subscriptions`: cada usuario gestiona lo
    suyo.
  - `notifications`: historial de avisos. El usuario solo puede cambiar
    `read_at`.
  - `admins` e `invitations`: registro privado por invitación.
- **`vinnie_private`**: funciones internas, no expuestas.
  - `before_user_created`: hook de Auth que exige una invitación válida.
  - `mark_invitation_used`: trigger en `auth.users` que marca la invitación al
    confirmarse el correo.
  - `is_admin` y `set_seq`.

Todas las tablas tienen reglas por fila (RLS); `anon` no tiene acceso a nada.

## Migraciones

Están en `migrations/`, en orden y con la versión con que se aplicaron. Se
aplican con el MCP de Supabase (`apply_migration`). Para que coincidan con el
historial del proyecto, cada archivo se renombra con la versión que devuelve
`list_migrations`. Nunca se edita una migración ya aplicada: los cambios van en
una migración nueva.

## Configuración en el panel

Estos pasos no se pueden hacer con una migración. Están hechos y comprobados
(22 de diciembre de 2026): la API expone `vinnie` y deniega el acceso sin
sesión, y un registro sin invitación recibe un 403 del hook.

- API settings > *Exposed schemas*: incluir `vinnie`.
- Authentication > Hooks > *Before User Created*: función de Postgres
  `vinnie_private.before_user_created`.
- Authentication > Providers > Email: *Confirm email* activado.
