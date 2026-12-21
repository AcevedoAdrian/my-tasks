# 009: Nombres únicos sin distinguir mayúsculas ni tildes

- **Fecha:** 17/12/2026
- **Estado:** aceptada

## Contexto

Proyectos, etiquetas, tipos de actor y actores no pueden tener nombres repetidos. "Área", "area" y "AREA" tienen que contar como el mismo nombre, para que un error de tipeo no cree un duplicado. `COLLATE NOCASE` y `lower()` de SQLite no alcanzan: solo convierten letras ASCII, así que dejan crear "ÁREA" y "área", y no ignoran las tildes.

## Decisión

- Cada una de esas tablas tiene, además de `name`, una columna `name_key` calculada en TypeScript: minúsculas y sin tildes ni diéresis, conservando la `ñ` ("año" y "ano" son nombres distintos).
- El índice único va sobre `name_key` (en actores, junto con `type_id`) y es parcial: `WHERE deleted_at IS NULL`.
- Antes de guardar `name` se quitan los espacios del principio y del final, y los dobles quedan en uno. Un nombre solo con espacios se rechaza.
- En pantalla se muestra siempre `name`, como quedó guardado.

## Consecuencias

- Toda escritura de `name` tiene que actualizar `name_key`, con una única función compartida y testeada, incluidos los caracteres Unicode compuestos y descompuestos.
- Los registros que inserta la migración inicial tienen que traer su `name_key` ya calculado.
- Si la regla cambia, hace falta recalcular los `name_key` existentes.
