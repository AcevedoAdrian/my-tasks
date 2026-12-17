# 006: Etiquetas en lugar de temas

- **Fecha:** 17/12/2026
- **Estado:** aceptada

## Contexto

La primera definición tenía tres niveles fijos: proyecto > tema > tarea, con cada tarea dentro de un solo tema. Antes de empezar a programar se revisaron aplicaciones similares ([Super Productivity](https://super-productivity.com/), [TickTick](https://ticktick.com/), [Things](https://culturedcode.com/things/)). El modelo preferido fue el de Super Productivity: el proyecto es el contenedor y las etiquetas clasifican.

## Opciones

- **Temas como contenedores:** simple, pero una tarea no puede ser a la vez de "Web" y de "Seguridad".
- **Etiquetas por proyecto:** permite varias por tarea, pero no se pueden ver juntas las tareas de "Web" de distintos proyectos.
- **Etiquetas globales:** permite varias por tarea y una vista por etiqueta que cruza todos los proyectos.

## Decisión

Etiquetas globales. Los temas dejan de existir: cada tarea pertenece a un proyecto y tiene cero o más etiquetas.

## Consecuencias

- Hace falta una tabla intermedia, `task_tags`, para la relación muchos a muchos.
- Dentro de un proyecto las tareas se ven en una lista con filtro, en lugar de agrupadas.
- Hay una vista nueva: las tareas de una etiqueta en todos los proyectos.
- Una misma tarea puede aparecer en varias vistas, así que completarla o editarla se tiene que reflejar en todas.
