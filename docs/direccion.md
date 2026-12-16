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
largo, sobre verde `#15803d`. El original es `public/favicon.svg`; los PNG de
`public/` se generan a partir de él. El acento de la interfaz sigue siendo azul.

## Principios

1. **Sencilla**: capturar una tarea solo requiere escribirla.
2. **Comprensible**: la pantalla principal responde a «¿qué hago hoy?».
3. **Ordenada**: solo se muestra lo que tiene contenido.
4. **Amigable**: las acciones se pueden deshacer, en lugar de pedir confirmación.

## Decisiones vigentes

- Pantalla principal por fecha: Vencidas, Hoy, Próximas y Sin fecha. Los grupos
  vacíos no se muestran.
- Las tareas nuevas aparecen al momento en Hoy, sin pasos intermedios.
- Tres secciones: Hoy, Proyectos y Hechas (que incluye las archivadas).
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
