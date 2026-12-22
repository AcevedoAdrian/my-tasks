# Convenciones

## Idioma

| Qué | Idioma | Ejemplo |
|---|---|---|
| Código: variables, funciones, archivos | Inglés | `createTask` |
| Commits y nombres de ramas | Inglés | `feat(tasks): add task form` |
| Documentación | Español | Este archivo |
| Textos de la interfaz | Español | "Agregar tarea" |

## Código limpio

- Nombres que digan qué es o qué hace: `pendingTasks`, no `data2`.
- Funciones cortas, que hagan una sola cosa.
- Retornos tempranos en lugar de `if` anidados.
- Sin `any`. Si no se conoce el tipo, `unknown` y validar con Zod.
- Sin números ni strings mágicos: `UNDO_TIMEOUT_MS`, no `5000`.
- Los comentarios explican **por qué**. El **qué** se tiene que entender leyendo el código.
- No duplicar lógica, pero tampoco abstraer antes de que haga falta.
- No dejar código muerto ni comentado: para eso está git.

## SOLID

Se aplica con criterio. Dos principios siempre, el resto cuando aporte.

### Siempre

**S, responsabilidad única.** Cada módulo tiene un solo motivo para cambiar.
- Un componente muestra UI.
- Un store maneja estado.
- Un repository lee y escribe datos.

**D, inversión de dependencias.** El código depende de interfaces, no de implementaciones.

```ts
// Bien: el store conoce la interfaz
const tasks = await taskRepository.findByProject(projectId)

// Mal: el store conoce cómo se obtienen los datos
const tasks = await invoke("find_tasks_by_project", { projectId })
```

### Cuando aporte

- **O, abierto/cerrado:** poder extender sin reescribir lo que funciona.
- **L, sustitución de Liskov:** cualquier implementación de un repository se puede usar en lugar de otra.
- **I, segregación de interfaces:** interfaces chicas, por ejemplo un repository por feature.

No crear capas, clases o interfaces solo para cumplir con un principio.

## React

- Componentes funcionales y hooks.
- Un componente por archivo, en `PascalCase.tsx`.
- Lo que usa una sola feature vive en esa feature. Lo que usan varias, en `src/components/`.
- Estilos con clases de Tailwind, siguiendo `guia-de-estilos.md`: los colores, la tipografía y los componentes comunes salen de ahí, no de clases sueltas.
- Todo componente tiene que verse bien en tema claro y en oscuro.

## Rust

- Formato con `rustfmt` y revisión con Clippy.
- El SQL se escribe solo en Rust. Las operaciones con varios cambios van en una transacción.

## Nombres de datos

`snake_case` en SQLite y Rust, `camelCase` en TypeScript. Rust convierte al enviar los datos.

## Validación y errores

- TypeScript valida los formularios y las respuestas con Zod. Rust y la base controlan las reglas críticas.
- Si falla un guardado, no se pierde lo escrito.
- Una operación con varios cambios se aplica entera o no se aplica.
- Los mensajes van en español y sin jerga. Un nombre repetido se distingue de un problema con la base.
- Lo que falla se puede reintentar, cuando corresponda.

El comportamiento en pantalla está en `producto.md`.

## Tests

- Se escriben **junto con** cada funcionalidad (no TDD).
- Los de TypeScript viven en `__tests__/` dentro de su feature.
- Se testea el comportamiento (qué ve o qué obtiene quien lo usa), no los detalles internos.
- El nombre describe el caso: `it("hides the task after the undo timeout")`.

| Qué se prueba | Con qué |
|---|---|
| Validaciones, nombres y fechas | Vitest |
| Componentes y stores (con un repository de prueba) | Vitest y Testing Library |
| SQL, migraciones y transacciones | `cargo test`, con una base SQLite temporal |
| Integración en la app y RPM instalado en Fedora | A mano, con una lista de verificación |

## Cuándo está terminada una funcionalidad

- Pasan el formato, el linter y los tests, de TypeScript y de Rust.
- Se probó en la app, en tema claro y oscuro.
- La documentación está al día.

## Git

### Ramas

```
main                         ← estable, la versión que se usa
 └── dev                     ← integración
      ├── feat/tasks-crud    ← trabajo en curso
      └── ...
```

- Formato: `<type>/<short-description>`, en inglés, minúsculas y con guiones.
- Toda rama de trabajo sale de `dev` y vuelve a `dev` cuando funciona y pasan los tests. Después se borra.
- `dev` pasa a `main` cuando hay una versión para usar, con un tag: `v0.1.0`.

### Commits

[Conventional Commits](https://www.conventionalcommits.org/), en inglés:

```
<type>[optional scope]: <description>
```

| Type | Para qué | Ejemplo |
|---|---|---|
| `feat` | Funcionalidad nueva | `feat(tasks): add task creation form` |
| `fix` | Corrección de un bug | `fix(tags): prevent duplicate tag names` |
| `refactor` | Cambio interno, mismo comportamiento | `refactor(data): extract sqlite connection` |
| `test` | Tests | `test(projects): add repository tests` |
| `docs` | Documentación | `docs: update project status` |
| `style` | Formato del código | `style: run oxfmt` |
| `build` | Build o empaquetado | `build: add rpm target` |
| `chore` | Mantenimiento y configuración | `chore: configure oxlint` |

Scopes: `projects`, `tasks`, `tags`, `actors`, `data`, `ui`.
