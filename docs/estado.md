# Estado

Última actualización: 21/12/2026

## En curso

Etapa 1, proyecto base, en la rama `chore/project-setup`. La pantalla actual solo muestra «Mis tareas». Queda probarla en WebKitGTK antes de llevarla a `dev`.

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

## Falta

Una rama por etapa, en este orden:

- [ ] 2. `feat/database-schema`: SQLite en Rust, migración inicial, transacciones, respaldo automático, interfaces de los repositories y sus tests
- [ ] 3. `feat/projects-crud`: barra lateral, navegación y proyectos, con "Sin proyecto" y el borrado de proyectos
- [ ] 4. `feat/tasks-crud`: vista Todas, bloc con selector de proyecto y A/S, completar, mover y borrar, estados vacíos. Acá se completa y se prueba mover o borrar las tareas de un proyecto
- [ ] 5. `feat/tags`: etiquetas con color, asignación, filtro en el proyecto y vista por etiqueta
- [ ] 6. `feat/actors`: actores en la tarea, tipos, lista agrupada con buscador y vista por actor
- [ ] 7. `feat/backup-ui`: botón "Respaldos" para exportar y restaurar
- [ ] 8. `feat/theme`: revisión visual de tema claro y oscuro
- [ ] 9. `build/rpm-package`: generar e instalar el `.rpm` en Fedora, lista de verificación y tag `v0.1.0`

El manejo de errores se hace en cada etapa.

## A verificar

Al comienzo de la etapa 2:

- Que un error a mitad de una operación deshaga todo, con un test.
- Sumar `cargo fmt`, Clippy y `cargo test` a `bun run check`.

## A definir cuando lleguemos

- Los colores de la paleta de etiquetas. Etapa 5.
- El estado de carga inicial, el comportamiento al achicar la ventana y el contraste de las etiquetas en ambos temas. Etapas de interfaz.
- La lista de verificación a mano de la app instalada. Etapa 9.
