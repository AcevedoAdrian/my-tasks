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

- Todas las consultas normales tienen que excluir lo borrado (`deleted_at IS NULL`), incluido lo que cuelga de un proyecto o tema borrado.
- Las restricciones de nombre único tienen que ignorar los registros borrados.
- La pantalla de papelera se puede agregar después sin cambiar el modelo.
