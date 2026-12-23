# Lista de verificación

Se recorre a mano con el RPM instalado, antes de poner el tag de una versión. Cubre lo que los tests no pueden comprobar.

La app instalada usa su propia base (`mis-tareas.db`), separada de la de desarrollo.

## Instalación

- [X] El RPM se instala sin errores de dependencias (comandos en el `README.md`).
- [X] En el menú aparece como "Mis tareas", con el ícono del cuaderno, y se encuentra buscando "tareas".
- [X] Al abrirla, la barra de tareas muestra ese mismo ícono.

## Apertura y ventana

Repetir en tema claro y en oscuro:

- [X] Abre sin destello blanco.
- [X] Con la ventana en 720×480, no se corta ni se superpone nada, y "Agregar tarea" queda como un botón redondo con "+".
- [X] Los textos, los botones y las etiquetas se leen bien.

## Uso

- [X] Crear un proyecto, una etiqueta y una tarea con etiqueta, actor, A/S y descripción.
- [X] Editar la tarea y moverla a otro proyecto.
- [X] Completarla y ver que cambian los contadores y el progreso general.
- [X] Borrarla y recuperarla con Deshacer.
- [X] Cerrar con cambios sin guardar en el bloc: avisa antes de cerrar.
- [X] Cerrar y volver a abrir: los datos siguen ahí.

## Respaldos

- [X] En `~/.local/share/com.mistareas.desktop/backups/` hay una copia del día, después de abrir la app por segunda vez.
- [X] Exportar una copia, cambiar algo y restaurarla: vuelven los datos exportados.

## Actualización

Desde la segunda versión:

- [ ] Instalar el RPM nuevo sobre el anterior conserva los datos.
