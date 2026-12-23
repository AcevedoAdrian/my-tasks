# Arquitectura

## Stack

Versiones verificadas el 16/12/2026; las de los paquetes y herramientas de Rust y WebKitGTK, el 21/12/2026. Al instalar, volver a comprobar que sean las últimas.

| Tecnología | Versión | Para qué |
|---|---|---|
| Tauri (`@tauri-apps/api` / `@tauri-apps/cli`) | 2.13.0 / 2.13.1 | App de escritorio |
| Rust | 1.100.1 | Parte nativa de Tauri |
| `tauri` / `tauri-build` (crates) | 2.13.1 / 2.8.1 | Núcleo y compilación de Tauri |
| `sqlx` | 0.9.1 | Acceso a SQLite desde Rust |
| `serde` | 1.0.230 | Datos entre TypeScript y Rust |
| `tauri-plugin-dialog` | 2.9.0 | Elegir archivos al exportar y restaurar. Se usa desde Rust, sin el paquete de JavaScript ni permisos en `capabilities/` |
| WebKitGTK (`webkit2gtk4.1`) | 2.54.3 | Webview del sistema en Linux |
| rustfmt / Clippy | 1.11.0 / 0.1.100 | Formato y linter de Rust |
| TypeScript | 7.0.2 | Lenguaje |
| React / React DOM | 19.3.1 | Interfaz |
| `@types/react` / `@types/react-dom` | 19.3.4 / 19.3.0 | Tipos de React |
| Vite / `@vitejs/plugin-react` | 8.4.4 / 6.3.1 | Desarrollo y build |
| Tailwind CSS / `@tailwindcss/vite` | 4.3.5 | Estilos (sin librería de componentes) |
| Zustand | 5.1.0 | Estado |
| React Router | 8.5.5 | Navegación |
| Zod | 4.6.7 | Validación de datos en runtime |
| `lucide-react` | 1.94.0 | Íconos |
| `@fontsource/poppins` / `@fontsource-variable/dm-sans` | 5.3.1 / 5.3.1 | Fuentes de la guía de estilos, empaquetadas con la app (verificadas el 22/12/2026) |
| Vitest | 5.1.2 | Tests |
| `@testing-library/react` / `@testing-library/dom` | 16.3.3 / 10.4.2 | Tests de componentes |
| `happy-dom` | 21.0.4 | DOM simulado para los tests |
| Oxlint / `oxlint-tsgolint` | 1.98.0 / 7.0.2009 | Linter, con reglas que usan los tipos |
| Oxfmt | 0.83.0 | Formateador |
| pnpm | 12.29.0 | Gestor de paquetes |
| Bun | 1.4.5 | Correr scripts |
| Node | 26.15.0 | Runtime de Vitest |

La app terminada no corre sobre Node ni sobre Bun: el frontend corre en el webview del sistema y la parte nativa en Rust.

## Patrón

- **Feature-based:** el código se agrupa por funcionalidad (`projects`, `tasks`, `tags`, `actors`).
- **Repository pattern:** el acceso a los datos está detrás de una interfaz.

```
Hoy:       Componente → Store (Zustand) → Repository → comando de Tauri (Rust) → SQLite
A futuro:  Componente → Store (Zustand) → Repository → API → Base de datos
```

- Todo el SQL está en Rust. Ver `decisiones/002-sqlite-sin-orm.md`.
- Una interfaz de repository chica por funcionalidad. Las operaciones que tocan varias tablas son una sola función (`saveTask`, `deleteProject`) y una sola transacción.
- Las tareas viven en un solo store, sin copias en otros. Después de cada cambio se vuelven a leer la lista visible y los contadores.
- El progreso general sale de los contadores de los proyectos: `list_projects` devuelve las pendientes y las completadas de cada uno, y la barra lateral las suma (`features/tasks/progress.ts`). Así se actualiza junto con los demás contadores, sin un comando ni un store propios.
- Los tipos de actor son parte de la funcionalidad `actors`: comparten su repository y su store.
- El filtro por etiqueta de un proyecto se aplica en la pantalla, sobre las tareas ya leídas.
- El bloc abierto tiene su propio store (`features/tasks/editorStore.ts`), porque lo consultan la lista, los clicks fuera del bloc y el cierre de la app.

## Estructura de directorios

Es la estructura planificada. Actualizar este documento si cambia al implementarla.

```
mis-tareas/
├── src/                        # Frontend (React + TypeScript)
│   ├── main.tsx
│   ├── App.tsx
│   ├── router.tsx              # React Router: vistas Todas, proyecto, etiqueta y actor
│   ├── components/             # UI reutilizable: Button, IconButton, Modal, ViewTitle, SidebarSection, SidebarLink, SkeletonBar, SidebarSkeleton, Logo, NameDialog, DeleteDialog, Autocomplete, avisos de error y field.ts (campos)
│   ├── layouts/
│   │   └── MainLayout.tsx      # Sidebar + contenido
│   ├── features/
│   │   ├── projects/
│   │   │   ├── components/
│   │   │   ├── store.ts        # Zustand
│   │   │   ├── types.ts        # Schemas de Zod y tipos
│   │   │   └── __tests__/
│   │   ├── tasks/              # Misma forma, más el bloc (editorStore.ts, form.ts) y el progreso general (progress.ts)
│   │   ├── tags/               # Misma forma, más palette.ts y suggestions.ts
│   │   ├── actors/             # Misma forma, más suggestions.ts
│   │   └── backups/            # Botón y cuadro de Respaldos, y su store
│   ├── lib/
│   │   ├── names.ts            # Limpieza y comparación de nombres
│   │   ├── removal.ts          # Aviso antes de borrar una etiqueta o un actor
│   │   └── failure.ts          # Avisos de lo que falló, con "Reintentar" cuando sirve
│   ├── data/
│   │   ├── repository.ts       # Interfaces, una por funcionalidad
│   │   └── tauri/              # Implementación: llama a los comandos de Rust
│   │       ├── command.ts      # Ejecuta un comando, valida la respuesta y traduce errores
│   │       ├── names.ts        # Nombre y name_key que reciben los comandos
│   │       └── window.ts       # Mostrar, cerrar y recargar la ventana
│   ├── styles/
│   │   └── index.css           # Tailwind y los valores de la guía de estilos (colores de los dos temas, fuentes, foco)
│   ├── __tests__/              # Tests de lo que no es de ninguna feature (App)
│   └── test/
│       ├── setup.ts            # Configuración de Vitest
│       └── backend.ts          # Reemplazo en memoria de los comandos de Rust
├── src-tauri/                  # Parte nativa (Rust)
│   ├── src/
│   │   ├── main.rs
│   │   ├── lib.rs
│   │   ├── db.rs               # Conexión y migraciones
│   │   ├── db/tests.rs         # Tests de la base y los respaldos
│   │   ├── backups.rs          # Respaldos automáticos, exportar, restaurar y selectores de archivo
│   │   ├── backups/tests.rs
│   │   ├── error.rs            # Errores que los comandos devuelven al frontend
│   │   ├── window.rs           # Mostrar la ventana al arrancar, en el color del tema
│   │   ├── projects.rs         # Comandos y SQL de cada funcionalidad
│   │   ├── projects/tests.rs
│   │   ├── tasks.rs
│   │   ├── tasks/tests.rs
│   │   ├── tags.rs
│   │   ├── tags/tests.rs
│   │   ├── actors.rs           # Actores y sus tipos
│   │   ├── actors/tests.rs
│   │   ├── assignments.rs      # Asignar y quitar, común a etiquetas y actores
│   │   └── test_support.rs     # Solo para tests: carpeta temporal y datos de prueba
│   ├── migrations/
│   │   └── 001_init.sql
│   ├── capabilities/           # Permisos de Tauri
│   ├── icons/                  # Los PNG salen de icon.svg
│   ├── linux/
│   │   └── mis-tareas.desktop.hbs  # Entrada del menú que instala el RPM
│   ├── build.rs
│   ├── Cargo.toml
│   ├── Cargo.lock
│   └── tauri.conf.json
├── docs/
├── index.html
├── package.json
├── pnpm-lock.yaml
├── vite.config.ts              # Vite + Vitest
├── tsconfig.json
├── .oxlintrc.json
└── .oxfmtrc.json
```

La normalización de nombres, las fechas y la validación de formularios están en TypeScript. En `src/lib/` va solo lo que comparten varias funcionalidades.

## Modelo de datos

```
projects                  tasks                        task_tags                tags
────────────────          ──────────────────           ────────────────────     ────────────────
id          UUID  ◄────── project_id                   task_id     ──► tasks    id          UUID
name                      id            UUID           tag_id      ──► tags     name
name_key                  title                        created_at               name_key
created_at                description   opcional       updated_at               color
updated_at                as_number     opcional       deleted_at  opcional     created_at
deleted_at  opcional      as_year       opcional       PK (task_id, tag_id)     updated_at
                          completed_at  opcional                                deleted_at  opcional
                          created_at
                          updated_at
                          deleted_at    opcional


actor_types               actors                       task_actors
────────────────          ──────────────────           ────────────────────
id          UUID  ◄────── type_id                      task_id     ──► tasks
name                      id            UUID  ◄─────── actor_id
name_key                  name                         created_at
created_at                name_key                     updated_at
updated_at                created_at                   deleted_at  opcional
deleted_at  opcional      updated_at                   PK (task_id, actor_id)
                          deleted_at    opcional
```

- Toda tarea pertenece a un proyecto: `tasks.project_id` es obligatorio. Mover una tarea = cambiar su `project_id`.
- El proyecto por defecto "Sin proyecto" se inserta en la migración inicial con un UUID fijo. No se puede renombrar ni borrar.
- `task_tags` relaciona tareas con etiquetas (muchos a muchos).
- Cada actor tiene un tipo (`actors.type_id`). Los tipos iniciales (Dirección, Área, Prosecretaría) se insertan en la migración inicial.
- `task_actors` relaciona tareas con actores (muchos a muchos).
- `as_number` y `as_year` forman la Actuación simple: dos enteros, el número entre 1 y 9999999999 y el año entre 2000 y el actual (el límite superior lo controla la app, no la base). Están los dos o ninguno. Varias tareas pueden repetirlos.
- `completed_at` vacío = pendiente. Con fecha = completada en ese momento.
- `deleted_at` vacío = activo. Con fecha = en la papelera.
- Quitarle una etiqueta o un actor a una tarea marca `deleted_at` en la fila de `task_tags` o `task_actors`. Volver a asignarlo limpia ese `deleted_at`, porque la fila ya existe.
- `name` guarda el nombre como se escribió y `name_key` su versión para comparar: en minúsculas y sin tildes, conservando la `ñ`. Se calcula en TypeScript. Ver `decisiones/009-nombres-unicos.md`.
- Son únicos `projects.name_key`, `tags.name_key`, `actor_types.name_key` y la combinación de `actors.type_id` + `actors.name_key`. La unicidad se aplica solo a los registros no borrados, para poder volver a usar el nombre de algo que está en la papelera.
- Los cambios de esquema se hacen con una migración nueva. Una migración ya aplicada no se edita.

### Cómo se guarda cada dato

| Dato | Formato |
|---|---|
| ID | Texto en formato UUID |
| Fechas | Texto en UTC con milisegundos (`2026-12-21T14:30:00.000Z`). En pantalla, hora local |
| Título | Obligatorio, no puede ser solo espacios |
| Descripción | Vacía o solo con espacios se guarda como `NULL` |
| Nombres | Sin espacios al principio ni al final, y sin espacios dobles |
| Color | Nombre de un color de la paleta (`blue`), no el código |

### Reglas e índices

- La base controla las claves foráneas (activadas en cada conexión), las asignaciones repetidas, los nombres únicos y que la A/S esté completa o vacía.
- Rust controla, dentro de la transacción, que no se use un proyecto o un tipo borrado y que "Sin proyecto" no se modifique.
- Cada operación usa una única fecha y hora para todo lo que modifica. Así, un proyecto y las tareas borradas con él comparten `deleted_at`.
- Dos tareas con la misma fecha se ordenan por ID.
- Índices: tareas por proyecto, por etiqueta y por actor. Los demás se agregan según las consultas reales.

## Arranque

- La ventana se crea oculta (`"visible": false` en `tauri.conf.json`). `App` la muestra al dibujarse con el comando `show_window` (`src-tauri/src/window.rs`), al que le pasa el color de fondo calculado de la página. Rust aplica ese color a la ventana y al webview antes de mostrarla: es el que WebKitGTK pinta hasta tener el primer cuadro, y sin él es blanco. Como el color sale del CSS, siempre coincide con el tema que eligió el webview.
- Si la interfaz no la muestra, por ejemplo por un error al cargar, Rust la muestra igual 3 segundos después de que terminó de cargar la página (`on_page_load`). Así la app nunca queda abierta e invisible.
- `show_window` es un comando propio, así que no hace falta darle permisos de ventana al frontend en `capabilities/`.
- Mientras los stores no tienen datos, las listas muestran su skeleton: los de proyectos y etiquetas usan su `loaded`, y la lista de tareas usa `everLoaded`, que no vuelve a `false` al cambiar de vista. Así el skeleton aparece solo al abrir la app.

## Paquete

- `bun run tauri build` genera solo el RPM (`bundle.targets` en `tauri.conf.json`).
- La entrada del menú tiene su propia plantilla (`src-tauri/linux/mis-tareas.desktop.hbs`), porque la de Tauri usa `productName` como nombre. `productName` queda en `mis-tareas`: de ahí salen el nombre del paquete y el del ejecutable.
- Los PNG del ícono se generan con `bun run tauri icon src-tauri/icons/icon.svg -o <carpeta temporal>`. Se copian solo los cuatro que usa `tauri.conf.json`.

## Datos y respaldos

| Qué | Dónde o cómo |
|---|---|
| Base de datos | `~/.local/share/com.mistareas.desktop/mis-tareas.db` |
| Base de desarrollo | `mis-tareas-dev.db`, en la misma carpeta |
| Respaldos automáticos | `backups/` en la misma carpeta (`backups-dev/` en desarrollo): uno por día al abrir y uno antes de cada migración. Se conservan los últimos 7 |

- Actualizar el RPM no toca la base, porque está en la carpeta personal.
- `Database` guarda la conexión detrás de un `RwLock`, porque restaurar reemplaza el archivo con la app abierta. Los comandos piden una copia de la conexión en cada llamada (`database.pool()`).
- Restaurar: copia el archivo elegido a `<base>.restoring`, lo abre y le aplica las migraciones (así se comprueba que no está dañado, que es de esta app y que no es de una versión más nueva), guarda los datos actuales (con el prefijo `<nombre>-before-restore`, que no se mezcla con las copias diarias; si la base no abre, copia el archivo tal cual), cierra la conexión, borra `-wal` y `-shm`, reemplaza el archivo y vuelve a abrir. Si algo falla antes del reemplazo, no cambia nada.
- Si falla la copia diaria, la app abre y el motivo queda en `Database` (comando `automatic_backup_failure`) para mostrarlo en pantalla.
- La base se crea solo si no existe. Si existe y no se puede abrir, se muestra el error y nunca se crea una vacía encima.
- Si falla una migración, se deshace, se muestra el error y la app no sigue.

## Validación

Zod define los schemas de los formularios y valida lo que devuelven los comandos de Rust. Los tipos de TypeScript se derivan de los schemas con `z.infer`, para no escribirlos dos veces. Rust y la base vuelven a controlar las reglas críticas.
