# Producto

## Qué problema resuelve

Reemplaza el cuaderno donde hoy se anotan las tareas de trabajo: poder ver qué hay que hacer en cada proyecto y marcar lo que ya está hecho.

## App de referencia

[Super Productivity](https://super-productivity.com/). Antes de definir una funcionalidad o una pantalla nueva, conviene ver cómo lo resuelve ella.

## Conceptos

```
Desarrollo                                   ← PROYECTO (project)
├── [ ] Actualizar SSL    [Web] [Seguridad]  ← TAREA    (task) con dos ETIQUETAS (tags)
├── [ ] Migrar landing    [Web]          ▾   ← TAREA    con una etiqueta y descripción
│         1. Hacer backup                    ← DESCRIPCIÓN (description)
│         2. Subir a staging
└── [ ] Pedir presupuesto                    ← TAREA    sin etiquetas
```

- Un **proyecto** tiene muchas tareas. Cada tarea pertenece a **un solo** proyecto. Si no se elige ninguno, va a **Sin proyecto**.
- Una **tarea** tiene un título y, opcionalmente, una descripción.
- Una **etiqueta** clasifica tareas. Una tarea puede tener varias o ninguna.
- Un **actor** es una dirección, área, prosecretaría, etc. que tiene que ver con la tarea. Tiene un **tipo** y un **nombre**: `Dirección · Sistemas`. Una tarea puede tener varios o ninguno.
- Una tarea puede tener el número de **Actuación simple (A/S)** de la nota que la originó, con formato `número/año`.
- Las etiquetas son **compartidas** entre todos los proyectos: "Web" se crea una vez y se usa en cualquiera.

## Qué hace (primera versión)

### Proyectos
- Crear, renombrar y borrar.
- No puede haber dos proyectos con el mismo nombre, sin distinguir mayúsculas ni tildes.
- **Sin proyecto** es el proyecto por defecto, equivalente a la "Bandeja de entrada" de Super Productivity:
  - Existe siempre: se crea solo la primera vez que se abre la app.
  - Está fijo arriba de la lista de proyectos.
  - No se puede renombrar ni borrar.
- Al borrar un proyecto que tiene tareas se indica cuántas tiene y se elige qué hacer con ellas: **dejarlas sin proyecto** o **borrarlas también**.

```
┌────────────────────────────────────────┐
│ Borrar "Soporte"                       │
│                                        │
│ Este proyecto tiene 12 tareas.         │
│                                        │
│ (•) Dejarlas sin proyecto              │
│ ( ) Borrarlas también                  │
│                                        │
│                  Cancelar   [Borrar]   │
└────────────────────────────────────────┘
```

### Etiquetas
- Crear, renombrar, cambiar el color y borrar. Se administran desde la barra lateral.
- No puede haber dos etiquetas con el mismo nombre, sin distinguir mayúsculas ni tildes: "Área", "area" y "AREA" son la misma. La `ñ` sí se distingue de la `n`.
- El color se elige de una paleta fija, con colores que funcionen en tema claro y oscuro.
- Al elegir una etiqueta en la barra lateral se ven sus tareas de **todos los proyectos**.
- Al borrar una se pide confirmación: "Se va a quitar de N tareas". Las tareas no se borran.

### Actores
- Guardan qué direcciones, áreas, prosecretarías, etc. tienen que ver con la tarea. Son un campo propio, separado de las etiquetas, para que no llenen la lista de etiquetas.
- Cada actor tiene un **tipo**, que se elige de una lista, y un **nombre**.
- La app viene con los tipos **Dirección**, **Área** y **Prosecretaría**. Se pueden agregar otros (Secretaría, Departamento, etc.).
- Son compartidos entre todos los proyectos y no tienen color.
- No puede haber dos actores con el mismo tipo y nombre, sin distinguir mayúsculas ni tildes. Sí "Dirección · Compras" y "Área · Compras".
- Se crean desde el bloc de la tarea: el campo autocompleta con los que ya existen y, si no está, ofrece crearlo pidiendo tipo y nombre. Se pueden editar y borrar.
- Al borrar uno se pide confirmación: "Se va a quitar de N tareas". Las tareas no se borran.
- En la barra lateral ocupan **una sola línea**, "Actores", que abre la lista agrupada por tipo y con un buscador. Al elegir uno se ven sus tareas de todos los proyectos.
- Las empresas a las que se remite un pedido **no** son actores: se cargan como etiquetas.

```
👥 Actores          Buscar...

▼ Dirección
    Sistemas           4
    Personal           2
▼ Área
    Compras            7
▼ Prosecretaría
    Legislativa        1
```

Al crear uno que no existe:

```
┌─────────────────────────────┐
│ Nuevo actor                 │
│                             │
│ Tipo    [ Prosecretaría ▾ ] │
│ Nombre  [ Legislativa     ] │
│                             │
│          Cancelar   [Crear] │
└─────────────────────────────┘
```

### Actuación simple (A/S)
- Campo opcional de la tarea: número y año, por separado. El año viene cargado con el actual.
- Una tarea tiene como máximo una A/S.
- **No se muestra en los listados**, solo al entrar a la tarea.

### Tareas
- Crear, editar y borrar. Se pueden crear desde cualquier vista, eligiendo el proyecto.
- Título obligatorio. Descripción opcional, en texto simple respetando saltos de línea.
- Los títulos se pueden repetir.
- Se les pueden asignar y quitar etiquetas.
- Se ordenan por fecha de creación, **la más nueva arriba**.
- Se pueden mover a otro proyecto. Conservan sus etiquetas.
- Se guarda la fecha de creación a modo de historial. No necesita estar siempre visible: se muestra al pasar el mouse o en el detalle.
- Quedan pendientes indefinidamente, hasta que se completan.

### Completar una tarea
- Al tildarla se muestra tachada durante unos segundos (propuesto: 5) con la opción **Deshacer**, por si fue un error. Después se oculta.
- Las completadas se ven al pie de la lista con "Mostrar completadas (N)".
- Destildarla la devuelve a pendientes.

### Borrar
- Borrar no elimina de verdad: el registro se marca como borrado (papelera). Vale para proyectos, tareas, etiquetas y actores.
- **Completada** ("ya lo hice") y **borrada** ("no la quiero") son cosas distintas.
- La pantalla para ver y restaurar la papelera queda para más adelante.

## Interfaz

- Izquierda: la vista **Todas**, **Actores**, los proyectos y las etiquetas. Derecha: las tareas de lo que esté elegido.
- Tema claro y oscuro. Por defecto sigue el del sistema.
- La app abre siempre en **Todas**.

### Cómo se muestra cada tarea

Los actores tienen la misma vista que una etiqueta. La A/S no aparece en ningún listado.

| Vista | Línea 1 | Línea 2 | Línea 3 |
|---|---|---|---|
| Todas | Título | Proyecto | Etiquetas |
| Una etiqueta o un actor | Título | Proyecto | Etiquetas |
| Un proyecto | Título | Etiquetas | |

Si la tarea no tiene etiquetas, esa línea no aparece. El `▾` despliega la descripción y solo aparece si la tarea tiene una.

### Vista Todas (pantalla principal)

Todas las tareas, independientemente del proyecto y de las etiquetas.

```
┌─────────────────────┬────────────────────────────────────────┐
│ Mis tareas          │  Todas las tareas                      │
│                     │                                        │
│ ▌Todas         11   │  + Agregar tarea                       │
│  👥 Actores         │                                        │
│                     │                                        │
│ PROYECTOS           │  [ ] Llamar al proveedor               │
│  📥 Sin proyecto  2 │      📥 Sin proyecto                   │
│  ────────────────   │  ────────────────────────────────────  │
│  📁 Desarrollo    3 │  [ ] Revisar antispam                  │
│  📁 Infraestruct. 5 │      📁 Desarrollo                     │
│  📁 Soporte       1 │      [Correo]                          │
│ + Nuevo proyecto    │  ────────────────────────────────────  │
│                     │  [ ] Configurar proxy               ▾  │
│ ETIQUETAS           │      📁 Infraestructura                │
│  ● Web              │      [Web] [Seguridad]                 │
│  ● Correo           │                                        │
│  ● Seguridad        │  Mostrar completadas (12)              │
│ + Nueva etiqueta    │                                        │
└─────────────────────┴────────────────────────────────────────┘
```

### Vista de un proyecto

No repite el nombre del proyecto en cada tarea. Arriba se puede filtrar por etiqueta.

```
┌─────────────────────┬────────────────────────────────────────┐
│ Mis tareas          │  📁 Desarrollo                  ✎  🗑  │
│                     │  Filtrar: [Todas] [Web] [Correo]       │
│  Todas         11   │                                        │
│  👥 Actores         │                                        │
│                     │  + Agregar tarea                       │
│ PROYECTOS           │                                        │
│  📥 Sin proyecto  2 │  [ ] Revisar antispam                  │
│  ────────────────   │      [Correo]                          │
│ ▌📁 Desarrollo    3 │  ────────────────────────────────────  │
│  📁 Infraestruct. 5 │  [ ] Migrar landing                 ▾  │
│  📁 Soporte       1 │      [Web]                             │
│ + Nuevo proyecto    │  ────────────────────────────────────  │
│                     │  [ ] Actualizar SSL                    │
│ ETIQUETAS           │      [Web] [Seguridad]                 │
│  ● Web              │                                        │
│  ● Correo           │  Mostrar completadas (4)               │
│  ● Seguridad        │                                        │
│ + Nueva etiqueta    │                                        │
└─────────────────────┴────────────────────────────────────────┘
```

### Vista de una etiqueta

```
┌─────────────────────┬────────────────────────────────────────┐
│ Mis tareas          │  ● Web                          ✎  🗑  │
│                     │                                        │
│  Todas         11   │  + Agregar tarea                       │
│  👥 Actores         │                                        │
│                     │                                        │
│ PROYECTOS           │  [ ] Configurar proxy               ▾  │
│  📥 Sin proyecto  2 │      📁 Infraestructura                │
│  ────────────────   │      [Web] [Seguridad]                 │
│  📁 Desarrollo    3 │  ────────────────────────────────────  │
│  📁 Infraestruct. 5 │  [ ] Migrar landing                 ▾  │
│  📁 Soporte       1 │      📁 Desarrollo                     │
│ + Nuevo proyecto    │      [Web]                             │
│                     │  ────────────────────────────────────  │
│ ETIQUETAS           │  [ ] Actualizar SSL                    │
│ ▌● Web              │      📁 Desarrollo                     │
│  ● Correo           │      [Web] [Seguridad]                 │
│  ● Seguridad        │                                        │
│ + Nueva etiqueta    │  Mostrar completadas (2)               │
└─────────────────────┴────────────────────────────────────────┘
```

### Estados vacíos

- Vista sin tareas: "Sin tareas" y la opción de agregar.
- Vista con todas las tareas completadas: "✓ Todo al día".
- Filtro sin resultados: "Ninguna tarea con este filtro".

### Crear y editar una tarea

Se hace en la misma pantalla, dentro de la lista, como un bloc de notas.

Para **entrar a una tarea** se hace click sobre ella: se abre ese mismo bloc, ahí en la lista, con todos sus datos cargados (incluidos actores y A/S) para verlos o editarlos.

```
┌──────────────────────────────────────────────┐
│ Renovar dominio                              │  ← título
│ ──────────────────────────────────────────── │
│ Avisar a administración antes del 20.        │  ← descripción (opcional)
│                                              │
│ ──────────────────────────────────────────── │
│ 📁 Desarrollo ▾                              │  ← proyecto
│ 👥 [Dirección · BB ✕]  Agregar actor...      │  ← actores (opcional)
│ 🏷️ [Web ✕]  Agregar etiqueta...              │  ← etiquetas (opcional)
│ 📄 A/S  [ 1234 ] / [ 2026 ]                  │  ← actuación simple (opcional)
│                                              │
│                         Cancelar   [Guardar] │
└──────────────────────────────────────────────┘
```

El selector de proyecto viene preseleccionado según dónde se esté:
- En **Todas**, en una etiqueta o en un actor: **Sin proyecto**.
- Dentro de un proyecto: ese proyecto.

| Tecla | Acción |
|---|---|
| `Enter` en el título | Guardar |
| `Tab` | Pasar al campo siguiente: título → descripción → proyecto → actores → etiquetas → A/S |
| `Enter` en la descripción | Salto de línea |
| `Enter` en actores | Agregar el actor sugerido. Si no existe, abre "Nuevo actor" |
| `Enter` en etiquetas | Agregar la etiqueta escrita o sugerida. Si no existe, la crea |
| `Ctrl + Enter` | Guardar |
| `Esc` | Cancelar |

La descripción crece mientras se escribe, hasta un alto máximo; después tiene scroll. Los campos de actores y de etiquetas autocompletan con lo que ya existe.

## Qué NO hace (por ahora)

- No tiene usuarios ni login: es de uso personal.
- No sincroniza ni necesita internet: los datos quedan en la PC.
- No tiene tareas que se repitan.
- No tiene fechas de vencimiento: la única fecha que importa es la de creación.
- No tiene subtareas dentro de una tarea.
