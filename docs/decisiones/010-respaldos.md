# 010: Respaldos

- **Fecha:** 21/12/2026
- **Estado:** aceptada

## Contexto

La app reemplaza al cuaderno: perder la base es perder las tareas. La pantalla de papelera todavía no está y no hay sincronización.

## Decisión

- Copia automática al abrir, una por día, y antes de cada migración. Se conservan las últimas 7.
- Botones en la app para exportar y restaurar, eligiendo el archivo con `tauri-plugin-dialog`.
- Restaurar reemplaza todos los datos: pide confirmación y antes guarda una copia de los actuales.

## Consecuencias

- Las copias automáticas están en el mismo disco que la base. Ante una falla del disco solo sirve lo exportado a otro lado.
- Si falla la copia diaria, la app abre igual. Si falla la copia previa a una migración, no migra.
- Cada intento de abrir con una migración que falla hace otra copia, así que puede desplazar a las más viejas. Los datos copiados son los mismos que están en la base.
- El respaldo automático se hace en la etapa 2, antes de cargar datos reales. Los botones, en la etapa 7.

## Cómo se implementó (etapa 7)

- Los selectores de archivo se abren desde Rust con `tauri-plugin-dialog`. No hace falta el paquete de JavaScript ni permisos del plugin en `capabilities/`, y restaurar y exportar se pueden probar sin abrir un diálogo.
- Restaurar prepara y comprueba una copia del archivo elegido antes de tocar los datos: si no sirve, no cambia nada. Los datos que reemplaza se guardan con un prefijo propio (`-before-restore`) para que las copias de cada día no los desplacen.
- Exportar nunca puede escribir sobre la base en uso.
- Si no se puede abrir la base, la pantalla de error ofrece restaurar. Los datos que no se pudieron abrir se copian tal cual antes de reemplazarlos.
