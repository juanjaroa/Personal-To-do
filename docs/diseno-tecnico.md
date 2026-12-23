# Diseño técnico del servidor

Propuesta para revisar **antes de programar**. Cubre lo que le falta a la V1 de la
especificación y que necesita un servidor: cuentas, sincronización entre
dispositivos, notificaciones, sesiones y dispositivos. Nada de esto está
implementado todavía.

Estado: **plataforma decidida** (22 de diciembre de 2026): Supabase, en un
proyecto «vinnie» con schema `vinnie` (§8). Lo que sigue abierto está al final
(§11).

Restricción de partida: **solo planes gratuitos**, de cualquier proveedor. Nada
que requiera tarjeta o pago.

## 1. Requisitos

Lo que la especificación exige del servidor, con los ajustes ya decididos en
[`direccion.md`](direccion.md):

| Área | Requisito | Spec |
|---|---|---|
| Acceso | Autenticación obligatoria; registro privado por invitación (caducidad, un uso, revocable) | §2.4, §9.2 |
| Métodos | Google, enlace mágico por correo, correo y contraseña (con hash); varios métodos en una misma cuenta | §9.1 |
| Sesión | Persistente hasta cerrar sesión; cerrar todas; revocar otros dispositivos | §9.3 |
| Bloqueo | Bloqueo local por inactividad (60 min, configurable, desactivable), sin cerrar la sesión ni PIN | §9.4 |
| Cuenta | Recuperar acceso, gestionar métodos, exportar datos, eliminar cuenta y datos | §9.5 |
| Offline | Todas las operaciones centrales sin conexión; solo el primer acceso la requiere | §8.1 |
| Sincronización | Automática, con reintentos, comprobando el servidor real y sin depender solo de eventos del navegador | §8.3 |
| Indicadores | Sin conexión, sincronizando, sincronizado, cambios pendientes | §8.2 |
| Conflictos | Por campo: campos distintos se combinan; el mismo campo se detecta y lo decide el usuario. Nunca pérdida silenciosa ni «gana el último» como regla general | §8.5 |
| Papelera | Un dispositivo offline no puede resucitar lo eliminado en otro | §8.6 |
| Dispositivos | Ver dispositivos y su última sincronización, cerrar su sesión, desvincularlos | §8.4 |
| Avisos | Push del sistema: un día antes del vencimiento, al empezar el día, una vez al vencer; resúmenes a las 8:00 y 20:00 (configurables, hora local) | §7.1–7.4 |
| Centro de avisos | Historial en el servidor, marcar como leído, enlace a la tarea; distinto de la entrega push | §7.5 |

Decisiones ya tomadas que afectan al servidor:

- **Tema y densidad son de cada dispositivo**: no se sincronizan.
- **Papelera de 30 días**: pasado ese plazo se borra definitivamente.
- **Importar combina sin borrar**: se guarda lo más reciente.
- **No hay Inbox** (`direccion.md` deja sin efecto §4.3), así que el aviso de
  Inbox de §7.3 no aplica.

## 2. Punto de partida

El código ya está preparado para sincronizar:

- **`BaseEntity`** (`src/domain/entity.ts`) tiene `id`, `createdAt`, `updatedAt`,
  `deletedAt` (borrado lógico) y `version`. Las fechas van en ISO 8601 UTC.
- **Los ids son UUID generados en el dispositivo**: se crean registros sin
  conexión y sin colisiones.
- **`completionEvents`** solo se añaden, nunca se modifican, así que se
  sincronizan sin conflictos.
- **El formato de copia** (`src/domain/backup.ts`) y su fusión
  (`src/data/backup.ts`) sirven de base para subir los datos locales la primera
  vez.
- **La base local** es Dexie v1 (`src/data/db.ts`). Sincronizar exigirá una
  versión 2 con migración.

Lo que falta: `version` cuenta los cambios de la entidad entera, pero el
conflicto debe detectarse **por campo**. Hace falta una versión por campo (§5).

## 3. Arquitectura

La app sigue siendo **local-first**: la interfaz lee y escribe siempre en
IndexedDB, como ahora. El servidor añade cuatro cosas: la cuenta, una copia
central de los datos, el intercambio de cambios entre dispositivos y el envío de
avisos.

```
┌──────────── Dispositivo ────────────┐        ┌──────────── Servidor ────────────┐
│ Vue ── repositorios ── IndexedDB    │        │ Auth (cuentas, sesiones)         │
│              │                      │ HTTPS  │ Postgres (datos + historial)     │
│        cola de cambios ── sync ─────┼───────▶│ Funciones de sincronización      │
│ Service worker (push, offline)  ◀───┼────────│ Tarea programada → Web Push      │
└─────────────────────────────────────┘        └──────────────────────────────────┘
```

Principios:

- **La interfaz no espera al servidor.** Un cambio se guarda en local y en la
  cola, y se envía cuando hay conexión.
- **El servidor es la referencia para fusionar**, no para mostrar.
- **Cada cuenta ve solo sus datos.** Se aplica en la base de datos con reglas
  por fila, no solo en el código.
- **No se sincroniza lo que es del dispositivo**: tema, densidad y tiempo de
  bloqueo.

## 4. Modelo de datos

### En el servidor

| Tabla | Contenido |
|---|---|
| `tasks`, `projects` | Los mismos campos que en local, más `user_id`, `field_versions` (versión de cada campo) y `seq` (orden de cambio en el servidor) |
| `completion_events` | Solo se añaden; `user_id`, `seq` |
| `purged` | Marca de lo borrado definitivamente: entidad, id, fecha, `seq`. Impide que otro dispositivo lo resucite |
| `devices` | Dispositivo, nombre, sesión asociada, última sincronización, `revoked_at` |
| `invitations` | Correo, hash del token, caducidad, `used_at`, `revoked_at`, quién la creó |
| `user_settings` | Horas de los resúmenes, zona horaria, tipos de aviso activados |
| `push_subscriptions` | Suscripción Web Push de cada dispositivo |
| `notifications` | Historial de avisos: tipo, tareas incluidas, fecha prevista, `created_at`, `read_at`, `delivered_at`. Se conserva **90 días** |

- **Dónde está**: schema `vinnie`, más `vinnie_private` para las funciones
  internas (hook, triggers), que no se expone. Migraciones en
  [`supabase/migrations/`](../supabase/migrations/); resumen en
  [`supabase/README.md`](../supabase/README.md).
- **`seq`** es un contador del servidor que aumenta con cada cambio. Permite
  pedir «todo lo que cambió desde la última vez» sin depender de los relojes de
  los dispositivos. Toda escritura de un usuario en las tablas sincronizables
  toma un candado por usuario (`pg_advisory_xact_lock`), para que esa consulta
  no se salte cambios de transacciones aún abiertas.
- **Administración**: el usuario administrador se marca en la propia cuenta.
  Solo él puede crear y revocar invitaciones.

### En el dispositivo (Dexie v2)

- **`outbox`**: cambios pendientes por campo (entidad, id, campo, valor nuevo,
  versión de partida). Su tamaño es el número de «cambios pendientes» de §8.2.
- **`syncMeta`**: cuenta propietaria de los datos, último `seq` recibido, id del
  dispositivo.
- **`conflicts`**: conflictos pendientes de decidir.
- En tareas y proyectos se añade **`fieldVersions`**.

Los repositorios (`src/data/*`) registran en `outbox` cada cambio en la misma
transacción en que lo guardan. Así un cambio no queda guardado sin ponerse en
cola, ni al revés.

## 5. Protocolo de sincronización

**Envío (push).** El dispositivo manda los cambios de `outbox` por lotes. Cada
cambio lleva la versión del campo de la que partió. El servidor los aplica en
una transacción. Por cada campo:

| Situación en el servidor | Resultado |
|---|---|
| La versión coincide con la de partida | Se aplica, sube la versión y el `seq` |
| Otra versión, pero con el mismo valor | Se da por aplicado; no es conflicto |
| Otra versión y otro valor | **Conflicto**: no se aplica y se devuelve con los dos valores |
| La entidad está en `purged` | Se descarta y se informa: lo borrado no vuelve |

**Recepción (pull).** El dispositivo pide los cambios con `seq` mayor que el
último que recibió, incluidas las marcas de `purged`, y los aplica en local. Si
un campo recibido tiene un cambio local pendiente, se trata como conflicto.

**Conflictos.** Campos distintos de la misma tarea nunca chocan, porque cada
uno lleva su versión. Si chocan en el mismo campo, se guarda en `conflicts` y
la app pide al usuario que elija el valor. Hasta entonces se muestra el del
servidor, marcado como pendiente. Reglas especiales:

- **Eliminar y editar a la vez**: se aplican los dos. La tarea queda en la
  papelera con la edición incluida, y no se pierde nada.
- **Notas**: con el mismo criterio, el usuario elige una de las dos versiones.
  Fusionar textos queda fuera de la V1.
- **`completionEvents`**: se unen por id; no hay conflicto posible.

**Cuándo se sincroniza**:
- al abrir la app y al volver a ella (`visibilitychange`);
- al recuperar la conexión;
- poco después de cada cambio local, agrupando los cambios seguidos;
- cada pocos minutos mientras la app está abierta.

Si falla, se reintenta con esperas crecientes (de 5 s hasta 5 min). «Hay
conexión» significa que el servidor respondió, no solo que `navigator.onLine` sea
verdadero (§8.3).

**Papelera.** Mover a la papelera y restaurar son cambios normales del campo
`deletedAt`. El **borrado definitivo** (vaciar, eliminar o el plazo de 30 días)
lo hace el servidor: borra el registro y deja una marca en `purged` que todos
los dispositivos reciben. El plazo de 30 días lo controla una tarea programada
del servidor. El borrado local que hay ahora en `App.vue` queda solo para el uso
sin cuenta.

**Indicadores (§8.2)**: los calcula el estado de la sincronización (sin
conexión, enviando, al día, N pendientes, error) y los muestra la interfaz.

## 6. Autenticación y seguridad

- **Métodos**:
  - Google y enlace mágico, gestionados por el proveedor de autenticación;
  - correo y contraseña, guardada con un hash robusto (bcrypt o Argon2) y nunca
    en texto plano.
- **Una persona, una cuenta**:
  - los métodos con el mismo correo verificado se unen solos;
  - desde Ajustes > Seguridad se puede añadir o quitar métodos, dejando siempre
    al menos uno.
- **Invitaciones**:
  - El administrador crea una invitación. Se guarda solo el hash del token, con
    caducidad de **3 días**.
  - Se envía el enlace por correo.
  - Al registrarse, el servidor comprueba que haya una invitación válida para
    ese correo y la marca como usada. Sin invitación válida no se crea la cuenta,
    sea cual sea el método.
  - Una invitación se puede revocar mientras no se haya usado.
- **Sesión**:
  - Persistente, con renovación automática de credenciales.
  - Cada dispositivo registra su sesión en `devices`.
  - Cerrar la sesión de un dispositivo revoca esa sesión. Cerrar todas revoca
    todas.
- **Desvincular un dispositivo**:
  - Revoca su sesión.
  - La próxima vez que contacte con el servidor, el dispositivo borra sus datos
    locales.
  - Si quedaban cambios sin enviar se pierden. La app lo advierte al desvincular.
- **Bloqueo por inactividad (§9.4): aplazado** por decisión del usuario. Queda
  fuera de estas fases. Si se retoma, será solo local y no tocará la sesión.
- **Cuenta**:
  - Exportar sigue siendo la copia JSON actual.
  - Eliminar la cuenta borra en el servidor todos sus datos y sesiones, y en el
    dispositivo sus datos locales.
- **Medidas generales**:
  - Las reglas por fila impiden leer datos de otra cuenta.
  - Las claves de servicio solo viven en el servidor. La app solo lleva la URL y
    la clave pública, que son públicas por diseño.
  - Límite de intentos en el inicio de sesión.
  - Una CSP estricta reduce el riesgo de robo de sesión por XSS.

## 7. Notificaciones

- **Web Push** con claves VAPID. Al aceptar el permiso, el service worker se
  suscribe y la suscripción se guarda en `push_subscriptions`. La clave privada
  VAPID solo está en el servidor.
- **Los avisos de vencimiento van dentro de los resúmenes** (decisión del
  usuario), no como avisos sueltos:
  - **Resumen de la mañana** (8:00 por defecto): lo que vence hoy y lo que ha
    vencido desde el último resumen. Cada tarea vencida aparece una sola vez.
  - **Resumen de cierre** (20:00 por defecto): lo que vence mañana y lo hecho
    hoy.
  - Si no hay nada que contar, no se envía.
  - Las dos horas se configuran por separado y se interpretan en la zona horaria
    del usuario.
- **Una tarea programada** cada 15 minutos genera los resúmenes que tocan para
  cada cuenta. Cada resumen se registra primero en `notifications`, que es el
  historial de §7.5, y después se envía. Un registro único por cuenta, tipo y
  día evita duplicados si la tarea se ejecuta dos veces.
- **Retención**: el historial se conserva **90 días**; la misma tarea programada
  borra lo anterior.
- **Centro de avisos**: una vista de la app con el historial desde el servidor y
  la opción de marcarlos como leídos. Al tocar un aviso se abre la tarea.
- **Zona horaria**: la app la envía en `user_settings` al detectar un cambio, y
  los siguientes avisos usan la nueva (§14).
- **Límites de la plataforma**:
  - En Android, los avisos llegan aunque la app esté cerrada.
  - En Windows, solo llegan con el navegador en marcha.
  - Si se rechaza el permiso, el centro de avisos sigue funcionando.

## 8. Plataforma

Límites de los planes gratuitos, consultados el 22 de diciembre de 2026 en la
documentación oficial (enlaces al final):

| | **A. Cloudflare** (Workers + D1 + Cron) | **B. Supabase Free** |
|---|---|---|
| Peticiones | 100.000/día por cuenta, compartidas con Pages Functions y los otros proyectos | 500.000 invocaciones/mes de funciones; la API de datos no se cuenta aparte |
| CPU por petición | **10 ms** | 2 s por función |
| Base de datos | D1 (SQLite): 5 GB, 500 MB por base, 5 M filas leídas y 100.000 escritas al día | Postgres, 500 MB por proyecto |
| Tareas programadas | 5 Cron Triggers por cuenta (compartidos) | `pg_cron` (por confirmar en el panel, ver §11) |
| Autenticación | **Hay que construirla**: OAuth de Google, enlaces mágicos, hash de contraseñas, sesiones, unión de métodos | **Incluida**: Google, enlace mágico, contraseña, unión de identidades, sesiones, 50.000 usuarios activos/mes |
| Correo | Proveedor aparte | Su correo integrado envía 2/hora; hace falta SMTP propio |
| Pausa | No se pausa | **Se pausa tras una semana con poca actividad**; los datos se conservan |
| Dominio de la API | El mismo (`vinnie.jroa.win/api`) | `*.supabase.co`, porque el dominio propio es de pago |

Para el correo, en los dos casos: **Resend Free** (servicio de envío de correo
independiente de Supabase), con 3.000 correos al mes y
100 al día, usando el dominio `jroa.win`. Requiere añadir registros DNS (SPF y
DKIM) en la zona, que comparten tus otros proyectos.

### Decisión: B, Supabase Free

**Confirmada por el usuario** el 22 de diciembre de 2026:

- **Proyecto propio «vinnie»** dentro de la organización **In-House**. Un
  proyecto aparte evita compartir con otras apps la autenticación (usuarios,
  Google OAuth, plantillas de correo, SMTP, regla de invitaciones), los 500 MB y
  la pausa.
- **Tablas en el schema `vinnie`**, no en `public`. Hay que exponer el schema en
  la Data API y crear el cliente con `db: { schema: 'vinnie' }`.
- **Límite**: el plan gratuito admite **2 proyectos activos** en total, sumando
  todas las organizaciones gratuitas. Con «vinnie», no queda un proyecto libre
  para pruebas (§10).
- **Conexión de desarrollo**: el MCP de Supabase, limitado a este proyecto.

Motivos:

- **Seguridad.** La autenticación es lo más delicado de la V1: tres métodos,
  unión de cuentas, revocar sesiones y recuperar el acceso. Supabase la trae
  hecha y probada. En Cloudflare habría que programarla desde cero.
- **El límite de 10 ms de CPU de Cloudflare** choca con el hash de contraseñas,
  que por diseño tarda más. También aprieta al cifrar los avisos push.
- **No compite con tus otros proyectos.** En Cloudflare, las peticiones y los 5
  Cron Triggers se reparten con ellos.
- **Postgres** encaja con lo que el código ya preveía (`entity.ts`). Permite hacer
  la fusión por campo dentro de una transacción, con funciones de la base de
  datos, y aplicar las reglas por fila.

Riesgos de B y cómo mitigarlos:

| Riesgo | Mitigación |
|---|---|
| Pausa tras una semana con poca actividad (por ejemplo, unas vacaciones) | El uso diario y la tarea programada de avisos generan actividad. Si aun así se pausa, se reactiva desde el panel sin perder datos. Mientras tanto la app sigue funcionando sin conexión y sincroniza al volver. Hay que confirmar si la tarea programada cuenta como actividad (§11) |
| Depender del proveedor | Postgres estándar y una sincronización propia. Si hiciera falta cambiar, se migran los datos y se rehace la autenticación |
| Nueva dependencia `@supabase/supabase-js` | Justificada: cliente oficial de autenticación y API. No reemplaza a Dexie |

## 9. Migración de los datos actuales

1. **Primer inicio de sesión con datos locales sin dueño**: la app ofrece
   subirlos a la cuenta. La fusión reutiliza la de importar (`src/data/backup.ts`):
   no borra nada y conserva lo más reciente. Después, los datos quedan asociados
   a la cuenta.
2. **Dispositivo nuevo**: descarga todo tras iniciar sesión (§8.1), con un
   indicador de progreso.
3. **Iniciar sesión con otra cuenta en un dispositivo con datos de una cuenta
   anterior**: la app pregunta antes de mezclar nada.
4. **La app sin cuenta deja de existir.** La especificación exige autenticación.
   Hasta que la versión con cuentas esté publicada, todo sigue como ahora.

## 10. Fases

Cada fase se puede publicar y probar por separado:

| Fase | Contenido | Versión orientativa |
|---|---|---|
| 0 | **Hecha** (22 de diciembre de 2026): schema, tablas, reglas por fila, invitaciones y hook. Resend pasa a la fase 1 | (sin cambios visibles) |
| 1 | Cuentas: invitaciones, los tres métodos, inicio y cierre de sesión, subida de los datos locales | 0.8 |
| 2 | Sincronización básica: Dexie v2, cola, envío y recepción, indicadores | 0.9 |
| 3 | Conflictos por campo, papelera sincronizada y borrado definitivo en el servidor | 0.10 |
| 4 | Notificaciones: permisos, Web Push, avisos de vencimiento, resúmenes, centro de avisos, Ajustes > Notificaciones | 0.11 |
| 5 | Dispositivos y sesiones, gestión y eliminación de la cuenta | 0.12 → 1.0 |

Las pruebas no tienen proyecto propio: el segundo proyecto gratuito lo ocupa
«vinnie». Primera opción: **Supabase local con la CLI**, si hay Docker. Si no, un
schema `vinnie_dev` en el mismo proyecto, que comparte la autenticación con
producción.

## 11. Decisiones

Resueltas el 22 de diciembre de 2026:

- **Plataforma**: Supabase Free, proyecto «vinnie» en In-House, schema `vinnie`.
- **Bloqueo por inactividad**: aplazado.
- **Avisos de vencimiento**: dentro de los resúmenes de las 8:00 y las 20:00.
- **Historial de avisos**: 90 días.
- **Invitaciones**: caducan a los 3 días.

Pendientes:

1. **Correo**: Resend con el dominio `jroa.win`. Implica añadir registros DNS en
   la zona compartida, y ese paso lo harías tú en el panel.
2. **Pausa por inactividad**: falta saber si la tarea programada (`pg_cron`)
   cuenta como actividad. La documentación solo nombra como actividad las
   peticiones de la app y abrir el panel.

Revisión del proyecto «vinnie» con el MCP (22 de diciembre de 2026, solo lectura):

- **Proyecto vacío**: Postgres 17, zona horaria UTC, sin usuarios, sin
  migraciones y sin tablas propias en `public`.
- **Extensiones**: `pg_cron` y `pg_net` están disponibles, aunque sin activar.
  Ya están activas `pgcrypto`, `uuid-ossp` y `supabase_vault`.
- **Validar la invitación**: existe el hook *Before User Created*. Se puede
  escribir como función de Postgres; si devuelve un error, la cuenta no se crea.
  Se activa desde el panel (Authentication > Hooks), y ahí se comprobará que el
  plan gratuito lo incluye.
- **Schema propio**: hay que añadir `vinnie` a *Exposed schemas* en el panel
  (API settings) y dar permisos de uso a los roles `anon`, `authenticated` y
  `service_role`. La seguridad recae en las reglas por fila.

Puntos de §14 de la especificación que este documento concreta:
- retención de la papelera y restauración sincronizada (§5);
- unión de métodos e invitaciones (§6);
- conflictos simultáneos (§5);
- zona horaria (§7);
- exportación y eliminación (§6).

Sigue abierto el tratamiento de las tareas vencidas y reactivadas en el historial
de eventos.

## Fuentes

Consultadas el 22 de diciembre de 2026:

- Cloudflare Workers: [límites](https://developers.cloudflare.com/workers/platform/limits/) y [precios](https://developers.cloudflare.com/workers/platform/pricing/)
- Cloudflare D1: [precios](https://developers.cloudflare.com/d1/platform/pricing/) y [límites](https://developers.cloudflare.com/d1/platform/limits/)
- Supabase: [facturación y plan gratuito](https://supabase.com/docs/guides/platform/billing-on-supabase), [pausa por inactividad](https://supabase.com/kb/faqs/platform/free-project-pausing), [usuarios activos](https://supabase.com/docs/guides/platform/manage-your-usage/monthly-active-users), [Edge Functions](https://supabase.com/docs/guides/functions/limits), [SMTP propio](https://supabase.com/docs/guides/auth/auth-smtp), [unión de identidades](https://supabase.com/docs/guides/auth/auth-identity-linking)
- Resend: [cuotas](https://resend.com/docs/knowledge-base/account-quotas-and-limits)
