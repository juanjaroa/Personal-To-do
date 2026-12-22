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

**En exploración** (22 de diciembre de 2026): la pestaña temporal **Tema**
(`/tema`) compara propuestas con la paleta `#063B00`, `#266210`, `#90B800` y
`#E1E100` (fondo `#266210` en claro y `#063B00` en oscuro). Las propuestas están
en `src/styles/themes.css` y se pueden probar en toda la app. Al elegir una, pasa
a `tokens.css`, se actualiza esta sección y se quitan la pestaña y `themes.css`.
Mientras tanto, el tema por defecto sigue siendo el siguiente.

Paleta de marca, decidida el 22 de diciembre de 2026: `#457A4C`, `#64B37C`,
`#93D486` y `#DCEFC4`. Toda la interfaz es verde, en dos temas según el
sistema:

- **Claro**: fondo `#DCEFC4`, texto verde muy oscuro, botones `#457A4C`.
- **Oscuro**: fondo verde oscuro derivado de `#457A4C` (`#2F5A36`), texto
  `#DCEFC4`, texto secundario y botones `#93D486`. El fondo es más oscuro que
  `#457A4C` porque `#DCEFC4` sobre `#457A4C` solo alcanza 4,15:1.
- Los campos de texto y los selectores van en un verde más oscuro que el fondo
  y tienen forma de píldora (`--radius-field`).

Rojo, naranja y amarillo se reservan para vencidas y prioridades, ajustados para
leerse sobre ambos fondos; los colores de los proyectos los elige el usuario.

Los tonos están en `src/styles/tokens.css` (`--green-*`). Si cambian, hay que
actualizar también `theme_color` y `background_color` en `vite.config.ts` y los
dos `theme-color` de `index.html`. El icono sigue en el verde anterior
(`#15803d`); al cambiarlo hay que regenerar los cuatro PNG de `public/`.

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
