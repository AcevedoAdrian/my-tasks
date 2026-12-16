# Estado

Última actualización: 16/12/2026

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

## Falta

Una rama por etapa, en este orden:

- [ ] 1. `chore/project-setup`: Tauri + React + Vite + Tailwind, con Oxlint, Oxfmt y Vitest funcionando
- [ ] 2. `feat/database-schema`: SQLite, migración inicial, interfaces de los repositories y sus tests
- [ ] 3. `feat/projects-crud`: sidebar y CRUD de proyectos, con confirmación al borrar
- [ ] 4. `feat/topics-crud`: CRUD de temas, plegado y estados vacíos
- [ ] 5. `feat/tasks-crud`: bloc para crear y editar, completar con Deshacer, mover de tema
- [ ] 6. `feat/theme`: revisión final de tema claro y oscuro, siguiendo el del sistema
- [ ] 7. `build/rpm-package`: generar e instalar el `.rpm` en Fedora, tag `v0.1.0`

## Problemas abiertos

Ninguno.

## A definir cuando lleguemos

- Segundos exactos del "Deshacer" (propuesto: 5). Etapa 5.
- Desde dónde se mueve una tarea a otro tema (menú de la tarea, arrastrando, etc.). Etapa 5.
- Si borrar un tema con tareas pide confirmación igual que un proyecto (propuesto: sí). Etapa 4.
- Cómo probar las consultas SQL en Vitest, ya que `plugin-sql` solo corre dentro de Tauri. Etapa 2.
