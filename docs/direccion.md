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

Una «V» que también es un check: un solo trazo amarillo P4, con el brazo derecho
más largo, sobre verde P1 (desde la v0.4.0). El original es `public/favicon.svg`; los PNG de `public/` se
generan a partir de él.

## Color

Paleta de marca, decidida el 22 de diciembre de 2026, de oscuro a claro:
`#063B00` (P1), `#266210` (P2), `#90B800` (P3) y `#E1E100` (P4). Tema de
**oscuro por canal con acento amarillo** y **claro verde y blanco**, ambos sobre un
fondo fluido y con superficies de cristal.

Oscuro «bosque» (decidido el 22 de diciembre de 2026, elegido entre Grafito,
Noche, Bosque y Relieve):

- **Fondo**: el canal de P1, más profundo (luminosidad 0,2) y con menos croma
  (c × 0,55). Campos y bordes mantienen ese tono y croma y solo cambian la
  luminosidad (L de OKLCH, con colores relativos `oklch(from …)`); las
  superficies son de cristal (más abajo).
- **Texto** (más cerca del blanco desde el 26 de diciembre de 2026): casi blanco,
  con un resto mínimo del tono de P3; el secundario, algo más oscuro. Los títulos
  también son casi blancos (`--color-heading`).
- **Acento**: P4 en botones principales, enlaces y foco. Los botones principales
  son cristal teñido de P4 con texto P4; los destructivos, teñido de rojo.
  P3 queda para los bordes marcados.
- Rojo, naranja y amarillo son tonos claros (`oklch(88% …)`): sobre fondos verdes
  oscuros, un rojo intenso como texto no llega a 4,5:1 y se lee como salmón. Para
  un rojo de verdad hay que usar una etiqueta (fondo rojo y texto claro).

**Fondo fluido** (decidido el 26 de diciembre de 2026): tras el contenido hay un
fondo animado en WebGL2 (`FluidBackground`). En oscuro va del tono «bosque» a uno
más profundo; en claro, de verde claro (`#add8a2`) a blanco. Con movimiento reducido
es una imagen fija, y sin WebGL2 queda el fondo liso (`--color-bg`).

**Cristal** (decidido el 26 de diciembre de 2026, en los dos temas): menú lateral,
tarjetas de proyecto, botones y pestañas son una capa clara de baja opacidad con un
contorno tenue (`--color-surface`, `--glass-edge`). Lo que tapa contenido (drawers,
diálogos, menús desplegables, barra inferior y «Nueva tarea») es una capa
translúcida, blanca en claro y oscura en oscuro, que además desenfoca lo de detrás (`--glass-blur`). El desenfoque solo
va ahí: sobre el fondo fluido no se notaría y tiene coste. Se ve
igual aunque el sistema tenga desactivados los efectos de transparencia.

Los drawers no llevan esquinas redondeadas, tampoco el panel inferior del móvil.

**Drawers sin desplazar** (decidido el 26 de diciembre de 2026): el detalle de una
tarea y el formulario de proyecto ocupan todo el alto, también en móvil (`tall`), y
reparten el espacio para evitar el scroll. En el detalle, fecha, prioridad y proyecto
van en una línea, sin etiquetas, como al crear una tarea (en pantallas estrechas el
proyecto recorta su nombre, sin saltar de línea), y las notas ocupan el alto que queda. «Nueva tarea» sigue siendo
un panel bajo en móvil; si la tarea va a un proyecto, el título lo nombra en su color.

**Listas en tarjetas** (decidido el 26 de diciembre de 2026): las tareas van en
tarjetas de cristal (`.card`). En Hoy y en el detalle de un proyecto, una tarjeta con
pestañas (`TaskTabs`) y, en Hoy, otra para Hechas hoy; en Hechas y Archivadas, una por
día; en Buscar, una para los resultados. El campo y los filtros de Buscar van sobre el
fondo, como «Nueva tarea»: chips sin etiqueta, y el orden junto al título de los
resultados, porque no filtra.

**Pestañas por fecha** (decidido el 26 de diciembre de 2026): **Hoy**, **Próximas** y
**Sin fecha**, como las de un navegador: la activa y el panel son una sola pieza, y la
barra que las encierra es un cristal algo más oscuro (`--glass-shade`). Se
reparten todo el ancho de la tarjeta, sin hueco antes de la primera ni después de la
última. Las
vencidas van dentro de Hoy, delante, para que lo urgente se vea siempre junto. Las tres
pestañas se ven aunque estén a 0, para que no cambien de sitio. Al añadir una tarea se
muestra la pestaña en la que ha caído. Un proyecto se abre en la primera con tareas.

**Campos y controles**: los campos se distinguen por su relleno y por un
contorno de 1 px apenas visible (`--field-edge`), en todas partes: sobre el fondo, en
drawers y en menús. Botones y controles van en forma de píldora
(`--radius-field`, `--radius-control`). En el composer, el campo y «Añadir» son
dos bloques unidos con esquinas exteriores redondeadas, como las tarjetas de
proyecto y sus acciones. Los desplegables son un menú propio (`SelectMenu`) para
que todos se vean igual.

**Alineación** (decidido el 22 de diciembre de 2026): un único margen lateral,
`--page-gutter`, en vistas y drawers. Títulos, botones, iconos, campos, tarjetas
y separadores empiezan y terminan en ese borde. Dentro de una
tarjeta, el contenido empieza en `--card-padding` y las filas de tareas sobresalen
`--row-inset` para que su fondo respire, con el círculo y la fecha alineados con el
título del grupo.
Los botones discretos alinean su texto, no su caja.

Claro (desde el 26 de diciembre de 2026; sustituye a «papel», de fondo neutro cálido
y tarjetas blancas):

- **Fondo fluido** verde claro y blanco, **cristal blanco** y texto casi negro con un
  matiz verde. Los tonos de texto se eligen para llegar a 4,5:1 sobre `#add8a2`, la
  parte más verde del fondo.
- **Títulos en verde oscuro P1** (`--color-heading`): nombre de la app, títulos
  de vista y de grupo (Hoy, Próximas, Sin fecha…), títulos de drawers y de
  estados vacíos. En oscuro van como el texto.
- **Títulos de proyecto** (tarjetas y cabecera, decidido el 22 de diciembre de
  2026): en claro, el color del proyecto oscurecido por luminosidad, como el
  icono del mosaico; en oscuro, el color del proyecto tal como se ve en el fondo
  del mosaico (luminosidad 0,76 o más), entre 5,6 y 7,9:1.
- **Acciones en cristal teñido de verde** con texto P1; las destructivas, de rojo. El amarillo, que sobre blanco apenas
  se distingue, queda para el oscuro.
- El color de un proyecto como texto o icono se oscurece en vez de aclararse
  (`--project-ink-light-l`).

**Botones y campos** (decidido el 22 de diciembre de 2026): botones, chips y
campos comparten alto (`--control-height`, y `--tap-target-min` en pantallas
táctiles) y radio (`--radius-field`). Los botones con texto usan
`--button-padding-inline`. Un botón sin nada que hacer se ve desactivado, como
«Añadir» sin texto. El texto de ejemplo de un campo ocupa una sola línea.

**Componentes compartidos**: un proyecto en línea se muestra siempre con
`ProjectLabel`, se elige con `ProjectMenu`; una prioridad, con `PriorityBadge`
y `PriorityMenu`; cualquier otro desplegable, con `SelectMenu`. Para elegir
entre pocas opciones a la vista (como el tema), `SegmentedControl`: radios
reales con el aspecto de las pestañas de Hechas.

**Foco** (decidido el 22 de diciembre de 2026): una línea de 1 px del color del
texto al 22 % (`--focus-ring`), en todos los elementos. Es deliberadamente más
discreta de lo que recomienda WCAG para el indicador de foco.

**Vencidas y prioridades** (decidido el 22 de diciembre de 2026): la fecha
vencida y el título «Vencidas» van en una **etiqueta vinotinto** con texto claro.
Las prioridades van en **etiquetas**: crítica roja con texto claro, alta naranja
y media amarilla con texto oscuro, baja en gris pizarra (antes verde: se
confundía con el tema).

**Proyectos** (decidido el 22 de diciembre de 2026): cada proyecto tiene **color e
icono**. La paleta sigue la referencia `color-icons.png`: rojo, naranja, ámbar,
verde, azul, violeta y rosa, más «Sin color», el círculo oscuro (actualizado el 22
de diciembre de 2026; sustituye a la paleta «vivos» y quita el turquesa, que se
sigue viendo en los proyectos que ya lo tenían). Mosaicos y textos aclaran el
color hasta llegar a 4,5:1 (mosaico con luminosidad 0,76 o más; texto en oscuro
0,85 o más). Los iconos son
30 del set Lucide (`@lucide/vue`, licencia ISC), elegidos en el formulario con una
rejilla, junto a los círculos de color. Sin icono elegido se muestra la carpeta.

- **Mosaico**: cuadrado redondeado del color del proyecto con el icono encima
  en el mismo color oscurecido (mismo tono y croma, luminosidad 0,26). Va en las tarjetas de Proyectos, la cabecera del proyecto y el selector.
- **Tarjetas de Proyectos**: mosaico, nombre y descripción o pendientes; debajo,
  dos acciones separadas, **Añadir tarea** y **Editar**, en el color del proyecto.
- **Filas de tareas y selector de proyecto**: icono pequeño en el color del
  proyecto junto a su nombre. El selector es un menú propio, porque un `<select>`
  no muestra iconos.
- Como texto o icono suelto, el color del proyecto se aclara sin cambiar de tono
  (`oklch(from … max(l, …) …)`) para llegar a 4,5:1 sobre ambos fondos; con
  colores propios oscuros, el mosaico también se aclara.

Los proyectos guardan el color original de `PROJECT_COLORS`; la paleta lo traduce
por nombre (`data-project-color`), así que cambiar de paleta no toca los datos.

**Herramientas de desarrollo**: con `pnpm dev` hay una pestaña **Tema** con datos
de prueba y la vista previa del tema en claro y oscuro con el contraste medido. No
existe en el build de producción.

Los tonos están en `src/styles/tokens.css` (`--p1` a `--p4`). Si cambian, hay que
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

- Pantalla principal por fecha, en pestañas: Hoy (con las vencidas), Próximas y Sin
  fecha. Las pestañas se ven siempre, aunque estén vacías (excepción al principio 3,
  26 de diciembre de 2026).
- Las tareas nuevas aparecen al momento en Hoy, sin pasos intermedios.
- **Resumen del día** (23 de diciembre de 2026, spec §3.8): en Hoy, bajo la fecha,
  una línea «N hechas hoy · N vencidas»; cada cifra lleva a su lista (despliega
  Hechas hoy o salta a Vencidas). Se oculta si las dos son 0. Los resúmenes de
  las 8:00 y las 20:00 por notificación esperan al servidor.
- Cinco secciones: Hoy, Proyectos, Hechas (que incluye las archivadas), Buscar
  y Ajustes. Ajustes (22 de diciembre de 2026) guarda preferencias del
  dispositivo: el tema (Claro, Oscuro o Sistema) y, desde el 22 de diciembre
  de 2026, la copia de los datos: exportar a un archivo JSON e importarlo. Importar
  combina: añade lo que falta, conserva lo más reciente (más versión o, a igualdad,
  modificado después) y nunca borra, por eso no pide confirmación. La copia incluye
  lo eliminado lógicamente y no incluye los datos de prueba. En pantallas táctiles,
  exportar abre el menú Compartir del sistema (Chrome para Android no comparte
  archivos .json, así que ahí va como .txt con el mismo contenido; si no se puede
  compartir, se descarga); y con la app instalada en Android,
  Vinnie aparece como destino de Compartir para recibir una copia (por ejemplo,
  desde WhatsApp, que no deja guardar el archivo en Descargas). En la práctica,
  compartir desde WhatsApp hacia Vinnie aún falla («no es una copia de Vinnie»);
  el camino recomendado es guardar la copia en Drive o Archivos e importarla.
- **Densidad** (23 de diciembre de 2026, spec §10.1), en Ajustes > Apariencia:
  Cómoda (por defecto) o Compacta, que reduce espacios, altura de controles y de
  filas. En pantallas táctiles los controles y las filas no bajan de 44 px.
  **Es individual por dispositivo** (decisión del usuario, 23 de diciembre de
  2026): cada dispositivo guarda la suya y la sincronización no debe compartirla,
  aunque la especificación (§10.1) pedía conservarla entre dispositivos. Lo mismo
  vale para el tema.
- **Papelera** (23 de diciembre de 2026), en Ajustes > Datos (`/ajustes/papelera`,
  sin sección propia en la navegación). Lo eliminado se puede restaurar durante 30
  días; pasado ese plazo se borra definitivamente al abrir la app (retención que
  la especificación dejaba pendiente, §8.6). También se puede eliminar
  definitivamente un elemento o vaciar la papelera, con confirmación. Un proyecto
  se restaura y se borra junto con las tareas que se eliminaron con él; una tarea
  restaurada cuyo proyecto sigue eliminado queda sin proyecto. El borrado
  definitivo es real (no deja rastro): cuando llegue la sincronización hará falta
  conservar una marca de lo borrado para que otro dispositivo no lo recupere.
- **Sin «Nueva tarea» en Ajustes** (23 de diciembre de 2026): el botón flotante no
  aparece en Ajustes porque tapaba contenido y ahí no se trabaja con tareas.
  Excepción consciente a la especificación (§5.2), que lo pide en todas las
  secciones.
- **Acerca de** (23 de diciembre de 2026): muestra la versión instalada y un botón
  «Buscar actualizaciones» que pregunta al servidor sin esperar al navegador; si
  hay una versión nueva, «Actualizar» la aplica y recarga.
- Buscar es una pantalla propia, decidida el 18 de diciembre de 2026,
  para no añadir controles a las demás vistas: busca por título y notas sin
  distinguir tildes, en todas las tareas, con filtros por estado y proyecto y
  orden por fecha, prioridad o modificación.
- Los proyectos se ordenan alfabéticamente en español: las letras con tilde van
  con su letra y los números por su valor.
- Un solo divisor en toda la app (`--divider`): 1 px apenas visible que no llega a los
  lados, a distancia equilibrada de lo que separa (26 de diciembre de 2026).
- Listas de una columna: círculo para completar, texto para abrir el detalle y
  fecha para cambiarla.
- El detalle se guarda solo y el borrador de una tarea nueva se conserva. Si se cierra
  «Añadir tarea» de un proyecto sin escribir un título, se olvida ese proyecto.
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
