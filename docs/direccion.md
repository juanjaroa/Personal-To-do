# Dirección del producto

Dirección vigente desde el 16 de diciembre de 2026. Sustituye a la interfaz de
las versiones 0.1.x. Antes de cambiar la interfaz, revisar este documento;
apartarse de él requiere una decisión expresa, que debe quedar registrada aquí.

## Nombre

**Vinnie**, como el subdominio donde vive la aplicación. Es un diminutivo de
Vincent, Vincenzo o Vicente, nombres ligados a la idea de victoria: cada tarea
cumplida es una pequeña victoria.

«Personal To-do» queda solo en nombres técnicos: repositorio, paquete, proyecto
de Cloudflare y base de datos `personal-todo`. La base de datos **no se
renombra**: las tareas guardadas dejarían de estar accesibles.

## Icono

Una «V» que también es un check: un solo trazo blanco, con el brazo derecho más
largo, sobre verde. El original es `public/favicon.svg`; los PNG de `public/` se
generan a partir de él.

## Color

El verde `#15803d` es el color de la marca y de toda la interfaz: botones,
enlaces, foco y selección. Los grises llevan un matiz verde muy sutil. Rojo,
naranja y amarillo se reservan para vencidas y prioridades; los colores de los
proyectos los elige el usuario.

El tono exacto y el dibujo de la «V» están en exploración. Al decidirlos hay que
actualizar:

- `src/styles/tokens.css`: `--brand-600` (tema claro) y `--brand-400` (oscuro).
- `public/favicon.svg` y los cuatro PNG de `public/`.
- `vite.config.ts`: `theme_color`.
- Si cambian los grises del fondo: `background_color` en `vite.config.ts` y los
  dos `theme-color` de `index.html`.

El texto debe mantener un contraste mínimo de 4,5:1 en ambos temas.

## Principios

1. **Sencilla**: capturar una tarea solo requiere escribirla.
2. **Comprensible**: la pantalla principal responde a «¿qué hago hoy?».
3. **Ordenada**: solo se muestra lo que tiene contenido.
4. **Amigable**: las acciones se pueden deshacer, en lugar de pedir confirmación.

## Decisiones vigentes

- Pantalla principal por fecha: Vencidas, Hoy, Próximas y Sin fecha. Los grupos
  vacíos no se muestran.
- Las tareas nuevas aparecen al momento en Hoy, sin pasos intermedios.
- Cuatro secciones: Hoy, Proyectos, Hechas (que incluye las archivadas) y
  Buscar. Buscar es una pantalla propia, decidida el 18 de diciembre de 2026,
  para no añadir controles a las demás vistas: busca por título y notas sin
  distinguir tildes, en todas las tareas, con filtros por estado y proyecto y
  orden por fecha, prioridad o modificación.
- Listas de una columna: círculo para completar, texto para abrir el detalle y
  fecha para cambiarla.
- El detalle se guarda solo y el borrador de una tarea nueva se conserva.
- Completar, reactivar, archivar y eliminar una tarea se pueden deshacer.
  Eliminar un proyecto sí pide confirmación, porque afecta a varias tareas.
- Toda la interfaz en español.

## Qué no reintroducir

- Tablas por prioridad como vista principal (Overview).
- Inbox ni el paso de confirmar tareas.
- Selectores de estado, prioridad y proyecto en cada fila.
- Cierre automático de la captura a los 15 segundos.
- Botones de guardar y cancelar en el detalle de una tarea.
- Mezcla de inglés y español.

## Relación con la especificación original

Este documento prevalece sobre las secciones 4.3, 5.5, 5.8, 6.1–6.3 y 6.8–6.11
de la especificación original. El resto sigue vigente.
