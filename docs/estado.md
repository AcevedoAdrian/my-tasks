# Estado

Última actualización: 23/12/2026

## En curso

Ninguna etapa en curso. La primera versión (`v0.1.0`) está terminada.

## Hecho

- [x] Definición del stack
- [x] Entorno instalado y verificado (Node, pnpm, Bun, Rust, dependencias de Tauri)
- [x] Definición de la funcionalidad de la primera versión → `producto.md`
- [x] Definición del modelo de datos → `arquitectura.md`
- [x] Definición de la interfaz → `producto.md`
- [x] Definición de convenciones y metodología → `convenciones.md`
- [x] Repositorio git creado, con ramas `main` y `dev`
- [x] Documentación inicial escrita
- [x] Cambio de modelo antes de programar: los temas pasan a ser etiquetas → `decisiones/006-etiquetas-en-lugar-de-temas.md`
- [x] Definición de la vista Todas y del proyecto por defecto → `producto.md`, `decisiones/007-proyecto-por-defecto.md`
- [x] Definición de Actores y Actuación simple → `producto.md`, `decisiones/008-actores-como-campo-propio.md`
- [x] Documentación inicial aprobada
- [x] Etapa 1: Tauri + React + Vite + Tailwind, con Oxlint, Oxfmt y Vitest. Los comandos están en el `README.md`. Se instalaron solo los paquetes que usa esta etapa; el resto se suma en la etapa que lo necesite. El ícono es provisorio (`src-tauri/icons/icon.svg`)
- [x] Revisión de la documentación frente al código y las decisiones. Pasaron `bun run check` (un test del título), `bun run build` y `cargo check --manifest-path src-tauri/Cargo.toml --locked --offline`.
- [x] Definiciones previas a la migración inicial: borrado lógico en las tablas intermedias, ubicación del SQL y nombres únicos sin mayúsculas ni tildes → `decisiones/009-nombres-unicos.md`
- [x] Revisión de la documentación con Codex, punto por punto. Las decisiones quedaron en `producto.md`, `arquitectura.md`, `convenciones.md`, `roadmap.md` y en las decisiones 002, 004, 005, 009 y 010. El SQL pasa a Rust, se suman los respaldos y cambia el orden de las etapas. Es un cambio solo de documentación.
- [x] Etapa 1 probada en WebKitGTK (21/12/2026) y llevada a `dev`.
- [x] Etapa 2: esquema inicial con sus datos (`src-tauri/migrations/001_init.sql`), conexión y migraciones desde Rust, respaldo automático, interfaces de los repositories (`src/data/repository.ts`), tipos con Zod y normalización de nombres. `bun run check` incluye ahora los controles de Rust: pasan 14 tests de TypeScript y 12 de Rust, uno de ellos sobre transacciones. En la app en modo desarrollo se comprobó que crea la base y hace el respaldo.
- [x] Etapa 3 (código): barra lateral, navegación con React Router en memoria, crear, renombrar y borrar proyectos, comandos en `src-tauri/src/projects.rs`, `src/data/tauri/` y pantalla de error si la base no abre. Pasan 25 tests de TypeScript y 21 de Rust. Probada a mano en la app (21/12/2026).
- [x] Etapa 4 (código): vista Todas y vista de proyecto, bloc para crear y editar con proyecto y A/S, aviso de cambios sin guardar, completar y borrar con Deshacer, completadas, estados vacíos, y comandos en `src-tauri/src/tasks.rs`. Pasan 55 tests de TypeScript y 30 de Rust. Probada a mano en la app (21/12/2026) y llevada a `dev`.
- [x] Etapa 5 (código): etiquetas en la barra lateral (crear, renombrar, cambiar el color y borrar), asignación desde el bloc con autocompletado, vista por etiqueta, filtro en el proyecto y comandos en `src-tauri/src/tags.rs`. La tarea y sus etiquetas se guardan en una sola transacción. La paleta tiene 8 colores (`src/features/tags/palette.ts`). Pasan 72 tests de TypeScript y 39 de Rust. Probada a mano en la app (21/12/2026) y llevada a `dev`.
- [x] Etapa 6 (código): línea "Actores" en la barra lateral, lista agrupada por tipo con buscador, vista por actor, asignación desde el bloc con el cuadro "Nuevo actor", renombrar y borrar tipos, y comandos en `src-tauri/src/actors.rs`. La tarea, sus etiquetas, sus actores y los tipos nuevos se guardan en una sola transacción. El autocompletado y el asignar/quitar pasaron a ser comunes a etiquetas y actores (`Autocomplete.tsx`, `assignments.rs`). Pasan 87 tests de TypeScript y 48 de Rust. Probada a mano en la app (21/12/2026) y llevada a `dev`.
- [x] Etapa 7 (código): botón "Respaldos" al pie de la barra lateral con **Exportar copia** y **Restaurar copia** (confirmación, copia de los datos actuales y recarga de la app), botón "Restaurar un respaldo" en la pantalla de error de la base, y aviso en pantalla si falla la copia automática del día. Comandos en `src-tauri/src/backups.rs`; `Database` ahora puede reemplazar la conexión con la app abierta. Pasan 102 tests de TypeScript y 63 de Rust. Probada a mano en la app (22/12/2026) y llevada a `dev`.
- [x] Etapa 8 (código):
  - **Guía de estilos:** se sumó como `guia-de-estilos.md` y se aplicó → `decisiones/011-guia-de-estilos.md`.
  - **Colores:** los de los dos temas tienen nombre según su uso y están en `src/styles/index.css`. No quedan grises sueltos ni variantes `dark:`.
  - **Fuentes:** Poppins y DM Sans, empaquetadas con `@fontsource`.
  - **Íconos:** de 18 px y trazo 1,75, configurados con `LucideProvider`.
  - **Barra lateral:**
    - logo provisorio;
    - Actores debajo de Etiquetas;
    - botones redondos para crear;
    - separadores.
  - **Panel principal:** flotante, con "Agregar tarea" arriba a la derecha.
  - **Lista de tareas:** control redondo para completar a la derecha, que se rellena con verde salvia y una animación de 200 ms.
  - **Bloc:** botón "Borrar" con texto.
  - **Componentes comunes nuevos:** `IconButton`, `ViewTitle`, `SidebarSection`, `Select` y `FIELD`.
  - **Valores agregados:** los que la guía no traía (seleccionado, hover, gris de los controles, botones en el tema oscuro) se calcularon para pasar el contraste. La tabla está en la guía.
  - **`producto.md`:** se actualizó con la distribución nueva.
  - **Ajustes después de mirarla en la app:**
    - títulos de las tareas más grandes y en seminegrita;
    - una línea antes de "Mostrar completadas";
    - más espacio bajo el título de la vista;
    - "Descartar" en rojo pastel para distinguirlo de "Seguir editando";
    - en el bloc, campos del mismo alto, selector de proyecto propio y nombres de los campos a la izquierda.
  - **Test inestable corregido:** el de borrar una etiqueta fallaba a veces porque leía la lista antes de que cargara.
  - **Tests:** pasan 102 de TypeScript y 63 de Rust.
  - Probada a mano en la app (22/12/2026) y llevada a `dev`.
- [x] Etapa 9 (código):
  - **Progreso general** al pie de la barra lateral, justo arriba de Respaldos: "Progreso general", el porcentaje, una barra verde salvia de 5 px que se anima en 300 ms y "N de M completadas". Sin tareas no se muestra, ni su separador.
  - **De dónde sale:** `list_projects` devuelve ahora también las completadas de cada proyecto (`completedCount`) y la barra lateral suma todo. Como los proyectos se vuelven a leer después de cada cambio, el progreso se actualiza al crear, completar, reabrir o borrar una tarea y al borrar un proyecto, sin un comando nuevo.
  - **Redondeo:** el porcentaje se redondea hacia abajo, para que 100 % sea solo cuando no queda ninguna pendiente (199 de 200 dice 99 %). Se calcula multiplicando primero, para que 29 de 100 no dé 28.
  - **Componente:** `OverallProgress` (`features/tasks/components/`), con `role="progressbar"` para los lectores de pantalla.
  - **Contraste:** el verde sobre el fondo de la barra da 3,5 en claro y 4,5 en oscuro. El fondo de la barra casi no se distingue del de la barra lateral en el tema claro (1,2), pero el avance lo muestran el verde y el texto.
  - **Documentación:** sección "Progreso general" en `producto.md` y en los diagramas; la guía ya no la marca como pendiente y suma el redondeo, los contrastes y el componente. Se corrigió en la guía una línea con dos ítems pegados.
  - **Tests:** pasan 111 de TypeScript (5 del cálculo y 4 de la barra en la app) y 63 de Rust (el de la lista de proyectos ahora controla también las completadas).
  - Probada a mano en la app (22/12/2026) y llevada a `dev`.
- [x] Carga y ventana angosta (código), antes de la etapa 10:
  - **Definiciones:** se miró cómo lo resuelve Super Productivity y se aprobó la propuesta. Quedaron en `producto.md` y en la guía (secciones 6.4, 8.3 y 16.1).
  - **Sin destello al abrir:** la ventana se crea oculta. Cuando `App` se dibuja, llama al comando `show_window` (`src-tauri/src/window.rs`) con el color de fondo de la página. Rust se lo aplica a la ventana y al webview y la muestra. Si a los 3 segundos de cargar la página no se mostró, Rust la muestra igual.
    - El primer intento solo mostraba la ventana al terminar de cargar la página, y el destello seguía: WebKitGTK pinta de blanco hasta tener el primer cuadro. Por eso ahora se le da antes el color del tema.
  - **Skeleton:** al abrir, las listas de proyectos, etiquetas y tareas muestran su forma en gris (Deep Olive al 14 % en claro y `#BCAF83` al 14 % en oscuro), con un pulso suave que respeta "menos movimiento". Al cambiar de vista no aparece, para que no parpadee (`everLoaded` en el store de tareas). Componentes `SkeletonBar`, `SidebarSkeleton` y `TaskListSkeleton`.
  - **Ventana angosta:** se mantiene el mínimo de 720×480 y la barra lateral de 240 px. Con el panel por debajo de 576 px, "Agregar tarea" queda como un botón redondo con "+" (consulta de contenedor de Tailwind en el encabezado). La lista de sugerencias ya no es más ancha que su campo.
  - **Roadmap:** se sumó como idea la barra lateral contraíble y de ancho ajustable.
  - **Tests:** pasan 116 de TypeScript (5 nuevos: el skeleton al abrir, que no vuelve al cambiar de vista, el nombre del botón "+" y el color con que se pide mostrar la ventana, con y sin fondo en la página) y 63 de Rust. Que no haya destello, el "+" y la lista de sugerencias se verifican a mano, porque los tests no dibujan la pantalla.
  - Probada a mano en la app (22/12/2026) y llevada a `dev`.

- [x] Etapa 10:
  - **RPM:** `bun run tauri build` genera `mis-tareas-0.1.0-1.x86_64.rpm`, de 5,2 MB.
  - **Menú:** aparece como "Mis tareas", con descripción, categoría y palabras de búsqueda, gracias a una plantilla propia (`src-tauri/linux/mis-tareas.desktop.hbs`).
  - **Ícono:** el azul de la etapa 1 se reemplazó por el dibujo del logo de la barra lateral. Sigue siendo provisorio.
  - **Documentación:** `verificacion.md` con la lista de verificación, instalación en el `README.md` y sección "Paquete" en `arquitectura.md`. El `README.md` ya no dice que falta exportar y restaurar.
  - **Comprobado:** la entrada del menú es válida, y el ejecutable del paquete abre y crea su base en una carpeta de datos temporal. Pasan 116 tests de TypeScript y 63 de Rust.
  - Instalada y recorrida a mano con `verificacion.md` (23/12/2026), llevada a `dev` y a `main` con el tag `v0.1.0`. La actualización sobre una versión anterior se puede probar recién con la segunda.

## Falta

Las etapas de la primera versión están completas. Lo que sigue se define a partir del uso de la app; las ideas están en `roadmap.md`.

## Problemas abiertos

- Mientras se restaura, un comando que justo se esté ejecutando puede fallar con un error de la base cerrada. Es poco probable, porque el cuadro de Respaldos no deja hacer otra cosa, y se arregla volviendo a intentar.

## A definir cuando lleguemos

- Los pendientes de la guía de estilos: logo definitivo e ícono de la app, colores propios de las etiquetas y validación del tema oscuro (sección 19 de la guía).
