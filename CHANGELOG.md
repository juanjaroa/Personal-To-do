# Changelog

Todos los cambios relevantes del proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/).

## [Unreleased]

### Añadido

- **Iconos de proyecto**: cada proyecto puede tener uno de 30 iconos, que se
  elige en el formulario junto al color. Se ve en las tarjetas, en la cabecera
  del proyecto, en las tareas y en el selector de proyecto.
- **Tarjetas de proyecto con acciones**: Añadir tarea y Editar, directamente
  desde la lista de proyectos.

### Cambiado

- **Colores**: nueva paleta (#063B00, #266210, #90B800 y #E1E100). En oscuro, fondo verde
  oscuro, tonos derivados por luminosidad y acento amarillo.
  Todos los textos mantienen un contraste mínimo de 4,5:1.
- **Campos**: sin borde y en un verde más oscuro que el fondo.
- **Foco**: una línea de 1 px casi transparente en todos los elementos.
- **Añadir tarea**: el campo y el botón forman dos bloques unidos, como las
  tarjetas de proyecto y sus acciones.
- **Botones y controles**: en forma de píldora.
- **Vencidas**: en una etiqueta vinotinto.
- **Tema claro «papel»**: fondo neutro cálido, tarjetas blancas, títulos en
  verde oscuro y acciones en verde.
- **Prioridades**: en etiquetas de color; la baja, en gris pizarra para no
  confundirse con los verdes del tema.
- **Colores de proyecto**: paleta más luminosa, legible sobre los fondos verdes.
  Los proyectos conservan el color elegido.
- **Colores de proyecto**: la paleta sigue la referencia de iconos y colores:
  rojo, naranja, ámbar, verde, azul, violeta, rosa y «Sin color».
- **Selector de proyecto**: muestra el icono y el color de cada proyecto, también
  en el filtro de Buscar.
- **Selector de prioridad**: cada opción se ve como su etiqueta de color.
- **Botones y campos**: todos los botones, chips y campos miden lo mismo y los
  botones tienen más relleno lateral. El campo de tarea nueva usa el mismo radio
  que los demás, y «Añadir» se ve desactivado mientras no hay texto.
- **Buscar**: el texto de ejemplo ya no se parte en dos líneas en el móvil.
- **Alineación**: todas las vistas y drawers comparten el mismo margen lateral;
  títulos, botones, iconos, campos, tarjetas y separadores empiezan y terminan
  en el mismo borde.
- **Tarjetas de proyecto**: todas de la misma altura; el nombre ocupa una línea
  y la descripción, como máximo dos.
- **Selectores**: todos con la misma estética, también al desplegarse (menú
  propio en lugar del nativo, con teclado: flechas, Inicio, Fin, Enter y Escape).
- **Drawer con el teclado abierto**: sin la franja oscura que Chrome en Android
  dejaba entre el drawer y el teclado.
- **Eliminar y Descartar**: en rojo intenso.
- **Títulos**: interlineado más corto; etiquetas de fecha vencida más bajas.

### Corregido

- **Drawers**: al abrirse ya no muestran el aro de foco en el botón de cerrar;
  «Añadir tarea» desde un proyecto pone el cursor en el campo. El panel y su
  botón de cerrar quedan en la misma posición en todas las vistas, y la página
  de detrás no se desplaza mientras está abierto.

## [0.3.0] - 2026-12-18

Búsqueda de tareas. No cambia el esquema de la base de datos.

### Añadido

- **Buscar**: nueva sección para encontrar cualquier tarea, también hechas y
  archivadas, por título o notas, sin distinguir mayúsculas ni tildes.
  Filtros por estado y proyecto (incluidas las tareas sin proyecto) y orden por
  fecha límite, prioridad o modificación más reciente. La búsqueda se conserva
  en la dirección al volver atrás o recargar.

### Pendiente para próximas versiones

- Papelera y pantalla de ajustes.
- Drag and drop.
- Autenticación con Supabase y sincronización entre dispositivos.
- Notificaciones y recordatorios.

## [0.2.1] - 2026-12-16

Correcciones para Android. No cambia el esquema de la base de datos.

### Corregido

- **Almacenamiento bloqueado**: si la base de datos del dispositivo no responde,
  la aplicación lo avisa y explica qué hacer. Antes las listas se veían vacías y
  los botones de guardar no hacían nada.
- **Guardado lento**: muestra «Guardando…», conserva lo escrito y no crea
  duplicados si se insiste.
- **Pestañas en segundo plano**: sueltan la base de datos cuando el sistema las
  congela.
- **Teclado en Android**: los campos de texto ya no usan el tipo de campo en el
  que Chrome muestra la barra de contraseñas, tarjetas y direcciones.

### Cambiado

- El borrador de una tarea nueva se conserva también al recargar o cerrar la
  aplicación.
- Los títulos largos se ven completos mientras se escriben.
- La aplicación instalada pide al sistema que no borre sus datos si falta
  espacio.

## [0.2.0] - 2026-12-16

Nueva experiencia de uso, que pasa a ser la dirección del producto
([docs/direccion.md](docs/direccion.md)). No cambia el esquema de la base de
datos: los datos existentes se conservan.

### Añadido

- **Hoy**: pantalla principal organizada por fecha (Vencidas, Hoy, Próximas y
  Sin fecha), con las tareas hechas durante el día.
- **Deshacer** al completar, reactivar, archivar o eliminar una tarea.
- **Menú de fecha** en cada tarea: hoy, mañana, próxima semana, otro día o
  quitar la fecha, sin abrir el detalle.
- Campo para añadir tareas directamente en Hoy y en cada proyecto (escritorio).

### Cambiado

- **Nombre**: la aplicación se llama Vinnie, también al instalarla.
- **Icono**: una «V» que también es un check, en blanco sobre verde.
- **Color**: el verde del icono sustituye al azul en toda la interfaz.
- **Listas en lugar de tablas**: círculo para completar, texto para abrir el
  detalle y fecha a la derecha. La prioridad y el proyecto solo aparecen si
  están definidos.
- **Detalle de tarea**: los cambios se guardan solos.
- **Nueva tarea**: el borrador se conserva al cerrar el panel o cambiar de
  sección; ya no se cierra a los 15 segundos ni pregunta si descartarlo.
- **Navegación**: tres secciones (Hoy, Proyectos y Hechas, que incluye las
  archivadas). Las direcciones anteriores redirigen a las nuevas.
- **Idioma**: toda la interfaz en español.

### Eliminado

- **Inbox** y el paso de confirmar: cada tarea aparece al momento en Hoy,
  también las que estaban pendientes de organizar.
- **Settings** de la navegación, hasta que tenga opciones.

### Pendiente para próximas versiones

- Búsqueda, filtros, ordenamiento y drag and drop, previstos antes para la 0.2.
- Papelera y pantalla de ajustes, previstas antes para la 0.2.

## [0.1.1] - 2026-12-04

Ajustes de uso sobre el MVP, sin módulos nuevos. Los datos existentes se
conservan: no cambia el esquema de la base de datos.

### Añadido

- **Quick Add › Más opciones**: campos de notas y de estado (Pending o
  In Progress), para crear tareas ya en curso.
- **Detalle de tarea**: botón «Archivar», que guarda también los cambios
  pendientes del formulario.

### Cambiado

- **Inbox solo recibe capturas rápidas**: una tarea creada únicamente con
  título va a Inbox; si se indica estado, prioridad, fecha, proyecto o notas,
  va directamente a Overview. Las tareas que ya estaban en Inbox no se mueven.
- **Orden común de los campos** en Quick Add, el detalle y las tablas:
  proyecto y prioridad, y después fecha límite y estado.
- **Tablas**: sin la columna Updated (la fecha queda en el detalle) y sin el
  botón rápido de archivar; archivar solo está en el detalle.
- **Móvil**: cada tarea es una tarjeta independiente, con los campos en
  parejas de dos columnas.
- **Notas**: empiezan con 2 líneas, crecen hasta 6 y después muestran scroll;
  se pueden redimensionar a mano.
- **Detalle**: las fechas de creación y de última modificación van cada una
  en su línea, junto a su etiqueta.

## [0.1.0] - 2026-12-01

Primer MVP funcional: aplicación local-first, sin backend. Los datos se guardan
en el dispositivo (IndexedDB) y la aplicación funciona sin conexión.

### Añadido

- **Tareas**: título, notas, estado (Pending, In Progress, Completed, Archived),
  prioridad (Critical a None), fecha límite y proyecto. Borrado lógico y
  registro de eventos de finalización, incluidas las reaperturas.
- **Quick Add**: botón flotante en todas las secciones que abre un drawer
  (lateral en escritorio, inferior en móvil). Guarda con Enter, permanece
  abierto para seguir capturando y se cierra tras 15 s de inactividad sin
  descartar nunca texto en silencio.
- **Inbox**: tareas capturadas pendientes de organizar, con prioridad, fecha y
  proyecto editables y acción de confirmar para moverlas a Overview.
- **Overview**: cinco secciones contraíbles por prioridad, cada una con su
  tabla (Task, Status, Due date, Project, Updated), edición directa, acciones
  rápidas de completar y archivar y marcado de tareas vencidas.
- **Detalle de tarea**: drawer con edición de todos los campos, aviso de
  cambios sin guardar y eliminación con confirmación.
- **Proyectos**: lista, creación y edición con color, detalle con sus tareas y
  eliminación con dos opciones (conservar o eliminar sus tareas).
- **Completed y Archived**: vistas por estado con opción de reactivar.
- **Navegación adaptable**: menú lateral en escritorio y tablet; barra
  inferior con menú adicional en móvil.
- **Tema claro y oscuro** según el sistema y dos densidades (comfortable y
  compact) preparadas para su configuración.
- **PWA**: instalable, con service worker que permite abrir y usar la
  aplicación sin conexión, y aviso de nuevas versiones.
- **Accesibilidad**: navegación por teclado, foco visible, enlace para saltar
  al contenido, etiquetas accesibles, indicadores que no dependen solo del
  color y áreas táctiles adecuadas.

### Pendiente para próximas versiones

- Búsqueda, filtros, ordenamiento y drag and drop (v0.2).
- Papelera y pantalla de Settings (v0.2).
- Autenticación con Supabase y sincronización entre dispositivos (v0.3–v0.4).
- Notificaciones y recordatorios (v0.5).

[0.3.0]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.3.0
[0.2.1]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.2.1
[0.2.0]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.2.0
[0.1.0]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.1.0
