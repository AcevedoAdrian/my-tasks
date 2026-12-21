# Estado

Última actualización: 21/12/2026

## En curso

Nada en curso. Sigue la etapa 7, respaldos, en la rama `feat/backup-ui`.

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

## Falta

Una rama por etapa, en este orden:

- [ ] 7. `feat/backup-ui`: botón "Respaldos" para exportar y restaurar
- [ ] 8. `feat/theme`: revisión visual de tema claro y oscuro
- [ ] 9. `build/rpm-package`: generar e instalar el `.rpm` en Fedora, lista de verificación y tag `v0.1.0`

El manejo de errores se hace en cada etapa.

## Problemas abiertos

- La pantalla de error de la base todavía no ofrece restaurar un respaldo. Etapa 7.
- Si falla el respaldo diario, solo se anota en la consola. Falta avisarlo en pantalla. Etapa 7.

## A definir cuando lleguemos

- El estado de carga inicial, el comportamiento al achicar la ventana y el contraste de las etiquetas en ambos temas. Etapas de interfaz.
- La lista de verificación a mano de la app instalada. Etapa 9.
