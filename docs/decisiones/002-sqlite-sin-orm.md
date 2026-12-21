# 002: SQLite sin ORM, con el SQL en Rust

- **Fecha:** 21/12/2026
- **Estado:** aceptada

## Contexto

Hay que guardar proyectos, tareas, etiquetas y actores localmente. Varias acciones hacen más de un cambio (guardar una tarea con sus etiquetas, borrar un proyecto con sus tareas) y tienen que aplicarse enteras o no aplicarse.

## Decisión

SQLite con `sqlx` desde Rust, escribiendo el SQL a mano. Sin ORM. TypeScript llama a comandos de Tauri y no ejecuta SQL.

## Por qué

- `@tauri-apps/plugin-sql` usa un pool de conexiones, así que desde TypeScript no se puede garantizar una transacción.
- En Rust, cada operación puede usar una transacción, y todo el SQL queda en un solo lugar.
- Los tests usan el mismo motor que la app.
- Son pocas tablas, con consultas simples: un ORM no aporta.
- Escribir el SQL permite aprenderlo.

## Consecuencias

- Las consultas van en `src-tauri/src/` y las migraciones en `src-tauri/migrations/`. Las migraciones se ejecutan desde Rust.
- Hay más código Rust: un comando por cada operación de los repositories.
- Los datos que devuelven los comandos se validan con Zod.
- Se suman las dependencias `sqlx` y `serde`.
