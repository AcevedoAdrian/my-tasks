# Estado

Última actualización: 17/12/2026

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

## Falta

Una rama por etapa, en este orden:

- [ ] 2. `feat/database-schema`: SQLite, migración inicial, interfaces de los repositories y sus tests
- [ ] 3. `feat/projects-crud`: sidebar y CRUD de proyectos, con el proyecto por defecto "Sin proyecto" y la opción de mover o borrar sus tareas al borrar un proyecto
- [ ] 4. `feat/tags`: CRUD de etiquetas con color, filtro en el proyecto y vista por etiqueta
- [ ] 5. `feat/tasks-crud`: vista Todas, bloc para crear y editar con selector de proyecto y campo A/S, completar con Deshacer, mover de proyecto, estados vacíos
- [ ] 6. `feat/actors`: campo Actores en la tarea, tipos de actor, lista agrupada por tipo con buscador y vista por actor
- [ ] 7. `feat/theme`: revisión final de tema claro y oscuro, siguiendo el del sistema
- [ ] 8. `build/rpm-package`: generar e instalar el `.rpm` en Fedora, tag `v0.1.0`

## Problemas abiertos

A verificar al comienzo de la etapa 2:

- `plugin-sql` usa un pool de conexiones, así que puede que un `BEGIN`/`COMMIT` enviado desde TypeScript no garantice una transacción. Comprobarlo antes de diseñar los repositories: borrar un proyecto mueve o borra varias tareas y no puede quedar a medias.

## A definir cuando lleguemos

- Segundos exactos del "Deshacer" (propuesto: 5). Etapa 5.
- Desde dónde se mueve una tarea a otro proyecto (menú de la tarea, arrastrando, etc.). Etapa 5.
- Los colores de la paleta de etiquetas. Etapa 4.
- El campo de etiquetas del bloc depende de la etapa 4 y el bloc se hace en la 5: revisar si conviene invertir esas dos etapas. Antes de la etapa 4.
- Probar la migración y las consultas reales con `node:sqlite` en Vitest y verificar por separado la integración con `plugin-sql` en Tauri. Etapa 2.
- Al borrar un proyecto, precisar qué tareas se cuentan y se mueven o borran cuando hay completadas y otras ya en la papelera. Etapa 3.
- Definir qué se precarga al crear desde una etiqueta, un actor o un filtro y cómo se guarda una A/S sin número cuando el año viene precargado. Etapas 5 y 6.
- Evaluar cómo recuperar una tarea borrada por error y cómo respaldar y restaurar los datos locales antes de reemplazar el cuaderno. La pantalla de papelera sigue en el roadmap.
