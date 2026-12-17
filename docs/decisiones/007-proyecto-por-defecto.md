# 007: "Sin proyecto" como proyecto por defecto

- **Fecha:** 17/12/2026
- **Estado:** aceptada

## Contexto

Las tareas se pueden crear desde la vista "Todas", donde no hay ningún proyecto elegido, y algunas no pertenecen a ningún proyecto en particular.

## Opciones

- **Proyecto opcional (`project_id` puede ser `NULL`):** hay que contemplar el caso "sin proyecto" en cada vista y en cada consulta.
- **Un proyecto por defecto:** `project_id` sigue siendo obligatorio y todas las tareas se tratan igual. Es lo que hace Super Productivity con su "Bandeja de entrada".

## Decisión

Un proyecto por defecto llamado **Sin proyecto**. Se prefirió ese nombre a "General", "Bandeja de entrada" y "Sin clasificar": este último se confunde con no tener etiquetas.

## Consecuencias

- La migración inicial inserta este proyecto con un UUID fijo, que es como lo identifica el código. No se lo busca por nombre.
- No se puede renombrar ni borrar.
- Al borrar otro proyecto se puede elegir entre mover sus tareas a este (cambiar su `project_id`) o borrarlas también.
