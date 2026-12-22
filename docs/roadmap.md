# Roadmap

Cosas que queremos o podríamos querer **después** de la primera versión. Nada de esto se implementa hasta que se decida.

## Acordado para más adelante

- [ ] Prioridad de las tareas, con color
- [ ] Estado de las tareas (por ejemplo, "En espera"), además de pendiente y completada
- [ ] Pantalla de papelera: ver y restaurar lo borrado
- [ ] Markdown en la descripción (probablemente requiera un paquete, consultar)
- [ ] Versión con backend
- [ ] Versión web, reutilizando el frontend

## Ideas sin decidir

- [ ] Reordenar tareas arrastrándolas
- [ ] Ver la tarea en un panel a la derecha, como Super Productivity, en lugar del bloc en la lista
- [ ] Barra lateral que se contrae a solo íconos y a la que se le cambia el ancho arrastrando, como Super Productivity
- [ ] Escribir `#etiqueta` en el título para asignarla
- [ ] Agrupar las tareas de un proyecto por etiqueta, como opción de vista
- [ ] Vista "Hoy"
- [ ] Tareas que se repiten
- [ ] Búsqueda general de tareas (por texto y por A/S) y filtros avanzados
- [ ] Sincronizar datos entre dispositivos
- [ ] Recordatorios
- [ ] Estadísticas de cumplimiento

## Notas para el backend

- Los IDs ya son UUID, para que no choquen al sincronizar.
- `updated_at` permite saber qué versión de un registro es la más nueva.
- `deleted_at` permite sincronizar los borrados.
- El cambio debería concentrarse en `src/data/`: una implementación nueva del repository que hable con la API.
- Los schemas de Zod se pueden compartir entre frontend y backend.
