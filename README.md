# Mis tareas

Aplicación de escritorio para Fedora que reemplaza al cuaderno de tareas de trabajo, para saber qué está pendiente.

- Las tareas se agrupan en **proyectos**.
- Se clasifican con **etiquetas**.
- Pueden indicar qué **actores** (direcciones, áreas, prosecretarías) están involucrados.
- Pueden llevar el número de la **Actuación simple (A/S)** que las originó.

```
Desarrollo                                  ← proyecto
├── [✓] Actualizar SSL    [Web] [Seguridad] ← tarea con etiquetas
├── [ ] Migrar landing    [Web]
└── [ ] Revisar antispam  [Correo]
```

## Estado

Primera versión: `v0.1.0`. Ver [docs/estado.md](docs/estado.md).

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
| `bun run check` | Formato, linter, tipos y tests de TypeScript y Rust, todo junto |
| `bun run check:rust` | Solo los controles de Rust |
| `bun run test:watch` | Tests, se vuelven a correr al editar |
| `bun run format` | Formatea el código con Oxfmt |
| `bun run lint` | Oxlint, con reglas que usan los tipos |
| `bun run typecheck` | Chequeo de tipos con TypeScript |
| `bun run build` | Build del frontend en `dist/` |

## Cómo instalarla

```sh
bun run tauri build   # genera el RPM
sudo dnf install ./src-tauri/target/release/bundle/rpm/mis-tareas-0.1.0-1.x86_64.rpm
```

Queda en el menú como **Mis tareas**. Para sacarla, `sudo dnf remove mis-tareas`: los datos no se borran, porque están en la carpeta personal.

Antes de publicar una versión se recorre la [lista de verificación](docs/verificacion.md).

## Respaldos

La app guarda una copia por día en `~/.local/share/com.mistareas.desktop/backups/` (en desarrollo, `backups-dev/`). Desde el botón **Respaldos**, al pie de la barra lateral, se puede exportar una copia a otro lugar y restaurarla.

Para restaurar a mano, si la app no abre:

1. Cerrar la app.
2. En `~/.local/share/com.mistareas.desktop/`, mover a otra carpeta `mis-tareas.db` y, si existen, los archivos `mis-tareas.db-wal`, `mis-tareas.db-shm` y `mis-tareas.db-journal`.
3. Copiar ahí la copia elegida con el nombre `mis-tareas.db`.
4. Abrir la app.

## Documentación

| Quiero saber | Archivo |
|---|---|
| En qué estamos y qué falta | [docs/estado.md](docs/estado.md) |
| Qué hace la app y qué no | [docs/producto.md](docs/producto.md) |
| Tecnologías, estructura y modelo de datos | [docs/arquitectura.md](docs/arquitectura.md) |
| Cómo se escribe el código y se usa git | [docs/convenciones.md](docs/convenciones.md) |
| Qué se prueba a mano antes de una versión | [docs/verificacion.md](docs/verificacion.md) |
| Qué queremos a futuro | [docs/roadmap.md](docs/roadmap.md) |
| Por qué se decidió cada cosa | [docs/decisiones/](docs/decisiones/) |
