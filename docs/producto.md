# Producto

## Qué problema resuelve

Reemplaza el cuaderno donde hoy se anotan las tareas de trabajo: poder ver qué hay que hacer en cada proyecto y marcar lo que ya está hecho.

## Conceptos

```
Desarrollo                                   ← PROYECTO (project)
├── [ ] Actualizar SSL    [Web] [Seguridad]  ← TAREA    (task) con dos ETIQUETAS (tags)
├── [ ] Migrar landing    [Web]          ▾   ← TAREA    con una etiqueta y descripción
│         1. Hacer backup                    ← DESCRIPCIÓN (description)
│         2. Subir a staging
└── [ ] Pedir presupuesto                    ← TAREA    sin etiquetas
```

- Un **proyecto** tiene muchas tareas. Cada tarea pertenece a **un solo** proyecto.
- Una **tarea** tiene un título y, opcionalmente, una descripción.
- Una **etiqueta** clasifica tareas. Una tarea puede tener varias o ninguna.
- Las etiquetas son **compartidas** entre todos los proyectos: "Web" se crea una vez y se usa en cualquiera.

## Qué hace (primera versión)

### Proyectos
- Crear, renombrar y borrar.
- No puede haber dos proyectos con el mismo nombre.
- Al borrar uno con contenido se pide confirmación, indicando qué se borra: "Se van a borrar 12 tareas".
- Dentro de un proyecto, las tareas se ven en una lista, con sus etiquetas como chips de color.
- Arriba de la lista se puede filtrar por etiqueta.

### Etiquetas
- Crear, renombrar, cambiar el color y borrar. Se administran desde la barra lateral.
- No puede haber dos etiquetas con el mismo nombre, sin distinguir mayúsculas de minúsculas.
- El color se elige de una paleta fija, con colores que funcionen en tema claro y oscuro.
- Al elegir una etiqueta en la barra lateral se ven sus tareas de **todos los proyectos**, cada una indicando de qué proyecto es.
- Al borrar una se pide confirmación: "Se va a quitar de N tareas". Las tareas no se borran.

### Tareas
- Crear, editar y borrar.
- Título obligatorio. Descripción opcional, en texto simple respetando saltos de línea.
- Los títulos se pueden repetir.
- Se les pueden asignar y quitar etiquetas.
- Se ordenan por fecha de creación.
- Se pueden mover a otro proyecto. Conservan sus etiquetas.
- Se guarda la fecha de creación a modo de historial. No necesita estar siempre visible: se muestra al pasar el mouse o en el detalle.
- Quedan pendientes indefinidamente, hasta que se completan.

### Completar una tarea
- Al tildarla se muestra tachada durante unos segundos (propuesto: 5) con la opción **Deshacer**, por si fue un error. Después se oculta.
- Las completadas se ven al pie de la lista con "Mostrar completadas (N)".
- Destildarla la devuelve a pendientes.

### Borrar
- Borrar no elimina de verdad: el registro se marca como borrado (papelera). Vale para proyectos, tareas y etiquetas.
- **Completada** ("ya lo hice") y **borrada** ("no la quiero") son cosas distintas.
- La pantalla para ver y restaurar la papelera queda para más adelante.

## Interfaz

- Izquierda: proyectos y etiquetas. Derecha: las tareas de lo que esté elegido.
- Tema claro y oscuro. Por defecto sigue el del sistema.
- Al abrir la app se muestra el último proyecto en el que se estaba trabajando.

### Vista de un proyecto

```
┌─────────────────────┬────────────────────────────────────────────┐
│ Mis tareas          │  Desarrollo                        ✎  🗑   │
│                     │  Filtrar: [Todas] [Web] [Correo] [Seguridad]│
│ PROYECTOS           │                                            │
│ ▌Desarrollo      3  │  [ ] Actualizar SSL      [Web] [Seguridad] │
│  Infraestructura 5  │  [ ] Migrar landing      [Web]          ▾  │
│  Soporte         1  │  [ ] Revisar antispam    [Correo]          │
│ + Nuevo proyecto    │                                            │
│                     │  + Agregar tarea                           │
│ ETIQUETAS           │                                            │
│  ● Web              │  Mostrar completadas (4)                   │
│  ● Correo           │                                            │
│  ● Seguridad        │                                            │
│ + Nueva etiqueta    │                                            │
└─────────────────────┴────────────────────────────────────────────┘
```

### Vista de una etiqueta

```
┌─────────────────────┬────────────────────────────────────────────┐
│ Mis tareas          │  ● Web                             ✎  🗑   │
│                     │                                            │
│ PROYECTOS           │  [ ] Actualizar SSL        Desarrollo      │
│  Desarrollo      3  │  [ ] Migrar landing        Desarrollo   ▾  │
│  Infraestructura 5  │  [ ] Configurar proxy      Infraestructura │
│  Soporte         1  │                                            │
│ + Nuevo proyecto    │  Mostrar completadas (2)                   │
│                     │                                            │
│ ETIQUETAS           │                                            │
│ ▌● Web              │                                            │
│  ● Correo           │                                            │
│  ● Seguridad        │                                            │
│ + Nueva etiqueta    │                                            │
└─────────────────────┴────────────────────────────────────────────┘
```

### Estados vacíos

- Proyecto sin tareas: "Sin tareas" y la opción de agregar.
- Proyecto con todas las tareas completadas: "✓ Todo al día".
- Filtro sin resultados: "Ninguna tarea con este filtro".

### Crear y editar una tarea

Se hace en la misma pantalla, dentro de la lista, como un bloc de notas. Editar abre el mismo bloc con el contenido cargado.

```
┌──────────────────────────────────────────────┐
│ Renovar dominio                              │  ← título
│ ──────────────────────────────────────────── │
│ Avisar a administración antes del 20.        │  ← descripción (opcional)
│                                              │
│ ──────────────────────────────────────────── │
│ [Web ✕] [Seguridad ✕]  Agregar etiqueta...   │  ← etiquetas (opcional)
│                                              │
│                         Cancelar   [Guardar] │
└──────────────────────────────────────────────┘
```

| Tecla | Acción |
|---|---|
| `Enter` en el título | Guardar |
| `Tab` | Pasar al campo siguiente: título → descripción → etiquetas |
| `Enter` en la descripción | Salto de línea |
| `Enter` en etiquetas | Agregar la etiqueta escrita o sugerida. Si no existe, la crea |
| `Ctrl + Enter` | Guardar |
| `Esc` | Cancelar |

La descripción crece mientras se escribe, hasta un alto máximo; después tiene scroll. El campo de etiquetas autocompleta con las que ya existen.

## Qué NO hace (por ahora)

- No tiene usuarios ni login: es de uso personal.
- No sincroniza ni necesita internet: los datos quedan en la PC.
- No tiene tareas que se repitan.
- No tiene fechas de vencimiento: la única fecha que importa es la de creación.
- No tiene subtareas dentro de una tarea.
- No tiene bandeja de entrada: toda tarea se crea dentro de un proyecto.
