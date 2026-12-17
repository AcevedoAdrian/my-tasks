# Mis tareas

Aplicación de escritorio para Fedora que permite llevar las tareas de trabajo organizadas en **proyectos** y **tareas**, clasificadas con **etiquetas**.

```
Desarrollo                                  ← proyecto
├── [✓] Actualizar SSL    [Web] [Seguridad] ← tarea con etiquetas
├── [ ] Migrar landing    [Web]
└── [ ] Revisar antispam  [Correo]
```

## Estado

En desarrollo, hacia la primera versión (`v0.1.0`). Ver [docs/estado.md](docs/estado.md).

## Requisitos

| Herramienta | Versión |
|---|---|
| Node | 26.15.0 |
| pnpm | 12.29.0 |
| Bun | 1.4.5 |
| Rust | 1.100.1 |

Además, las [dependencias de sistema de Tauri para Fedora](https://v2.tauri.app/start/prerequisites/):

```sh
sudo dnf install webkit2gtk4.1-devel openssl-devel curl wget file \
  libappindicator-gtk3-devel librsvg2-devel libxdo-devel
sudo dnf group install c-development
```

## Cómo correrla

```sh
pnpm install   # la primera vez
bun run app    # abre la app de escritorio en modo desarrollo
```

La primera vez tarda más, porque compila la parte de Rust.

| Comando | Qué hace |
|---|---|
| `bun run app` | App de escritorio, se recarga al editar |
| `bun run check` | Formato, linter, tipos y tests, todo junto |
| `bun run test:watch` | Tests, se vuelven a correr al editar |
| `bun run format` | Formatea el código con Oxfmt |
| `bun run lint` | Oxlint, con reglas que usan los tipos |
| `bun run typecheck` | Chequeo de tipos con TypeScript |
| `bun run build` | Build del frontend en `dist/` |

## Documentación

| Quiero saber | Archivo |
|---|---|
| En qué estamos y qué falta | [docs/estado.md](docs/estado.md) |
| Qué hace la app y qué no | [docs/producto.md](docs/producto.md) |
| Tecnologías, estructura y modelo de datos | [docs/arquitectura.md](docs/arquitectura.md) |
| Cómo se escribe el código y se usa git | [docs/convenciones.md](docs/convenciones.md) |
| Qué queremos a futuro | [docs/roadmap.md](docs/roadmap.md) |
| Por qué se decidió cada cosa | [docs/decisiones/](docs/decisiones/) |
