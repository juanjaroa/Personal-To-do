# Personal To-do

Aplicación PWA de productividad personal para gestionar tareas y proyectos, con funcionamiento offline.

## Estado

En desarrollo hacia el MVP **v0.1.0** (local-first, sin backend).

## Stack

- Vue 3 + Vite + TypeScript
- CSS moderno nativo
- Dexie.js (IndexedDB)
- vite-plugin-pwa
- Cloudflare Pages (hosting)

## Flujo de trabajo

Se usa GitFlow:

- `main`: versiones estables publicadas (con tag `vX.Y.Z`).
- `develop`: integración.
- `feature/*`, `release/*`, `hotfix/*`: ramas de trabajo.

Los commits siguen [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/) en español.
