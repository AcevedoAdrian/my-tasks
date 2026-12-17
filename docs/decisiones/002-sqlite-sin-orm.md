# 002: SQLite sin ORM

- **Fecha:** 16/12/2026
- **Estado:** aceptada

## Contexto

Hay que guardar proyectos, tareas, etiquetas y actores localmente. Se evaluó usar Drizzle, con la condición de sumarlo solo si fuera necesario.

## Decisión

SQLite con `@tauri-apps/plugin-sql`, escribiendo el SQL a mano. Sin Drizzle.

## Por qué

- Son pocas tablas, con consultas simples.
- Drizzle con Tauri suma configuración.
- Escribir el SQL permite aprenderlo.

## Consecuencias

- El SQL queda encerrado en `src/data/sqlite/`.
- Las filas que devuelve la base se validan con Zod, porque no hay un ORM que las tipe.
