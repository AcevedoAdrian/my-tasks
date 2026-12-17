# Arquitectura

## Stack

Versiones verificadas el 16/12/2026. Al instalar, volver a comprobar que sean las últimas.

| Tecnología | Versión | Para qué |
|---|---|---|
| Tauri (`@tauri-apps/api` / `@tauri-apps/cli`) | 2.13.0 / 2.13.1 | App de escritorio |
| `@tauri-apps/plugin-sql` | 2.7.0 | Acceso a SQLite |
| Rust | 1.100.1 | Parte nativa de Tauri |
| TypeScript | 7.0.2 | Lenguaje |
| React / React DOM | 19.3.1 | Interfaz |
| `@types/react` / `@types/react-dom` | 19.3.4 / 19.3.0 | Tipos de React |
| Vite / `@vitejs/plugin-react` | 8.4.4 / 6.3.1 | Desarrollo y build |
| Tailwind CSS / `@tailwindcss/vite` | 4.3.5 | Estilos (sin librería de componentes) |
| Zustand | 5.1.0 | Estado |
| React Router | 8.5.4 | Navegación |
| Zod | 4.6.7 | Validación de datos en runtime |
| `lucide-react` | 1.93.0 | Íconos |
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
Hoy:       Componente → Store (Zustand) → Repository → SQLite
A futuro:  Componente → Store (Zustand) → Repository → API → Base de datos
```

## Estructura de directorios

Es la estructura planificada. Actualizar este documento si cambia al implementarla.

```
mis-tareas/
├── src/                        # Frontend (React + TypeScript)
│   ├── main.tsx
│   ├── App.tsx
│   ├── router.tsx              # React Router: vistas Todas, proyecto, etiqueta y actor
│   ├── components/             # UI reutilizable: Button, Modal, Checkbox
│   ├── layouts/
│   │   └── MainLayout.tsx      # Sidebar + contenido
│   ├── features/
│   │   ├── projects/
│   │   │   ├── components/
│   │   │   ├── store.ts        # Zustand
│   │   │   ├── types.ts        # Schemas de Zod y tipos
│   │   │   └── __tests__/
│   │   ├── tasks/              # Misma forma
│   │   ├── tags/               # Misma forma
│   │   └── actors/             # Misma forma
│   ├── data/
│   │   ├── repository.ts       # Interfaz: qué se puede hacer con los datos
│   │   └── sqlite/             # Implementación con Tauri + SQLite
│   ├── styles/
│   │   └── index.css           # Tailwind
│   ├── __tests__/              # Tests de lo que no es de ninguna feature (App)
│   └── test/
│       └── setup.ts            # Configuración de Vitest
├── src-tauri/                  # Parte nativa (Rust)
│   ├── src/
│   │   ├── main.rs
│   │   └── lib.rs
│   ├── migrations/
│   │   └── 001_init.sql
│   ├── capabilities/           # Permisos de Tauri
│   ├── icons/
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
- `as_number` y `as_year` forman la Actuación simple. Están los dos o ninguno.
- `completed_at` vacío = pendiente. Con fecha = completada en ese momento.
- `deleted_at` vacío = activo. Con fecha = en la papelera.
- Quitarle una etiqueta o un actor a una tarea marca `deleted_at` en la fila de `task_tags` o `task_actors`. Volver a asignarlo limpia ese `deleted_at`, porque la fila ya existe.
- `name` guarda el nombre como se escribió y `name_key` su versión para comparar: en minúsculas y sin tildes, conservando la `ñ`. Se calcula en TypeScript. Ver `decisiones/009-nombres-unicos.md`.
- Son únicos `projects.name_key`, `tags.name_key`, `actor_types.name_key` y la combinación de `actors.type_id` + `actors.name_key`. La unicidad se aplica solo a los registros no borrados, para poder volver a usar el nombre de algo que está en la papelera.
- Los cambios de esquema se hacen con una migración nueva. Una migración ya aplicada no se edita.

## Validación

Zod define los schemas de los formularios y valida las filas que devuelve SQLite. Los tipos de TypeScript se derivan de los schemas con `z.infer`, para no escribirlos dos veces.
