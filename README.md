# Vinnie

Aplicación PWA de productividad personal para gestionar tareas y proyectos,
con funcionamiento offline. Cada tarea cumplida es una pequeña victoria.

Antes de cambiar la interfaz, consulta la [dirección del producto](docs/direccion.md).
El [diseño técnico del servidor](docs/diseno-tecnico.md) describe cómo llegarán
las cuentas, la sincronización y las notificaciones.

## Estado

**v0.7.0**: aplicación local-first. Los datos se guardan en el dispositivo
(IndexedDB) y la aplicación funciona sin conexión. La autenticación y la
sincronización entre dispositivos llegarán en versiones posteriores.
Consulta el [CHANGELOG](CHANGELOG.md) para el detalle de cada versión.

## Stack

- Vue 3 (Composition API) + Vite + TypeScript
- CSS moderno nativo (custom properties, nesting, cascade layers)
- Dexie.js sobre IndexedDB
- Lucide (`@lucide/vue`) para los iconos de proyecto
- vite-plugin-pwa (Workbox)
- Vitest
- Cloudflare Pages (hosting)

## Desarrollo

Requisitos: Node.js 24 y pnpm 10.

```sh
pnpm install
pnpm dev          # servidor de desarrollo
pnpm test         # tests unitarios
pnpm type-check   # comprobación de tipos
pnpm build        # build de producción en dist/
pnpm preview      # sirve el build (útil para probar la PWA y el modo offline)
```

Con `pnpm dev` aparece la pestaña **Tema**, que no existe en el build de
producción. Tiene un panel para cargar y quitar **datos de prueba**: proyectos
con cada color e icono y tareas con todos los estados, prioridades y tipos de
fecha, también hechas y archivadas. Se añaden junto a los datos reales y se
quitan sin tocarlos.

## Estructura

```
docs/        # dirección del producto y diseño técnico del servidor
src/
  app/        # punto de entrada, router, layout y navegación
  domain/     # modelo y reglas de negocio (funciones puras)
  data/       # base de datos local (Dexie) y repositorios
  dev/        # herramientas solo para desarrollo (datos de prueba)
  features/   # vistas y componentes por funcionalidad
  shared/     # componentes, composables y utilidades comunes
  styles/     # design tokens y estilos globales
```

## Navegadores soportados

Versiones actuales de Chrome, Edge, Firefox y Safari. Prioridad en Android y
Windows. Se usan APIs modernas como `<dialog>`, Popover API y `light-dark()`
sin polyfills.

## Flujo de trabajo

Se usa GitFlow:

- `main`: versiones estables publicadas (con tag `vX.Y.Z`).
- `develop`: integración.
- `feature/*`, `release/*`, `hotfix/*`: ramas de trabajo.

Los commits siguen [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/) en español.

## Despliegue

Producción: **https://vinnie.jroa.win** (también en https://personal-to-do.pages.dev).

Cloudflare Pages (plan Free), proyecto `personal-to-do`, conectado a este
repositorio:

- Rama de producción: `main`. Cada release publicada en `main` se despliega sola.
- Preview deployments: desactivadas, para no consumir builds de la cuenta.
- Comando de build: `pnpm build` · Directorio de salida: `dist` · Node 24 (`.node-version`).
- Dominio personalizado `vinnie.jroa.win`: CNAME gestionado por Cloudflare.

No se necesitan redirecciones: sin `404.html`, Pages sirve `index.html` en
cualquier ruta (SPA).
