# 003: Oxlint + Oxfmt

- **Fecha:** 16/12/2026
- **Estado:** aceptada

## Contexto

Se necesita un linter y un formateador que funcionen con TypeScript 7.

## Opciones

- **ESLint + Prettier:** a esta fecha `typescript-eslint` exige TypeScript < 6.1.
- **Biome:** una sola herramienta, estable.
- **Oxlint + Oxfmt:** muy rápidos, con linting con tipos a través de `oxlint-tsgolint`.

## Decisión

Oxlint + `oxlint-tsgolint` + Oxfmt. Se había recomendado Biome por simplicidad y se eligió esta opción.

## Consecuencias

- Son dos herramientas para configurar.
- Oxfmt todavía no llegó a la 1.0: una actualización podría cambiar el formato del código.
