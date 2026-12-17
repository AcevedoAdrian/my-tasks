# 008: Actores como campo propio

- **Fecha:** 17/12/2026
- **Estado:** aceptada

## Contexto

En algunas tareas hay que registrar qué áreas tienen que ver con el pedido (por ejemplo, la "Dirección de BB" que envió la nota). Pueden ser varias o ninguna, y la cantidad de áreas distintas puede crecer mucho.

## Opciones

- **Etiquetas:** no requiere nada nuevo, pero la lista de etiquetas se llena de áreas y se mezclan con clasificaciones como "Urgente".
- **Etiquetas en carpetas:** ordena la barra lateral, pero por debajo siguen siendo etiquetas y la app no sabe cuáles son áreas.
- **Campo propio:** las áreas tienen su propia lista, con su autocompletado y su vista.

## Decisión

Un campo propio llamado **Actores** (`actors` en el código). El criterio: una etiqueta sirve para **agrupar** tareas, un campo para guardar **un dato** de la tarea.

Las empresas a las que se remiten los pedidos quedan como etiquetas.

## Consecuencias

- Un actor se guarda como tipo + nombre (`Dirección · Sistemas`), en lugar de un solo texto. Permite agruparlos por tipo y reduce los duplicados por escribirlos distinto.
- Hacen falta tres tablas más: `actor_types`, `actors` y la intermedia `task_actors`.
- En la barra lateral ocupan una sola línea, sin importar cuántos actores haya.
- Acá nos apartamos de Super Productivity, que no tiene campos personalizados.
