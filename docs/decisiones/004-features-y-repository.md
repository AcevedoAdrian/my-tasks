# 004: Feature-based + Repository pattern

- **Fecha:** 16/12/2026
- **Estado:** aceptada

## Contexto

El código tiene que ser fácil de entender y de modificar, y a futuro va a haber una versión con backend.

## Decisión

Agrupar el código por funcionalidad y poner el acceso a los datos detrás de interfaces (repositories).

## Consecuencias

- Todo lo relacionado con tareas se encuentra en `features/tasks/`.
- Pasar de SQLite a una API debería implicar escribir otra implementación en `src/data/`, sin reescribir los componentes.
- Hay una capa más que si los componentes consultaran SQLite directamente.
