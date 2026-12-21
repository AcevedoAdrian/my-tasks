# 004: Feature-based + Repository pattern

- **Fecha:** 21/12/2026
- **Estado:** aceptada

## Contexto

El código tiene que ser fácil de entender y de modificar, y a futuro va a haber una versión con backend.

## Decisión

Agrupar el código por funcionalidad y poner el acceso a los datos detrás de interfaces (repositories), una chica por funcionalidad.

## Consecuencias

- Todo lo relacionado con tareas se encuentra en `features/tasks/`, y su SQL en `src-tauri/src/tasks.rs`.
- La implementación actual de los repositories está en `src/data/tauri/` y llama a los comandos de Rust.
- Pasar a una API debería implicar escribir otra implementación en `src/data/`, sin reescribir los componentes.
- Hay una capa más que si los componentes pidieran los datos directamente.
