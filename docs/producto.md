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

### Nombres
Valen para proyectos, etiquetas, tipos de actor y actores:
- No se puede repetir un nombre, sin distinguir mayúsculas ni tildes: "Área", "area" y "AREA" son el mismo. La `ñ` sí se distingue de la `n`.
- Se quitan los espacios del principio y del final, y los dobles quedan en uno.
- Un nombre compuesto solo por espacios se rechaza.

### Proyectos
- Crear, renombrar y borrar. Para crear y renombrar se abre un cuadro que pide el nombre; al crear, se pasa a ver el proyecto nuevo.
- Se ordenan alfabéticamente, con **Sin proyecto** siempre primero.
- Un proyecto sin tareas, o sin pendientes, sigue visible.
- No se archivan: agrupan tareas y no necesitan terminar.
- **Sin proyecto** es el proyecto por defecto, equivalente a la "Bandeja de entrada" de Super Productivity:
  - Existe siempre: se crea solo la primera vez que se abre la app.
  - Está fijo arriba de la lista de proyectos.
  - No se puede renombrar ni borrar.
- Borrar un proyecto vacío pide una confirmación simple.
- Al borrar un proyecto que tiene tareas se indica cuántas tiene, pendientes y completadas, y se elige qué hacer con ellas: **dejarlas sin proyecto** o **borrarlas también**. En los dos casos se incluyen las completadas. Las tareas borradas antes no se tocan.
- Al borrar el proyecto que se está viendo, se vuelve a **Todas**.

```
┌──────────────────────────────────────────┐
│ Borrar "Soporte"                         │
│                                          │
│ Este proyecto tiene 17 tareas            │
│ (5 pendientes y 12 completadas).         │
│                                          │
│ (•) Dejarlas sin proyecto                │
│ ( ) Borrarlas también                    │
│                                          │
│                    Cancelar   [Borrar]   │
└──────────────────────────────────────────┘
```

### Etiquetas
- Crear, renombrar, cambiar el color y borrar. Se administran desde la barra lateral.
- Al crear una desde la barra lateral se pide solo el nombre y se pasa a ver la etiqueta nueva. El nombre y el color se cambian con ✎ desde su vista.
- Se ordenan alfabéticamente.
- El color se elige de una paleta fija (rojo, naranja, ámbar, verde, turquesa, azul, violeta y rosa), con colores que funcionen en tema claro y oscuro. A una etiqueta nueva se le asigna solo el color menos usado de la paleta.
- Al elegir una etiqueta en la barra lateral se ven sus tareas de **todos los proyectos**.
- Al borrar una se pide confirmación: "Se va a quitar de N tareas". Las tareas no se borran.

#### Filtro por etiqueta dentro de un proyecto
- Aparecen solo las etiquetas de las tareas pendientes de ese proyecto.
- Se elige una por vez.
- Afecta también a las completadas y a "Mostrar completadas (N)".
- Al cambiar de proyecto vuelve a "Todas".
- Si se completa la última tarea de la etiqueta filtrada, el filtro sigue puesto y muestra "✓ Todo al día".
- Si el proyecto no tiene ninguna etiqueta, no se muestra la barra de filtros.

### Actores
- Guardan qué direcciones, áreas, prosecretarías, etc. tienen que ver con la tarea. Son un campo propio, separado de las etiquetas, para que no llenen la lista de etiquetas.
- Solo importa qué área está involucrada: no se distingue quién pide, quién interviene o a quién se responde.
- Cada actor tiene un **tipo**, que se elige de una lista, y un **nombre**.
- Son compartidos entre todos los proyectos y no tienen color.
- Puede haber "Dirección · Compras" y "Área · Compras", pero no dos actores con el mismo tipo y nombre.
- Se crean desde el bloc de la tarea: el campo autocompleta con los que ya existen y, si no está, ofrece crearlo pidiendo tipo y nombre.
- Un actor se edita y se borra desde su vista, con ✎ y 🗑. Se puede cambiar el nombre y el tipo, y el cambio se ve en todas las tareas que lo tengan. Si queda igual a otro actor, se rechaza con un aviso: no se fusionan. Al borrarlo se vuelve a la lista de Actores.
- Al borrar uno se pide confirmación: "Se va a quitar de N tareas". Las tareas no se borran.
- En la barra lateral ocupan **una sola línea**, "Actores", que abre la lista agrupada por tipo y con un buscador. Al elegir uno se ven sus tareas de todos los proyectos.
- Las empresas a las que se remite un pedido **no** son actores: se cargan como etiquetas.

#### Tipos de actor
- La app viene con **Dirección**, **Área** y **Prosecretaría**. No son especiales: se renombran y borran como los demás.
- Un tipo nuevo (Secretaría, Departamento, etc.) se crea desde el cuadro "Nuevo actor", con la opción "Nuevo tipo…" al final del selector.
- Se renombran y borran en la lista de Actores, con ✎ y 🗑 en el encabezado de cada grupo. Los tipos sin actores también se muestran.
- Un tipo solo se puede borrar si no tiene actores. Si tiene, se avisa que primero hay que borrarlos o cambiarles el tipo.
- Los tipos y los actores se ordenan alfabéticamente.

```
👥 Actores          Buscar...

▼ Área                 ✎  🗑
    Compras            7
▼ Dirección            ✎  🗑
    Personal           2
    Sistemas           4
▼ Prosecretaría        ✎  🗑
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
- Una tarea tiene como máximo una A/S. Varias tareas pueden tener la misma.
- El número tiene solo dígitos, hasta 10, y es mayor que cero, sin ceros iniciales.
- Se aceptan años desde el 2000 hasta el actual.
- Si el número queda vacío, la tarea se guarda sin A/S. Para quitar una A/S se borra el número y se guarda.
- Si hay número y falta el año, no se guarda y se avisa.
- **No se muestra en los listados**, solo al entrar a la tarea.

### Tareas
- Crear, editar y borrar. Se pueden crear desde cualquier vista.
- Título obligatorio. Descripción opcional, en texto simple respetando saltos de línea.
- Los títulos se pueden repetir. Los largos se muestran completos, en varias líneas.
- Se les pueden asignar y quitar etiquetas y actores.
- Las pendientes se ordenan por fecha de creación, **la más nueva arriba**.
- Se pueden mover a otro proyecto cambiándolo en el bloc. Conservan sus etiquetas y actores.
- Se guarda la fecha de creación y la de finalización. No necesitan estar siempre visibles: se muestran al pasar el mouse o en el detalle.
- Quedan pendientes indefinidamente, hasta que se completan.

### Completar una tarea
- Al tildarla se guarda como completada en el momento, se actualizan los contadores y el progreso general, y queda tachada 5 segundos con la opción **Deshacer**. Después se oculta.
- Cada tarea tildada tiene sus propios 5 segundos y su propio **Deshacer**.
- Las completadas se ven al pie de la lista con "Mostrar completadas (N)", ordenadas por fecha de finalización, la última arriba.
- Destildarla la devuelve a pendientes, en el lugar que le toca por su fecha de creación.
- Una completada se puede editar, y sigue completada. También se puede mover de proyecto.
- No hay historial: se guarda solo la última fecha de finalización.

### Borrar
- Borrar no elimina de verdad: el registro se marca como borrado (papelera). Vale para proyectos, tareas, etiquetas y actores.
- Una tarea se borra con el botón **Borrar** del bloc. Se pide confirmación y después queda en su lugar de la lista, con **Deshacer**, durante 5 segundos.
- **Completada** ("ya lo hice") y **borrada** ("no la quiero") son cosas distintas.
- La pantalla para ver y restaurar la papelera queda para más adelante.

### Contadores

| Dónde | Qué cuenta |
|---|---|
| Todas | Todas las tareas pendientes |
| Cada proyecto, etiqueta y actor | Sus tareas pendientes |
| "Mostrar completadas (N)" | Las completadas de la vista y el filtro actuales |
| Aviso al borrar una etiqueta o un actor | Todas las tareas que lo tienen, pendientes y completadas |

Las tareas borradas no se cuentan. Una tarea con tres actores cuenta una vez en Todas y una en cada actor. Si el número es cero, no se muestra.

### Progreso general
- Al pie de la barra lateral, justo arriba de **Respaldos**, siempre visible.
- Muestra qué parte de las tareas está completada: el porcentaje, una barra y el contador ("3 de 9 completadas").
- Es general: cuenta las tareas de todos los proyectos, sin importar la vista ni el filtro.
- `total = pendientes + completadas` y `progreso = completadas / total`. Las tareas borradas no cuentan y cada tarea cuenta una sola vez.
- El porcentaje es un número entero, redondeado hacia abajo: llega a 100 % solo cuando no queda ninguna pendiente.
- Se actualiza al crear, completar, reabrir o borrar una tarea, y al borrar un proyecto con sus tareas.
- Sin tareas, no se muestra.

El aspecto está en `guia-de-estilos.md`, sección 11.

### Respaldos
- La app hace una copia sola al abrir, una por día, y antes de cada actualización de la base. Conserva las últimas 7.
- El botón **Respaldos**, al pie de la barra lateral, permite **Exportar copia** y **Restaurar copia** eligiendo el archivo.
- Al exportar, la app dice dónde quedó la copia. Si se cancela el selector de archivos, no pasa nada.
- Restaurar reemplaza todos los datos. Después de elegir el archivo, pide confirmación mostrando su nombre; antes de reemplazar guarda una copia de los datos actuales, y al terminar dice dónde quedó. Al aceptar, la app se vuelve a cargar con los datos restaurados.
- Un archivo que no es una copia de esta app, está dañado o es de una versión más nueva se rechaza sin cambiar nada.
- Si falla la copia automática del día, la app abre igual y avisa abajo, sin botón de reintentar: se puede guardar una copia desde **Respaldos**.

Las copias automáticas están en el mismo disco: protegen de errores, no de una falla del disco.

### Errores

| Situación | Qué hace la app |
|---|---|
| Falla el guardado de una tarea | El bloc queda abierto con lo escrito, muestra el error y ofrece "Reintentar" |
| Falla una acción con varios cambios | No queda ninguno a medias |
| Nombre repetido | Se marca junto al campo |
| Falla completar, borrar o mover | La pantalla queda como estaba y aparece un aviso abajo, con "Reintentar" |
| No se puede leer la base | Pantalla de error con la ruta del archivo y el botón "Restaurar un respaldo" |
| Falla la copia automática del día | La app abre y muestra un aviso con el detalle |
| Falla exportar o restaurar | El cuadro de Respaldos sigue abierto y muestra el error. Restaurar no cambia nada si el archivo no sirve |

Los mensajes van en español y sin jerga. El detalle técnico queda en "Ver detalle".

## Interfaz

- Izquierda: el logo, la vista **Todas**, los proyectos, las etiquetas, **Actores** y, al pie, el **progreso general** y **Respaldos**. Derecha, en un panel flotante: las tareas de lo que esté elegido.
- Proyectos y etiquetas se crean con el botón **+** de su encabezado.
- **+ Agregar tarea** está arriba a la derecha, junto al título de la vista.
- El aspecto de cada parte (colores, fuentes, íconos, botones) está en `guia-de-estilos.md`.
- Tema claro y oscuro, siguiendo el del sistema. No hay selector manual.
- La app abre siempre en **Todas**.
- Al abrir, la ventana aparece recién cuando la interfaz está lista, ya con los colores del tema, sin el destello blanco. Mientras llegan los datos, las listas de proyectos, de etiquetas y de tareas muestran su forma en gris, en los tonos de la app (un *skeleton*). Los contadores y el progreso aparecen con los datos. Al cambiar de vista no se muestra: los datos llegan al instante y solo parpadearía.
- La ventana mide como mínimo 720×480. La barra lateral tiene siempre el mismo ancho: al achicar la ventana se angosta el panel. Con el panel angosto, **+ Agregar tarea** queda como un botón redondo con **+**.
- La barra lateral y la lista de tareas se desplazan por separado.
- Los nombres largos de la barra lateral se cortan con "…" y se ven completos al pasar el mouse.
- Todo se puede recorrer con `Tab` y activar con `Enter`. No hay otros atajos fuera de los del bloc.

### Cómo se muestra cada tarea

Los actores tienen la misma vista que una etiqueta. La A/S no aparece en ningún listado.

| Vista | Línea 1 | Línea 2 | Línea 3 |
|---|---|---|---|
| Todas | Título | Proyecto | Etiquetas |
| Una etiqueta o un actor | Título | Proyecto | Etiquetas |
| Un proyecto | Título | Etiquetas | |

Si la tarea no tiene etiquetas, esa línea no aparece. El `▾` despliega la descripción y solo aparece si la tarea tiene una. El círculo `○` para completarla está a la derecha, y todos quedan en una misma columna.

### Vista Todas (pantalla principal)

Todas las tareas, independientemente del proyecto y de las etiquetas.

```
┌─────────────────────┬────────────────────────────────────────┐
│ ■ Mis tareas        │  Todas las tareas    [+ Agregar tarea] │
│                     │                                        │
│ ▌Todas         11   │  Llamar al proveedor                ○  │
│ ─────────────────── │  Sin proyecto                          │
│ PROYECTOS         + │  ────────────────────────────────────  │
│  📥 Sin proyecto  2 │  Revisar antispam                   ○  │
│  📁 Desarrollo    3 │  Desarrollo                            │
│  📁 Infraestruct. 5 │  [Correo]                              │
│  📁 Soporte       1 │  ────────────────────────────────────  │
│ ─────────────────── │  Configurar proxy                ▾  ○  │
│ ETIQUETAS         + │  Infraestructura                       │
│  ● Correo         1 │  [Seguridad] [Web]                     │
│  ● Seguridad      2 │                                        │
│  ● Web            3 │  ▸ Mostrar completadas (12)            │
│ ─────────────────── │                                        │
│  👥 Actores         │                                        │
│                     │                                        │
│ ─────────────────── │                                        │
│ Progreso general 52%│                                        │
│ ━━━━━━━━━━───────── │                                        │
│ 12 de 23 completadas│                                        │
│ ─────────────────── │                                        │
│  💾 Respaldos       │                                        │
└─────────────────────┴────────────────────────────────────────┘
```

### Vista de un proyecto

No repite el nombre del proyecto en cada tarea. Arriba se puede filtrar por etiqueta.

```
┌─────────────────────┬────────────────────────────────────────┐
│ ■ Mis tareas        │  Desarrollo   ✎ 🗑  [+ Agregar tarea]  │
│                     │  Filtrar: [Todas] [Correo]             │
│  Todas         11   │           [Seguridad] [Web]            │
│ ─────────────────── │                                        │
│ PROYECTOS         + │  Revisar antispam                   ○  │
│  📥 Sin proyecto  2 │  [Correo]                              │
│ ▌📁 Desarrollo    3 │  ────────────────────────────────────  │
│  📁 Infraestruct. 5 │  Migrar landing                  ▾  ○  │
│  📁 Soporte       1 │  [Web]                                 │
│ ─────────────────── │  ────────────────────────────────────  │
│ ETIQUETAS         + │  Actualizar SSL                     ○  │
│  ● Correo         1 │  [Seguridad] [Web]                     │
│  ● Seguridad      2 │                                        │
│  ● Web            3 │  ▸ Mostrar completadas (4)             │
│ ─────────────────── │                                        │
│  👥 Actores         │                                        │
│                     │                                        │
│ ─────────────────── │                                        │
│ Progreso general 52%│                                        │
│ ━━━━━━━━━━───────── │                                        │
│ 12 de 23 completadas│                                        │
│ ─────────────────── │                                        │
│  💾 Respaldos       │                                        │
└─────────────────────┴────────────────────────────────────────┘
```

### Vista de una etiqueta

```
┌─────────────────────┬────────────────────────────────────────┐
│ ■ Mis tareas        │  ● Web        ✎ 🗑  [+ Agregar tarea]  │
│                     │                                        │
│  Todas         11   │  Configurar proxy                ▾  ○  │
│ ─────────────────── │  Infraestructura                       │
│ PROYECTOS         + │  [Seguridad] [Web]                     │
│  📥 Sin proyecto  2 │  ────────────────────────────────────  │
│  📁 Desarrollo    3 │  Migrar landing                  ▾  ○  │
│  📁 Infraestruct. 5 │  Desarrollo                            │
│  📁 Soporte       1 │  [Web]                                 │
│ ─────────────────── │  ────────────────────────────────────  │
│ ETIQUETAS         + │  Actualizar SSL                     ○  │
│  ● Correo         1 │  Desarrollo                            │
│  ● Seguridad      2 │  [Seguridad] [Web]                     │
│ ▌● Web            3 │                                        │
│ ─────────────────── │  ▸ Mostrar completadas (2)             │
│  👥 Actores         │                                        │
│                     │                                        │
│ ─────────────────── │                                        │
│ Progreso general 52%│                                        │
│ ━━━━━━━━━━───────── │                                        │
│ 12 de 23 completadas│                                        │
│ ─────────────────── │                                        │
│  💾 Respaldos       │                                        │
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
│ Proyecto   [ Desarrollo ▾ ]                  │  ← proyecto
│ Actores    [Dirección · BB ✕] Agregar actor… │  ← actores (opcional)
│ Etiquetas  [Web ✕] Agregar etiqueta…         │  ← etiquetas (opcional)
│ A/S        [ 1234 ] / [ 2026 ]               │  ← actuación simple (opcional)
│ ──────────────────────────────────────────── │
│ [Borrar]                [Cancelar] [Guardar] │
└──────────────────────────────────────────────┘
```

**Borrar** aparece solo al editar una tarea que ya existe.

#### Qué viene cargado al crear

| Desde dónde se crea | Proyecto | Etiqueta | Actor |
|---|---|---|---|
| Todas | Sin proyecto | — | — |
| Un proyecto | Ese proyecto | La del filtro, si hay uno | — |
| Una etiqueta | Sin proyecto | Esa etiqueta | — |
| Un actor | Sin proyecto | — | Ese actor |

Lo precargado se puede quitar antes de guardar. Al editar no se precarga nada: el bloc muestra lo que la tarea ya tiene.

#### Teclado

| Tecla | Acción |
|---|---|
| `Enter` en el título | Guardar |
| `Tab` | Pasar al campo siguiente: título → descripción → proyecto → actores → etiquetas → A/S |
| `Enter` en la descripción | Salto de línea |
| `Enter` en actores o etiquetas | Elegir la opción resaltada de la lista |
| `Ctrl + Enter` | Guardar |
| `Esc` | Cancelar, preguntando si hay cambios |

#### Autocompletado de actores y etiquetas
- La lista muestra las sugerencias y, al final, **Crear "texto"**. La opción resaltada por defecto es la primera sugerencia.
- Si lo escrito coincide exacto con uno existente, queda resaltado primero y `Enter` lo usa.
- En etiquetas, si el nombre ya existe no se ofrece crear. En actores **Crear** se ofrece siempre, porque otro tipo puede tener uno con el mismo nombre.
- Para un actor, **Crear** abre el cuadro "Nuevo actor", que rechaza uno con el mismo tipo y nombre que otro.
- Lo nuevo se graba recién al guardar la tarea. Si se cancela, no queda nada creado.

#### Cambios sin guardar
- Hay un solo bloc abierto a la vez.
- Si hay cambios y se abre otra tarea, se toca "+ Agregar tarea", se cambia de vista, se hace click fuera o se cierra la app, se pregunta: **Guardar / Descartar / Seguir editando**.
- Si no hay cambios, el bloc se cierra sin preguntar.
- **Cancelar** descarta sin preguntar. `Esc` pregunta si hay cambios.
- `Esc` con la lista de sugerencias o el cuadro "Nuevo actor" abierto cierra solo eso.

#### Al guardar
- Si la tarea ya no corresponde a la vista o al filtro actual, desaparece de esa lista.
- Después de guardar una tarea nueva, el foco queda en "+ Agregar tarea".

La descripción crece mientras se escribe, hasta un alto máximo; después tiene scroll.

## Qué NO hace (por ahora)

- No tiene usuarios ni login: es de uso personal.
- No sincroniza ni necesita internet: los datos quedan en la PC.
- No tiene tareas que se repitan.
- No tiene fechas de vencimiento.
- No busca tareas por texto ni por A/S.
- No se usa como historial: es para saber qué está pendiente.
- No tiene subtareas dentro de una tarea.
