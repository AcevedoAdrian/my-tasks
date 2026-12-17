# Estado

Última actualización: 17/12/2026

## En curso

Revisión de la documentación inicial, en la rama `docs/initial-documentation`. **No se empieza con el código hasta que esté aprobada.**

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

## Falta

Una rama por etapa, en este orden:

- [ ] 1. `chore/project-setup`: Tauri + React + Vite + Tailwind, con Oxlint, Oxfmt y Vitest funcionando
- [ ] 2. `feat/database-schema`: SQLite, migración inicial, interfaces de los repositories y sus tests
- [ ] 3. `feat/projects-crud`: sidebar y CRUD de proyectos, con el proyecto por defecto "Sin proyecto" y la opción de mover o borrar sus tareas al borrar un proyecto
- [ ] 4. `feat/tags`: CRUD de etiquetas con color, filtro en el proyecto y vista por etiqueta
- [ ] 5. `feat/tasks-crud`: vista Todas, bloc para crear y editar con selector de proyecto y campo A/S, completar con Deshacer, mover de proyecto, estados vacíos
- [ ] 6. `feat/actors`: campo Actores en la tarea, lista con buscador y vista por actor
- [ ] 7. `feat/theme`: revisión final de tema claro y oscuro, siguiendo el del sistema
- [ ] 8. `build/rpm-package`: generar e instalar el `.rpm` en Fedora, tag `v0.1.0`

## Problemas abiertos

Ninguno.

## A definir cuando lleguemos

- Segundos exactos del "Deshacer" (propuesto: 5). Etapa 5.
- Desde dónde se mueve una tarea a otro proyecto (menú de la tarea, arrastrando, etc.). Etapa 5.
- Cómo se "entra" a una tarea para ver la A/S y los actores (click en la tarea, abrir el bloc, un detalle aparte). Etapa 5.
- Los colores de la paleta de etiquetas. Etapa 4.
- El campo de etiquetas del bloc depende de la etapa 4 y el bloc se hace en la 5: revisar si conviene invertir esas dos etapas. Antes de la etapa 4.
- Cómo probar las consultas SQL en Vitest, ya que `plugin-sql` solo corre dentro de Tauri. Etapa 2.
