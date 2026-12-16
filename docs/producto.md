# Producto

## Qué problema resuelve

Reemplaza el cuaderno donde hoy se anotan las tareas de trabajo: poder ver qué hay que hacer en cada proyecto y marcar lo que ya está hecho.

## Conceptos

```
Desarrollo                              ← PROYECTO (project)
└── Web                   2 pendientes  ← TEMA     (topic)
    ├── [ ] Actualizar SSL              ← TAREA    (task, solo con título)
    └── [ ] Migrar landing          ▾   ← TAREA    (task, con descripción)
          1. Hacer backup               ← DESCRIPCIÓN (description)
          2. Subir a staging
```

- Un **proyecto** tiene muchos temas.
- Un **tema** tiene muchas tareas.
- Una **tarea** tiene un título y, opcionalmente, una descripción.

## Qué hace (primera versión)

### Proyectos
- Crear, renombrar y borrar.
- No puede haber dos proyectos con el mismo nombre.
- Al borrar uno con contenido se pide confirmación, indicando qué se borra: "Se van a borrar 3 temas y 12 tareas".

### Temas
- Crear, renombrar, borrar, plegar y desplegar.
- No puede haber dos temas con el mismo nombre dentro de un proyecto. Sí en proyectos distintos.
- Un tema **nunca desaparece solo**:
  - Con pendientes: muestra las tareas y "N pendientes".
  - Con todas completadas: muestra "✓ Todo al día".
  - Sin tareas: muestra "Sin tareas" y la opción de agregar.

### Tareas
- Crear, editar y borrar.
- Título obligatorio. Descripción opcional, en texto simple respetando saltos de línea.
- Los títulos se pueden repetir.
- Se ordenan por fecha de creación.
- Se pueden mover a otro tema.
- Se guarda la fecha de creación a modo de historial. No necesita estar siempre visible: se muestra al pasar el mouse o en el detalle.
- Quedan pendientes indefinidamente, hasta que se completan.

### Completar una tarea
- Al tildarla se muestra tachada durante unos segundos (propuesto: 5) con la opción **Deshacer**, por si fue un error. Después se oculta.
- Las completadas se ven en su tema con "Mostrar completadas (N)".
- Destildarla la devuelve a pendientes.

### Borrar
- Borrar no elimina de verdad: el registro se marca como borrado (papelera).
- **Completada** ("ya lo hice") y **borrada** ("no la quiero") son cosas distintas.
- La pantalla para ver y restaurar la papelera queda para más adelante.

## Interfaz

```
┌─────────────────────┬──────────────────────────────────────┐
│ Mis tareas          │  Desarrollo                  ✎  🗑   │
│                     │                                      │
│ PROYECTOS           │  ▼ Web                  2 pendientes │
│                     │     [ ] Actualizar SSL               │
│ ▌Desarrollo      3  │     [ ] Migrar landing            ▾  │
│  Infraestructura 5  │     + Agregar tarea                  │
│  Soporte         1  │     Mostrar completadas (4)          │
│                     │                                      │
│                     │  ▼ Correo               1 pendiente  │
│                     │     [ ] Revisar antispam             │
│                     │     + Agregar tarea                  │
│                     │                                      │
│ + Nuevo proyecto    │  + Nuevo tema                        │
└─────────────────────┴──────────────────────────────────────┘
```

- Izquierda: lista de proyectos. Derecha: temas y tareas del proyecto elegido.
- Tema claro y oscuro. Por defecto sigue el del sistema.
- Al abrir la app se muestra el último proyecto en el que se estaba trabajando.

### Crear y editar una tarea

Se hace en la misma pantalla, dentro del tema, como un bloc de notas. Editar abre el mismo bloc con el contenido cargado.

```
┌──────────────────────────────────────────────┐
│ Renovar dominio                              │  ← título
│ ──────────────────────────────────────────── │
│ Avisar a administración antes del 20.        │  ← descripción (opcional)
│                                              │
│                         Cancelar   [Guardar] │
└──────────────────────────────────────────────┘
```

| Tecla | Acción |
|---|---|
| `Enter` en el título | Guardar |
| `Tab` en el título | Pasar a la descripción |
| `Enter` en la descripción | Salto de línea |
| `Ctrl + Enter` | Guardar |
| `Esc` | Cancelar |

La descripción crece mientras se escribe, hasta un alto máximo; después tiene scroll.

## Qué NO hace (por ahora)

- No tiene usuarios ni login: es de uso personal.
- No sincroniza ni necesita internet: los datos quedan en la PC.
- No tiene tareas que se repitan.
- No tiene fechas de vencimiento: la única fecha que importa es la de creación.
- No tiene subtareas dentro de una tarea: son tres niveles y nada más.
