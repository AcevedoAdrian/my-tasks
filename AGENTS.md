# AGENTS.md

Reglas para trabajar en `mis-tareas`, una app de escritorio de tareas (Tauri 2 + React + TypeScript + SQLite).

## Antes de empezar

1. Leer `docs/estado.md` para saber en qué se está trabajando.
2. Leer el documento del índice que corresponda a la tarea.
3. Si un pedido contradice una decisión de `docs/decisiones/`, avisar antes de seguir.

## Reglas

- **Versiones:** usar siempre las últimas versiones de paquetes, herramientas y lenguajes. Verificarlas en la fuente, no de memoria.
- **Paquetes:** preguntar antes de agregar cualquier paquete que no esté en `docs/arquitectura.md`. No usar shadcn/ui.
- **Gestor de paquetes:** pnpm para instalar, Bun para correr scripts.
- **Arquitectura:** los componentes no acceden a SQLite. El flujo es componente → store → repository.
- **Idioma:** código y commits en inglés. Documentación e interfaz en español.
- **Tests:** cada funcionalidad se entrega con sus tests.
- **Git:** ramas desde `dev`, Conventional Commits.
- **Producto:** la app de referencia es Super Productivity. Ver cómo lo resuelve antes de proponer una funcionalidad o pantalla nueva.
- **Alcance:** lo que está en `docs/roadmap.md` no se implementa hasta que se pida.

## Al terminar

- Actualizar `docs/estado.md`: qué se hizo, cómo y qué falta.
- Si cambió la estructura, actualizar `docs/arquitectura.md`.
- Si se tomó una decisión importante, agregar un ADR en `docs/decisiones/`.

## Índice

- `docs/estado.md`: en qué estamos, qué se hizo, qué falta
- `docs/producto.md`: qué hace la app y qué no
- `docs/arquitectura.md`: stack, estructura, modelo de datos
- `docs/convenciones.md`: código limpio, SOLID, tests, git
- `docs/guia-de-estilos.md`: colores, tipografía, íconos, componentes de la interfaz y cómo se aplican en el código
- `docs/verificacion.md`: qué se prueba a mano con el RPM instalado
- `docs/roadmap.md`: ideas a futuro
- `docs/decisiones/001-tauri.md`: por qué Tauri
- `docs/decisiones/002-sqlite-sin-orm.md`: por qué SQLite sin ORM y con el SQL en Rust
- `docs/decisiones/003-oxlint-oxfmt.md`: por qué Oxlint + Oxfmt
- `docs/decisiones/004-features-y-repository.md`: por qué esta estructura
- `docs/decisiones/005-borrado-logico.md`: por qué `deleted_at` y UUID
- `docs/decisiones/006-etiquetas-en-lugar-de-temas.md`: por qué etiquetas en lugar de temas
- `docs/decisiones/007-proyecto-por-defecto.md`: por qué existe el proyecto "Sin proyecto"
- `docs/decisiones/008-actores-como-campo-propio.md`: por qué los actores no son etiquetas
- `docs/decisiones/009-nombres-unicos.md`: cómo se evitan los nombres duplicados
- `docs/decisiones/010-respaldos.md`: cómo se protegen los datos
- `docs/decisiones/011-guia-de-estilos.md`: colores propios, fuentes empaquetadas e íconos
