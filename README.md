# Mis tareas

Aplicación de escritorio para Fedora que permite llevar las tareas de trabajo organizadas en **proyectos** y **tareas**, clasificadas con **etiquetas**.

```
Desarrollo                                  ← proyecto
├── [✓] Actualizar SSL    [Web] [Seguridad] ← tarea con etiquetas
├── [ ] Migrar landing    [Web]
└── [ ] Revisar antispam  [Correo]
```

## Estado

En fase de definición. Todavía no hay código. Ver [docs/estado.md](docs/estado.md).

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

Se va a completar en la etapa de proyecto base, cuando existan los scripts.

## Documentación

| Quiero saber | Archivo |
|---|---|
| En qué estamos y qué falta | [docs/estado.md](docs/estado.md) |
| Qué hace la app y qué no | [docs/producto.md](docs/producto.md) |
| Tecnologías, estructura y modelo de datos | [docs/arquitectura.md](docs/arquitectura.md) |
| Cómo se escribe el código y se usa git | [docs/convenciones.md](docs/convenciones.md) |
| Qué queremos a futuro | [docs/roadmap.md](docs/roadmap.md) |
| Por qué se decidió cada cosa | [docs/decisiones/](docs/decisiones/) |
