# Guía de estilos

Definiciones visuales y de interacción de Mis tareas. Sirven para que todas las pantallas se vean igual y como guía para los componentes nuevos.

Las funcionalidades y las reglas de negocio están en `producto.md`. Cómo se lleva cada valor al código está en [En el código](#20-en-el-código).

## 1. Principios de diseño

La app tiene que transmitir orden, tranquilidad y simplicidad, como un cuaderno de tareas.

### Características generales

- Diseño minimalista y funcional.
- Paleta de colores cálidos y naturales.
- Jerarquía visual clara.
- Tipografía moderna y legible.
- Aprovechamiento eficiente del espacio.
- Listas compactas que faciliten la lectura.
- Bordes redondeados.
- Sombras suaves y discretas.
- Iconografía consistente.
- Animaciones sutiles.
- Interfaz en español.
- Tema claro y oscuro.

### Criterios generales

- Sin elementos decorativos innecesarios.
- Sin colores saturados.
- Sin sombras pronunciadas.
- Sin degradados.
- Sin bordes muy marcados.
- Sin tarjetas individuales para cada tarea.
- Las acciones principales siempre visibles.
- Primero la facilidad de uso cotidiano.

## 2. Identidad visual

### 2.1. Nombre

Mis tareas

### 2.2. Concepto del logo

Un cuaderno de tareas con un check en la portada: la app reemplaza al cuaderno de trabajo.

### 2.3. Características del logo

| Elemento | Definición |
|---|---|
| Forma | Cuadrado con esquinas redondeadas |
| Portada | Deep Olive |
| Lomo | Burnt Ochre |
| Símbolo central | Check |
| Color del check | Mist |
| Estilo | Plano y minimalista |
| Tamaño en la barra lateral | 32 px |
| Ubicación | A la izquierda del nombre de la app |

El mismo diseño va a ser la base del ícono de la app en el sistema operativo.

Falta el archivo gráfico definitivo. Mientras tanto, la barra lateral usa un dibujo provisorio hecho con esta descripción (`src/components/Logo.tsx`), y el ícono de la app usa el mismo (`src-tauri/icons/icon.svg`).

## 3. Paleta de colores

### 3.1. Paleta base

Tonos tierra, oliva, terracota y neutros cálidos.

| Color | Hexadecimal | Uso |
|---|---|---|
| Mist | `#FAF7F5` | Superficies principales |
| Dusty Blush | `#E3D6CC` | Fondos secundarios y divisores |
| Burnt Ochre | `#C7965C` | Detalles de identidad visual |
| Clay | `#BA704A` | Acentos terracota |
| Moss | `#A6996B` | Acentos secundarios |
| Deep Olive | `#61593D` | Acciones principales |
| Black | `#000000` | Negro de referencia |
| Verde salvia | `#527A55` | Progreso y tareas completadas |

Clay y Moss no alcanzan el contraste para texto sobre Mist (3,6 y 2,7): se usan solo como detalle, nunca para letras.

### 3.2. Tema claro

| Variable | Color | Uso |
|---|---|---|
| background | `#F0E8E2` | Fondo general y barra lateral |
| surface | `#FAF7F5` | Panel principal |
| text-primary | `#25231F` | Texto principal |
| text-secondary | `#6B635B` | Texto secundario |
| divider | `#E3D6CC` | Líneas divisorias |
| primary | `#61593D` | Botones principales |
| on-primary | `#FFFFFF` | Texto sobre botones principales |
| success | `#527A55` | Checks y progreso |

### 3.3. Tema oscuro

Conserva la identidad cálida con tonos café, tierra y oliva.

| Variable | Color | Uso |
|---|---|---|
| background | `#211F1B` | Fondo general y barra lateral |
| surface | `#2D2A25` | Panel principal |
| text-primary | `#FAF7F5` | Texto principal |
| text-secondary | `#C4B9AE` | Texto secundario |
| divider | `#474139` | Líneas divisorias |
| primary | `#BCAF83` | Botones principales |
| on-primary | `#211F1B` | Texto sobre botones principales |
| success | `#8DB891` | Checks y progreso |

`on-primary` se agregó al aplicar la guía: el blanco sobre `#BCAF83` da 2,2 y no se lee. Por lo mismo, el check de una tarea completada es oscuro en este tema.

Los colores del tema oscuro son la base acordada y falta validarlos a la vista.

### 3.4. Valores que se agregaron al aplicar la guía

Hacían falta para los estados que la guía nombra pero no define. Todos pasan el contraste: ver [Accesibilidad](#17-accesibilidad).

| Uso | Claro | Oscuro |
|---|---|---|
| Fondo del bloc ("blanco cálido") | `#FFFDFA` | `#35312B` |
| Elemento seleccionado (oliva suave) | Deep Olive al 10 % | `#BCAF83` al 16 % |
| Mouse encima | Deep Olive al 5 % | `#BCAF83` al 8 % |
| Separadores de la barra lateral | Deep Olive al 15 % | `#BCAF83` al 15 % |
| Borde de campos y del círculo pendiente (gris cálido) | `#8E8478` | `#857C71` |
| Botón principal con el mouse encima | `#4F4831` | `#CEC29A` |
| Botón secundario: fondo y texto | `#E4EBF0` y `#425B70` | `#323D47` y `#C9D7E3` |
| Botón Borrar: fondo y texto | `#FCE8E6` y `#A33D32` | `#4A2724` y `#F3B8B0` |
| Texto de error | `#A33D32` | `#F0A99F` |
| Skeleton de carga | Deep Olive al 14 % | `#BCAF83` al 14 % |

El skeleton es decorativo y no necesita llegar al contraste mínimo: sobre los fondos da entre 1,2 y 1,3, tenue pero visible.

### 3.5. Comportamiento de los temas

- El tema sigue la configuración del sistema operativo. No hay selector manual.
- Todos los componentes funcionan en los dos temas.
- Los colores mantienen un contraste adecuado.
- Al cambiar de tema se conservan la estructura y la jerarquía visual.

## 4. Tipografía

### 4.1. Familias

**Poppins**, para la identidad y la jerarquía:
- Nombre de la app.
- Títulos de las vistas.
- Encabezados de secciones y de la barra lateral.
- Títulos de los cuadros de diálogo.

**DM Sans**, para la lectura y el uso diario:
- Títulos y descripciones de tareas.
- Menú lateral.
- Formularios y botones.
- Etiquetas y contadores.
- Mensajes.

Las dos fuentes van empaquetadas con la app (paquetes `@fontsource`), porque la app funciona sin internet.

### 4.2. Escala

| Elemento | Fuente | Tamaño | Peso |
|---|---|---|---|
| Nombre de la app | Poppins | 22 px | 600 |
| Título de vista | Poppins | 26 px | 600 |
| Encabezado lateral | Poppins | 12 px | 600 |
| Menú lateral | DM Sans | 14 px | 500 |
| Título de tarea | DM Sans | 17 px | 600 |
| Descripción | DM Sans | 14 px | 400 |
| Proyecto de la tarea | DM Sans | 13 px | 400 |
| Etiquetas | DM Sans | 12 px | 500 |
| Contadores | DM Sans | 13 px | 500 |
| Botones | DM Sans | 14 px | 600 |

### 4.3. Criterios

- Títulos con suficiente jerarquía visual.
- Texto secundario en un tono más suave.
- Encabezados de la barra lateral en mayúsculas y con un poco de espacio entre letras.
- Textos largos legibles.
- Pocas negritas.

## 5. Iconografía

### 5.1. Estilo

- Íconos lineales, con trazo uniforme y extremos redondeados.
- Estética minimalista.
- Colores que siguen al tema.
- Iguales en todos los componentes.

La biblioteca es `lucide-react`, que ya usaba la app y cumple este estilo.

### 5.2. Dimensiones

| Elemento | Dimensión |
|---|---|
| Ícono general | 18 px |
| Grosor del trazo | 1,75 |
| Control para completar tareas | 24 px |
| Logo de la app | 32 px |

### 5.3. Representación

| Elemento | Ícono | En lucide |
|---|---|---|
| Todas | Lista con checks | `ListChecks` |
| Sin proyecto | Bandeja de entrada | `Inbox` |
| Proyecto | Carpeta | `Folder` |
| Etiqueta | Punto de color | (propio) |
| Actores | Grupo de personas | `Users` |
| Respaldos | Disco duro | `HardDrive` |
| Agregar | Símbolo más | `Plus` |
| Editar | Lápiz | `Pencil` |
| Borrar (en las vistas) | Tacho | `Trash2` |
| Desplegar descripción | Flecha hacia abajo | `ChevronDown` |
| Contraer descripción | Flecha hacia arriba | `ChevronUp` |
| Tarea pendiente | Círculo vacío | (propio) |
| Tarea completada | Círculo con check | (propio, con `Check`) |

## 6. Distribución general

La pantalla tiene dos áreas:

1. Barra lateral izquierda.
2. Panel principal flotante.

### 6.1. Fondo general

En el tema claro, el fondo es una variante suave de Dusty Blush. La barra lateral se integra al fondo, sin borde.

### 6.2. Panel principal

El contenido va sobre una superficie flotante con bordes redondeados y una sombra discreta.

| Propiedad | Definición |
|---|---|
| Fondo claro | Mist |
| Fondo oscuro | `#2D2A25` |
| Radio de las esquinas | 20 px |
| Margen exterior | 16 px |
| Sombra | Muy suave |
| Borde | Ninguno |

### 6.3. Desplazamiento

- La barra lateral y el panel se desplazan por separado.
- Respaldos queda siempre visible al pie de la barra lateral. El progreso general queda fijo justo arriba (ver [Progreso general](#11-progreso-general)).
- Los proyectos y las etiquetas se desplazan cuando no entran.

### 6.4. Ventana angosta

- La ventana mide como mínimo 720×480. Media pantalla de un monitor de 1920 px (960 px) entra con lugar.
- La barra lateral tiene siempre 240 px: no se contrae ni se esconde. Lo que se angosta es el panel; en el mínimo le quedan unos 400 px para el contenido.
- Con el contenido del panel por debajo de 576 px (la ventana por debajo de unos 900 px), "Agregar tarea" queda solo con el símbolo más, para que el título de la vista tenga lugar (ver [Botón Agregar tarea](#83-botón-agregar-tarea)).
- Los títulos y los nombres pasan a varias líneas.
- La lista de sugerencias de actores y etiquetas no es más ancha que su campo, así nunca se sale del panel.
- Un cuadro de diálogo más alto que la ventana se desplaza por dentro.
- Con poco alto, el progreso y Respaldos quedan fijos al pie de la barra lateral y el resto se desplaza.

Super Productivity permite contraer la barra lateral a íconos y cambiarle el ancho. Con este mínimo no hace falta; quedó como idea en `roadmap.md`.

## 7. Barra lateral

### 7.1. Orden

1. Logo y nombre de la app.
2. Todas.
3. Proyectos.
4. Etiquetas.
5. Actores.
6. Progreso general.
7. Respaldos.

### 7.2. Distribución

```
┌─────────────────────────────┐
│                             │
│  [Logo] Mis tareas          │
│                             │
│  Todas                   6  │
│                             │
│  ─────────────────────────  │
│                             │
│  PROYECTOS               +  │
│                             │
│  Sin proyecto            1  │
│  Desarrollo              2  │
│  Infraestructura         2  │
│  Soporte                 1  │
│                             │
│  ─────────────────────────  │
│                             │
│  ETIQUETAS               +  │
│                             │
│  ● Compras               1  │
│  ● Seguridad             2  │
│  ● Web                   2  │
│                             │
│  ─────────────────────────  │
│                             │
│  Actores                    │
│                             │
│  ─────────────────────────  │
│                             │
│  Progreso general      33%  │
│  ━━━━━━━───────────────     │
│  3 de 9 completadas         │
│                             │
│  ─────────────────────────  │
│                             │
│  Respaldos                  │
│                             │
└─────────────────────────────┘
```

### 7.3. Separadores

Líneas horizontales suaves entre las secciones:
- 1 px de grosor.
- Deep Olive al 15 % en el tema claro y `#BCAF83` al 15 % en el oscuro.
- Con margen a los costados y espacio vertical suficiente.

### 7.4. Elemento seleccionado

- Fondo oliva suave.
- Esquinas redondeadas.
- Texto con más peso.
- Ícono en el color principal.
- El contador se mantiene, en el color del texto principal: el gris secundario no llega al contraste sobre el fondo oliva (4,3).

### 7.5. Contadores

- Alineados a la derecha.
- Estilo discreto.
- Cuentan las tareas pendientes.
- No se muestran si son cero.
- Se actualizan al modificar las tareas.

### 7.6. Proyectos

- Sin proyecto siempre primero, con ícono de bandeja de entrada.
- El resto en orden alfabético, con ícono de carpeta.
- Los nombres largos se cortan con "…" y se ven completos al pasar el mouse.

### 7.7. Crear proyectos y etiquetas

Los encabezados PROYECTOS y ETIQUETAS tienen un botón para crear, alineado a la derecha:
- Redondo y compacto (24 px, el mínimo cómodo para el click).
- Fondo Deep Olive y símbolo más en blanco.
- Transición suave al pasar el mouse.

### 7.8. Etiquetas

Cada etiqueta es un punto de color seguido de su nombre.

### 7.9. Actores

- Una sola línea, debajo de Etiquetas y separada por una línea suave.
- Ícono de grupo de personas.
- Abre la lista de actores.

### 7.10. Respaldos

- Al pie de la barra lateral, fijo durante el desplazamiento.
- Ícono de disco duro y el texto "Respaldos".

## 8. Panel principal

### 8.1. Encabezado

El título de la vista y, a la derecha, la acción para crear tareas:

```
Todas las tareas                         [ + Agregar tarea ]
```

En las vistas de proyecto, etiqueta y actor, los botones de editar (✎) y borrar (🗑) van entre el título y "Agregar tarea".

### 8.2. Título

- Alineado a la izquierda.
- Poppins, 26 px, seminegrita.
- Color del texto principal.
- Separado de la lista por 32 px, para que no quede pegado a la primera tarea.

### 8.3. Botón Agregar tarea

- Arriba a la derecha, alineado con el título.
- Botón principal: fondo Deep Olive y texto blanco en el tema claro.
- Símbolo más a la izquierda del texto "Agregar tarea".
- Esquinas redondeadas y transición suave al pasar el mouse.
- Con el panel angosto (ver [Ventana angosta](#64-ventana-angosta)) queda solo el símbolo más, en un botón redondo de 36 px con los mismos colores. Su nombre se ve al pasar el mouse y lo leen los lectores de pantalla.

### 8.4. Vista Todas

La app abre en la vista Todas, que reúne las tareas de todos los proyectos con el título "Todas las tareas".

## 9. Listado de tareas

### 9.1. Estilo general

Una lista compacta sobre una superficie común:
- Divisores horizontales finos entre tareas.
- Una línea al final de las pendientes las separa de "Mostrar completadas".
- Alto según el contenido.
- Información alineada a la izquierda.
- Control para completar alineado a la derecha.
- Espacio igual entre tareas.
- Sin tarjetas ni sombras por tarea.

### 9.2. Estructura de una tarea

```
Renovar certificado SSL                         ▾   ○
Infraestructura
[ Seguridad ] [ Web ]
─────────────────────────────────────────────────────
Solicitar presupuesto de equipos                    ○
Soporte
[ Compras ]
─────────────────────────────────────────────────────
Llamar al proveedor                                 ○
Sin proyecto
```

### 9.3. Jerarquía de la información

| Posición | Contenido |
|---|---|
| Primera línea | Título |
| Segunda línea | Proyecto |
| Tercera línea | Etiquetas |
| Extremo derecho | Control para completar |
| Antes del control | Desplegar descripción |

### 9.4. Información por vista

| Vista | Primera línea | Segunda línea | Tercera línea |
|---|---|---|---|
| Todas | Título | Proyecto | Etiquetas |
| Proyecto | Título | Etiquetas | |
| Etiqueta | Título | Proyecto | Etiquetas |
| Actor | Título | Proyecto | Etiquetas |

- Las líneas sin contenido no aparecen.
- Los títulos largos se muestran completos, en varias líneas.
- La flecha despliega la descripción y aparece solo si la tarea tiene una.
- Los actores y la Actuación simple se ven al entrar a la tarea.

### 9.5. Orden

Las pendientes se ordenan por fecha de creación, la más nueva arriba.

## 10. Control para completar tareas

### 10.1. Apariencia

Un círculo de 24 px en el extremo derecho. Todos los controles quedan en una misma columna.

### 10.2. Estados

| Estado | Apariencia |
|---|---|
| Pendiente | Círculo vacío con borde gris cálido |
| Mouse encima | Borde oliva y fondo oliva suave |
| Completada | Círculo relleno de verde salvia |
| Símbolo completado | Check blanco en tema claro, oscuro en tema oscuro |

### 10.3. Comportamiento

Al completar una tarea:

1. Se actualiza su estado.
2. El círculo se rellena de verde salvia.
3. Aparece el check.
4. El título queda tachado.
5. El texto se atenúa.
6. Se actualizan los contadores.
7. Se actualiza el progreso general.
8. Se ofrece Deshacer durante 5 segundos.
9. Pasado ese tiempo, la tarea sale de la lista de pendientes.

Cada tarea completada tiene su propio Deshacer.

### 10.4. Animación

- 200 ms.
- Transición suave del borde y del color de fondo.
- El check aparece de a poco.
- Si el sistema pide menos movimiento, no hay animación.

### 10.5. Tareas completadas

Se ven al pie de la lista, ordenadas por fecha de finalización, la última arriba:

```
▸ Mostrar completadas (3)
```

## 11. Progreso general

Las reglas también están en `producto.md`.

### 11.1. Objetivo

Mostrar el avance de todas las tareas de la app.

### 11.2. Ubicación

Al pie de la barra lateral, justo arriba de Respaldos. Siempre visible.

### 11.3. Representación

```
Progreso general                 33%

━━━━━━━━━━──────────────────────────

3 de 9 completadas
```

### 11.4. Características visuales

| Propiedad | Definición |
|---|---|
| Altura | 5 px |
| Extremos | Redondeados |
| Color del progreso | Verde salvia |
| Color de fondo | Dusty Blush en el tema claro y `#474139` en el oscuro (el color de los divisores) |
| Duración de la animación | 300 ms, sin animación si el sistema pide menos movimiento |
| "Progreso general" | DM Sans, 14 px, 500, como el menú lateral |
| Porcentaje | Alineado a la derecha, con el estilo de los contadores (13 px, 500, texto secundario) |
| Contador | Debajo de la barra, 13 px y texto secundario. Con una sola tarea dice "1 de 1 completada" |

En el tema claro el fondo de la barra casi no se distingue del de la barra lateral (1,2). No hace falta: el avance lo muestran el verde, que sí tiene contraste, y el texto (ver [Accesibilidad](#17-accesibilidad)).

### 11.5. Cálculo

```
total    = pendientes + completadas
progreso = (completadas / total) × 100
```

Por ejemplo, con 6 pendientes y 3 completadas: total 9, progreso 33 %.

El resultado se redondea hacia abajo, para que 100 % signifique que no queda ninguna pendiente: con 199 de 200 completadas dice 99 %, no 100 %.

### 11.6. Reglas

- Es general: incluye todos los proyectos.
- No depende de la vista elegida ni de los filtros.
- Las tareas borradas no cuentan.
- Cada tarea cuenta una sola vez.
- Se actualiza al crear, completar, reabrir o borrar una tarea, y al borrar un proyecto con sus tareas.
- Sin tareas no se muestra nada: ni la barra, ni los textos, ni su separador.
- El porcentaje es un número entero.

## 12. Etiquetas

### 12.1. Estilo general

Colores desaturados que combinan con la paleta de la app.

### 12.2. Representación según el contexto

| Contexto | Representación |
|---|---|
| Barra lateral | Punto de color y texto neutro |
| Listado de tareas | Fondo pastel y texto de color |
| Bloc | Fondo pastel, texto y botón para quitar |
| Filtro | Fondo pastel; la elegida, con un borde oliva y en negrita |

### 12.3. Características

- Esquinas redondeadas y tamaño compacto.
- Fondo pastel y texto de un tono más intenso.
- Separación horizontal uniforme.
- Pasan a otra línea cuando no entran.
- Contraste adecuado en los dos temas.

### 12.4. Paleta

Ocho familias: rojo, naranja, ámbar, verde, turquesa, azul, violeta y rosa.

Faltan los valores definitivos y sus variantes para el tema oscuro. Mientras tanto se usan los de Tailwind (`src/features/tags/palette.ts`), que pasan el contraste en los dos temas (de 8,2 a 12,3).

## 13. Bloc de la tarea

### 13.1. Concepto

Las tareas se crean y se editan en un bloc dentro de la lista, que tiene que sentirse como escribir en un cuaderno.

### 13.2. Características visuales

| Propiedad | Definición |
|---|---|
| Fondo | Blanco cálido en tema claro |
| Radio de las esquinas | 12 px |
| Sombra | Muy suave |
| Título | Destacado, en seminegrita |
| Descripción | Área de escritura sin recuadro |
| Separadores | Líneas horizontales suaves |
| Nombres de los campos | En su propia columna, alineados a la izquierda |
| Controles | En una misma columna y del mismo alto (32 px). El número y el año de la A/S tienen el mismo ancho, y el selector de proyecto es por lo menos así de ancho |
| Selector de proyecto | Con el aspecto de los demás campos y una flecha propia, no el nativo del sistema |

### 13.3. Distribución

```
┌──────────────────────────────────────────────────────┐
│                                                      │
│  Renovar certificado SSL                             │
│  ──────────────────────────────────────────────────  │
│                                                      │
│  Solicitar el nuevo certificado a Sistemas.          │
│                                                      │
│  ──────────────────────────────────────────────────  │
│                                                      │
│  Proyecto    [ Desarrollo  ▾ ]                       │
│                                                      │
│  Actores     [ Sistemas × ] Agregar actor…           │
│                                                      │
│  Etiquetas   [ Web × ] Agregar etiqueta…             │
│                                                      │
│  A/S         [ 1234       ] / [ 2026       ]         │
│                                                      │
│  ──────────────────────────────────────────────────  │
│                                                      │
│  [ Borrar ]                [ Cancelar ] [ Guardar ]  │
│                                                      │
└──────────────────────────────────────────────────────┘
```

### 13.4. Campos

Se muestran siempre, al crear y al editar.

| Campo | Comportamiento |
|---|---|
| Título | Obligatorio |
| Descripción | Opcional y multilínea |
| Proyecto | Selector |
| Actores | Autocompletado, varios |
| Etiquetas | Autocompletado, varias |
| A/S | Número y año en campos separados |

Textos de ayuda: "Agregar actor…" y "Agregar etiqueta…".

### 13.5. Comportamiento

- Crear y editar usan el mismo bloc.
- Hay un solo bloc abierto a la vez.
- La descripción crece mientras se escribe, hasta un alto máximo.
- Los errores se muestran junto al campo.
- Si falla el guardado, lo escrito no se pierde.
- Los cambios sin guardar siguen lo que dice `producto.md`.

## 14. Botones

### 14.1. Características generales

- Esquinas redondeadas.
- Alto fijo (36 px).
- DM Sans seminegrita, 14 px.
- Mismo espacio interior.
- Transiciones suaves.
- Foco visible.

### 14.2. Tipos

| Tipo | Para qué | Claro: fondo y texto | Oscuro: fondo y texto |
|---|---|---|---|
| Principal | Agregar tarea, Guardar, Crear, Reintentar | `#61593D` y `#FFFFFF` | `#BCAF83` y `#211F1B` |
| Secundario | Cancelar, Cerrar, Seguir editando, Deshacer | `#E4EBF0` y `#425B70` | `#323D47` y `#C9D7E3` |
| Destructivo | Borrar, Restaurar, Descartar | `#FCE8E6` y `#A33D32` | `#4A2724` y `#F3B8B0` |
| Solo ícono | Editar, borrar y desplegar en las vistas y las filas | Sin fondo; oliva suave con el mouse encima | Igual |

Las variantes del tema oscuro se definieron al aplicar la guía y falta validarlas a la vista.

### 14.3. Acciones del bloc

```
[ Borrar ]                    [ Cancelar ] [ Guardar ]
```

- **Guardar:** acción principal, abajo a la derecha.
- **Cancelar:** acción secundaria, a la izquierda de Guardar.
- **Borrar:** acción destructiva, abajo a la izquierda y separada de las otras dos. Dice "Borrar", sin ícono. Aparece solo al editar una tarea existente y pide confirmación.

En toda la app se usa "Borrar", nunca "Eliminar".

### 14.4. Botones redondos para crear

Los de los encabezados Proyectos y Etiquetas: ver [Crear proyectos y etiquetas](#77-crear-proyectos-y-etiquetas).

## 15. Interacciones y animaciones

### 15.1. Principios

Las animaciones dan una respuesta visual inmediata y ayudan a entender los cambios de estado. Son breves, discretas y fluidas.

### 15.2. Duraciones

| Interacción | Duración |
|---|---|
| Completar una tarea | 200 ms |
| Actualizar el progreso | 300 ms |
| Mouse encima de un botón o elemento | 150 ms |
| Pulso del skeleton de carga | 2 s, en bucle |

Si el sistema pide menos movimiento, no hay animaciones.

### 15.3. Estados interactivos

Normal, mouse encima, foco de teclado, presionado, seleccionado y, cuando corresponda, deshabilitado y error.

### 15.4. Respuesta visual

- Los botones cambian de a poco al pasar el mouse.
- Lo seleccionado se distingue siempre.
- El control de la tarea anticipa lo que va a pasar al hacer click.
- La barra de progreso se actualiza de forma fluida.
- Las acciones destructivas tienen su propio color.

## 16. Estados de la interfaz

| Situación | Qué se muestra |
|---|---|
| Al abrir la app | La ventana aparece con la interfaz ya dibujada, y las listas muestran su skeleton hasta que llegan los datos (ver [Carga](#161-carga)) |
| Vista sin tareas | "Sin tareas", y Agregar tarea sigue disponible |
| Todas completadas | "✓ Todo al día" |
| Filtro sin resultados | "Ninguna tarea con este filtro" |
| Cambios sin guardar | Guardar, Descartar y Seguir editando |
| Tarea completada o borrada | Deshacer durante 5 segundos (ver `producto.md`) |

Los errores van en español y sin jerga. Los de validación, junto al campo. Lo que se puede reintentar ofrece "Reintentar". El detalle técnico queda en "Ver detalle".

### 16.1. Carga

- **Ventana:** se crea oculta. Cuando la interfaz ya está dibujada, le pasa a la ventana el color de fondo de la página y recién ahí la muestra. Mientras el webview prepara su primer cuadro, se ve ese color y no el blanco que pone WebKitGTK por defecto. Si por un error la interfaz no la muestra, Rust la muestra a los 3 segundos.
- **Skeleton:** mientras llegan los datos, las listas de Proyectos y Etiquetas de la barra lateral y la lista de tareas muestran su forma en gris.
  - Filas del mismo alto que las reales, para que nada salte cuando llegan los datos: ícono y nombre en la barra lateral; título, proyecto y círculo en la lista de tareas, con sus divisores.
  - Barras de anchos distintos, con extremos redondeados y sin borde, en el color del skeleton (ver [Valores que se agregaron](#34-valores-que-se-agregaron-al-aplicar-la-guía)).
  - Un pulso suave de 2 s, que no se anima si el sistema pide menos movimiento.
  - Para los lectores de pantalla dice "Cargando proyectos…", "Cargando etiquetas…" o "Cargando tareas…".
- **Lo que no tiene skeleton:** los encabezados, los botones, "Todas" y Actores se ven enseguida, porque no dependen de los datos. Los contadores y el progreso aparecen con los datos.
- **Solo al abrir:** después, cambiar de vista es instantáneo y un skeleton solo parpadearía.

## 17. Accesibilidad

### 17.1. Contraste

- Legible en los dos temas, verificado especialmente en el texto secundario, las etiquetas y los botones.
- Los controles de las tareas pendientes se ven siempre.
- Los colores de estado van acompañados de texto o de un símbolo.

Contrastes medidos con la fórmula de WCAG (mínimo 4,5 para texto y 3 para bordes y controles):

| Par | Claro | Oscuro |
|---|---|---|
| Texto principal sobre el panel | 14,7 | 13,4 |
| Texto principal sobre el fondo | 13,0 | 15,4 |
| Texto secundario sobre el panel | 5,5 | 7,4 |
| Texto secundario sobre el fondo | 4,9 | 8,5 |
| Texto secundario sobre el bloc | 5,8 | 6,7 |
| Texto secundario con el mouse encima (barra lateral) | 4,6 | 7,4 |
| Texto principal sobre el seleccionado | 11,4 | 11,3 |
| Botón principal | 7,0 | 7,5 |
| Botón secundario | 5,9 | 7,6 |
| Botón Borrar | 5,5 | 7,7 |
| Texto de error sobre el panel | 6,0 | 7,4 |
| Check sobre verde salvia | 4,9 | 7,4 |
| Verde salvia sobre el panel | 4,6 | 6,4 |
| Verde salvia sobre el fondo de la barra de progreso | 3,5 | 4,5 |
| Verde salvia sobre el fondo general (barra de progreso) | 4,1 | 7,4 |
| Borde gris cálido sobre el panel | 3,4 | 3,5 |
| Borde gris cálido sobre el bloc | 3,6 | 3,2 |
| Foco (oliva) sobre el panel | 6,6 | 6,5 |

### 17.2. Teclado

Todo se recorre con el teclado.

| Tecla | Acción |
|---|---|
| `Tab` | Pasar al siguiente elemento |
| `Shift + Tab` | Volver al anterior |
| `Enter` | Activar la acción elegida |
| `Enter` en el título | Guardar la tarea |
| `Enter` en la descripción | Salto de línea |
| `Ctrl + Enter` | Guardar la tarea |
| `Esc` | Cancelar o cerrar lo que esté activo |

El teclado dentro del bloc y de los autocompletados está en `producto.md`.

### 17.3. Foco

- Siempre visible: un borde oliva de 2 px separado del elemento. En los campos sin recuadro del bloc (título, descripción, actores y etiquetas) es una línea oliva debajo del texto, como en un cuaderno.
- Con contraste suficiente en los dos temas.
- Sigue el orden lógico de la pantalla.

### 17.4. Textos largos

- Los títulos de las tareas se muestran completos.
- Los nombres largos de la barra lateral se cortan con "…" y se ven completos al pasar el mouse.
- Las etiquetas pasan a otra línea cuando no entran.

## 18. Criterios de implementación

### 18.1. Estilos

- Tailwind CSS.
- Colores centralizados y con nombres según su uso.
- Una escala tipográfica compartida.
- Estilos y componentes comunes reutilizados.
- Sin valores repetidos sin necesidad.
- Coherencia entre los dos temas.

### 18.2. Componentes

Botones, campos de texto, selectores, etiquetas, controles para completar, barra de progreso, encabezados, separadores, cuadros de diálogo, mensajes de error e indicadores de foco se ven igual en toda la app.

### 18.3. Dependencias

Toda dependencia nueva de fuentes, íconos o componentes sigue las reglas de `AGENTS.md`.

### 18.4. Verificación

Cada cambio visual se prueba en la app de escritorio (WebKitGTK):
- Tema claro y oscuro.
- Teclado.
- Nombres y títulos largos.
- Listas vacías y con muchas tareas.
- Bloc completo y con errores de validación.
- La ventana en su tamaño mínimo (720×480) y en uno grande.
- La apertura de la app: sin destello blanco y con el skeleton.

## 19. Estado de las definiciones

### Definido y aplicado

- [x] Estética general minimalista y cálida.
- [x] Paleta de colores base.
- [x] Tema claro.
- [x] Dirección visual del tema oscuro cálido.
- [x] Poppins y DM Sans, empaquetadas con la app.
- [x] Escala tipográfica.
- [x] Estilo e íconos, con `lucide-react`.
- [x] Panel principal flotante.
- [x] Organización y separadores de la barra lateral.
- [x] Actores debajo de Etiquetas.
- [x] Botones redondos para crear proyectos y etiquetas.
- [x] Listado compacto con divisores.
- [x] Control para completar a la derecha, con verde salvia al completar.
- [x] Etiquetas con fondo pastel.
- [x] Agregar tarea arriba a la derecha.
- [x] Bloc con todos los campos visibles, del mismo alto, y sus nombres alineados a la izquierda.
- [x] Colores de Guardar, Cancelar y Borrar, y Borrar sin ícono.
- [x] Barra de progreso general.
- [x] Estado de carga: ventana sin destello y skeleton.
- [x] Comportamiento al achicar la ventana.

### Pendiente

- [ ] Diseño gráfico definitivo del logo (hoy hay uno provisorio).
- [ ] Ícono definitivo de la app para el sistema operativo (hoy usa el logo provisorio).
- [ ] Validación visual del tema oscuro y de sus botones.
- [ ] Colores definitivos de las etiquetas en los dos temas.
- [ ] Validación visual del bloc.
- [ ] Diseño detallado de las vistas de proyecto, etiqueta y actores.
- [ ] Diseño detallado de los cuadros de diálogo, de Respaldos y de los mensajes de error.

## 20. En el código

### 20.1. Colores

Están en `src/styles/index.css`, dentro de `@theme`, con nombres según su uso. Cada uno tiene un valor claro y uno oscuro, que se cambia con `prefers-color-scheme`. Por eso los componentes **no** usan `dark:`.

| Guía | Variable | Clases |
|---|---|---|
| background | `--color-background` | Fondo de la página (no hace falta clase) |
| surface | `--color-surface` | `bg-surface` |
| Blanco cálido del bloc | `--color-sheet` | `bg-sheet` |
| text-primary | `--color-ink` | Color por defecto; `text-ink` si hay que volver a él |
| text-secondary | `--color-muted` | `text-muted` |
| divider | `--color-divider` | `border-divider`, `divide-divider`; `bg-divider` en el fondo de la barra de progreso |
| Separador lateral | `--color-separator` | `border-separator` |
| Gris cálido de los controles | `--color-control` | `border-control` |
| Mouse encima | `--color-hover` | `hover:bg-hover` |
| Seleccionado | `--color-selected` | `bg-selected` |
| primary / on-primary | `--color-primary`, `--color-on-primary` | `bg-primary`, `text-on-primary` |
| success | `--color-success`, `--color-on-success` | `bg-success`, `text-on-success` |
| Botón secundario | `--color-secondary`, `--color-on-secondary` | Lo aplica `Button` |
| Botón Borrar | `--color-danger`, `--color-on-danger` | Lo aplica `Button` |
| Error | `--color-error` | `text-error`, `border-error` |
| Skeleton de carga | `--color-skeleton` | Lo aplica `SkeletonBar` |
| Identidad (logo) | `--color-mist`, `--color-ochre`, `--color-olive` | Solo en `Logo` |

Reglas:
- No usar grises ni colores sueltos de Tailwind (`text-neutral-500`, `bg-blue-600`). Los grises del medio de la escala no llegan al contraste en los dos temas. La única excepción es la paleta de etiquetas.
- El texto secundario usa `text-muted`.
- Un color nuevo se agrega en los dos temas a la vez y con su contraste medido.

### 20.2. Tipografía

| Uso | Clases |
|---|---|
| Fuente por defecto | DM Sans (`--font-sans`) |
| Nombre de la app | `font-display text-brand font-semibold` |
| Título de vista | `ViewTitle` (`font-display text-title font-semibold`) |
| Encabezado lateral | `font-display text-xs font-semibold tracking-wider uppercase` |
| Título de tarea | `text-task font-semibold` |
| Proyecto de la tarea | `text-meta` |
| Contadores | `text-meta font-medium` |

### 20.3. Componentes

| Componente | Qué resuelve |
|---|---|
| `Button` | Botones con texto: `primary`, `secondary` (por defecto) y `danger`. `className` le suma clases, por ejemplo para cambiarlo según el ancho del panel |
| `IconButton` | Botones con solo un ícono, con su nombre para lectores de pantalla |
| `ViewTitle` | Título de la vista en el panel |
| `SidebarSection` | Sección de la barra lateral con su encabezado y el botón redondo para crear |
| `SidebarLink` | Elemento de la barra lateral, con su estado seleccionado y su contador |
| `Modal` | Cuadros de diálogo |
| `ErrorNotice` | Aviso de error al pie |
| `FIELD` (`components/field.ts`) | Aspecto y alto de los campos de texto y selectores con recuadro |
| `Select` | Selector con el aspecto de los campos y su propia flecha |
| `CompleteToggle`, `CompletedMark` | Control para completar y su relleno animado al completar |
| `OverallProgress` | Progreso general al pie de la barra lateral. El cálculo está en `features/tasks/progress.ts` |
| `SkeletonBar` | Forma gris de lo que todavía se está cargando, con su pulso |
| `SidebarSkeleton`, `TaskListSkeleton` | Skeleton de una lista de la barra lateral y de la lista de tareas |
| `TagChip`, `TagDot` | Etiqueta con fondo pastel y punto de color |
| `Logo` | Logo provisorio |

Los íconos toman 18 px y trazo 1,75 de `LucideProvider`, en `App.tsx`. Solo se les pone tamaño cuando son distintos (el check, la cruz de quitar).

El foco visible y el color de los controles nativos (radios) están definidos una sola vez en `index.css`. Los campos sin recuadro usan la clase `focus-line`.

## 21. Mantenimiento

- Esta guía se actualiza cuando se aprueban definiciones visuales nuevas o cambian las que hay.
- Antes de crear o cambiar una pantalla, se consulta esta guía y se mantiene la coherencia con el resto.
- Las decisiones nuevas tienen en cuenta los dos temas y los principios de esta guía.
