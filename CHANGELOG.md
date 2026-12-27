# Changelog

Todos los cambios relevantes del proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/).

## [Unreleased]

## [0.8.0] - 2026-12-26

Nuevo aspecto de cristal sobre un fondo fluido, pestañas por fecha y drawers que
aprovechan todo el alto. No cambia el esquema de la base de datos.

### Añadido

- **Fondo fluido**: un fondo verde animado detrás del contenido, en claro y en oscuro.
  Queda fijo si el dispositivo pide reducir el movimiento.

### Cambiado

- Menú, tarjetas de proyecto, botones, pestañas y drawers tienen aspecto de cristal.
- Todos los campos y selectores llevan un contorno sutil.
- Hoy y el detalle de un proyecto reparten las tareas en **pestañas**: Hoy (con las
  vencidas), Próximas y Sin fecha. Al añadir una tarea se abre la pestaña donde queda.
- El detalle de una tarea y el formulario de proyecto aprovechan todo el alto y casi
  nunca necesitan desplazarse.
- Al añadir una tarea a un proyecto, el título del panel lo nombra en su color.
- Un divisor sutil separa las tareas de una lista, igual que el resto de divisores.
- Fecha, prioridad y proyecto van siempre en la misma fila.
- Buscar es más ligero: el campo y los filtros van sobre el fondo, como al crear una
  tarea, y el orden se cambia junto a los resultados.
- Las listas van en tarjetas.
- **Tema oscuro**: los textos se acercan al blanco.
- **Tema claro**: verde claro y blanco, en lugar del fondo «papel».

### Corregido

- Al cerrar «Añadir tarea» de un proyecto sin escribir nada, ese proyecto ya no queda
  elegido para la siguiente tarea.

## [0.7.0] - 2026-12-23

Resumen del día en Hoy y densidad cómoda o compacta. No cambia el esquema de la
base de datos.

### Añadido

- **Resumen del día** en Hoy: bajo la fecha, cuántas tareas has hecho hoy y
  cuántas están vencidas; cada cifra lleva a su lista.
- **Densidad** en Ajustes > Apariencia: Cómoda o Compacta, que muestra más
  tareas a la vez. Se guarda en cada dispositivo por separado.

## [0.6.0] - 2026-12-23

Papelera para restaurar lo eliminado. No cambia el esquema de la base de datos.

### Añadido

- **Papelera** en Ajustes > Datos: las tareas y los proyectos eliminados se
  pueden restaurar durante 30 días, eliminar definitivamente o vaciar de una vez.
  Pasados 30 días se borran solos.

## [0.5.3] - 2026-12-23

Ajustes sin el botón flotante «Nueva tarea». No cambia el esquema de la base de
datos.

### Cambiado

- **Ajustes**: ya no muestra el botón flotante «Nueva tarea».

## [0.5.2] - 2026-12-23

Versión de la app y búsqueda de actualizaciones en Ajustes. No cambia el
esquema de la base de datos.

### Añadido

- **Acerca de** en Ajustes: muestra la versión de la app y permite buscar
  actualizaciones y aplicarlas desde allí.

### Cambiado

- **Copia de los datos**: la ayuda recomienda guardar la copia en Drive o
  Archivos para pasarla a otro dispositivo.

## [0.5.1] - 2026-12-23

Corrige la copia de los datos en Android. No cambia el esquema de la base de
datos.

### Corregido

- **Exportar en Android**: ya no falla. Chrome para Android no comparte archivos
  .json, así que la copia se comparte como .txt (con el mismo contenido) y, si no
  se puede compartir, se descarga.
- **Importar una copia recibida por WhatsApp**: se aceptan los archivos que llegan
  con caracteres invisibles al principio, y los errores indican si el archivo está
  vacío o no se puede leer.

## [0.5.0] - 2026-12-22

Copia de los datos: exportar e importar, también compartiéndola desde y hacia
otras apps como WhatsApp. No cambia el esquema de la base de datos.

### Añadido

- **Copia de los datos**: en Ajustes se puede exportar una copia de tareas y
  proyectos a un archivo e importarla en este u otro dispositivo. Al importar se
  añade lo que falta y se conserva lo más reciente, sin borrar nada.
- **Compartir la copia**: en el móvil, exportar abre el menú Compartir para
  enviarla por WhatsApp, correo o Drive. En Android, con la app instalada, una
  copia recibida se importa compartiéndola con Vinnie.

## [0.4.3] - 2026-12-22

Acciones de las tarjetas de proyecto en el tono del proyecto. No cambia el
esquema de la base de datos.

### Cambiado

- **Tarjetas de proyecto**: «Añadir tarea» y «Editar» usan el mismo tono que el
  título: el del icono en claro y el del mosaico en oscuro.

## [0.4.2] - 2026-12-22

Tema oscuro «bosque» y títulos de proyecto en su color. No cambia el esquema de
la base de datos.

### Cambiado

- **Tema oscuro «bosque»**: el verde de fondo es más profundo y menos saturado,
  con tarjetas más claras y títulos en lima suave.
- **Títulos de proyecto**: en el tema oscuro, en el color del proyecto, el mismo
  del mosaico del icono.
- **Formulario de proyecto**: la vista previa muestra el nombre en el color
  elegido, como el título del proyecto.

### Corregido

- **Formulario de proyecto**: el título «Editar proyecto» ya no toma el color ni
  el tamaño del título del proyecto.

## [0.4.1] - 2026-12-22

Ajustes con el tema de la app y orden alfabético de proyectos corregido. No
cambia el esquema de la base de datos.

### Añadido

- **Ajustes**: nueva sección con el tema de la app (Claro, Oscuro o Sistema),
  que se guarda en el dispositivo.

### Corregido

- **Orden de proyectos**: los nombres que empiezan por una letra con tilde ya
  no aparecen después de la Z; mayúsculas, minúsculas y números se ordenan como
  se espera.

## [0.4.0] - 2026-12-22

Nueva identidad visual, iconos de proyecto y una interfaz más coherente. No
cambia el esquema de la base de datos: los proyectos existentes conservan su
color y, sin icono, muestran una carpeta.

### Añadido

- **Iconos de proyecto**: cada proyecto puede tener uno de 30 iconos, que se
  elige en el formulario junto al color. Se ve en las tarjetas, en la cabecera
  del proyecto, en las tareas y en el selector de proyecto.
- **Tarjetas de proyecto con acciones**: Añadir tarea y Editar, directamente
  desde la lista de proyectos.
- **Icono de la app** con la paleta nueva: la V que es un check, en amarillo
  sobre verde oscuro.

### Cambiado

- **Colores**: nueva paleta (#063B00, #266210, #90B800 y #E1E100). Tema oscuro
  en verde oscuro con acento amarillo; tema claro «papel», con fondo neutro
  cálido, tarjetas blancas, títulos en verde oscuro y acciones en verde. Todos
  los textos mantienen un contraste mínimo de 4,5:1.
- **Proyectos**: paleta de rojo, naranja, ámbar, verde, azul, violeta, rosa y
  «Sin color» (el turquesa anterior se conserva en los proyectos que lo tenían).
  El icono del mosaico va en el color del proyecto oscurecido y, en el tema
  claro, el título del proyecto también.
- **Tarjetas de proyecto**: todas de la misma altura; el nombre ocupa una línea
  y la descripción, como máximo dos.
- **Cabecera del proyecto**: mosaico más grande y título más contenido.
- **Vencidas y prioridades**: en etiquetas de color (vencidas en vinotinto; la
  prioridad baja, en gris pizarra para no confundirse con los verdes).
- **Selectores**: todos con un menú propio y la misma estética, con teclado
  (flechas, Inicio, Fin, Enter y Escape). El de proyecto muestra el icono y el
  color de cada uno, también en Buscar; el de prioridad, cada opción como su
  etiqueta.
- **Botones, campos y chips**: misma altura y forma de píldora, botones con más
  relleno lateral y campos sin borde. «Eliminar» y «Descartar» en rojo intenso.
- **Añadir tarea**: el campo y el botón forman dos bloques unidos, y «Añadir»
  se ve desactivado mientras no hay texto.
- **Alineación**: todas las vistas y drawers comparten el mismo margen lateral.
- **Foco**: una línea de 1 px casi transparente en todos los elementos.

### Corregido

- **Drawers**: al abrirse ya no muestran el aro de foco en el botón de cerrar;
  «Añadir tarea» desde un proyecto pone el cursor en el campo. El panel queda en
  la misma posición en todas las vistas y la página de detrás no se desplaza.
- **Drawer con el teclado abierto**: sin la franja oscura que Chrome en Android
  dejaba entre el drawer y el teclado.
- **Buscar**: el texto de ejemplo ya no se parte en dos líneas en el móvil.
- **Crear tareas y proyectos** al abrir la app desde la red local (sin HTTPS):
  los identificadores se generan también fuera de un contexto seguro.

### Pendiente para próximas versiones

- Papelera y pantalla de ajustes.
- Drag and drop.
- Autenticación con Supabase y sincronización entre dispositivos.
- Notificaciones y recordatorios.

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

[0.8.0]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.8.0
[0.7.0]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.7.0
[0.6.0]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.6.0
[0.5.3]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.5.3
[0.5.2]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.5.2
[0.5.1]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.5.1
[0.5.0]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.5.0
[0.4.3]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.4.3
[0.4.2]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.4.2
[0.4.1]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.4.1
[0.4.0]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.4.0
[0.3.0]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.3.0
[0.2.1]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.2.1
[0.2.0]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.2.0
[0.1.0]: https://github.com/juanjaroa/Personal-To-do/releases/tag/v0.1.0
