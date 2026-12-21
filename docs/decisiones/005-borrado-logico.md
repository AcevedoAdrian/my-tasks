# 005: Borrado lógico y UUID

- **Fecha:** 16/12/2026
- **Estado:** aceptada

## Contexto

Se quiere poder recuperar algo borrado por error, y a futuro sincronizar con un backend.

## Decisión

- Borrar marca el registro con `deleted_at` en lugar de eliminarlo.
- Los IDs son UUID en lugar de autoincrementales.
- Todas las tablas tienen `updated_at`.

## Consecuencias

- Todas las consultas normales tienen que excluir lo borrado (`deleted_at IS NULL`), incluidas las tareas de un proyecto borrado.
- Una etiqueta o un actor borrados no se muestran en las tareas. Sus filas en `task_tags` y `task_actors` se conservan, para poder restaurarlos con sus asignaciones.
- Las tablas intermedias también tienen `deleted_at`: quitarle una etiqueta o un actor a una tarea marca la asignación como borrada. Es distinto de borrar la etiqueta o el actor, que no toca sus asignaciones.
- Las restricciones de nombre único tienen que ignorar los registros borrados.
- Cada operación usa una única fecha y hora para todo lo que modifica. Así se sabe qué tareas se borraron junto con un proyecto, sin columnas nuevas. Las tareas que se dejaron sin proyecto no conservan de dónde venían.
- Restaurar un nombre ya reutilizado, o una tarea de un proyecto borrado, se decide al hacer la papelera.
- La pantalla de papelera se puede agregar después sin cambiar el modelo.
