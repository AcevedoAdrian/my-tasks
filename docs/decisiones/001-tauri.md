# 001: Tauri para la app de escritorio

- **Fecha:** 16/12/2026
- **Estado:** aceptada

## Contexto

La app se va a usar principalmente en una PC con Fedora, por una sola persona, que ya sabe TypeScript y lo básico de React. No se quiere usar C, C++, Java, Python ni PHP.

## Opciones

- **Tauri:** liviana, interfaz en TypeScript, parte nativa en Rust.
- **Electron:** casi todo en TypeScript, pero pesada y con mayor consumo de RAM.
- **Wails:** liviana, pero implica aprender Go y tiene una comunidad más chica.
- **PWA:** simple, pero los datos dependen del navegador.

## Decisión

Tauri 2 con React, TypeScript y Vite.

## Consecuencias

- El frontend se puede reutilizar para una versión web más adelante.
- Hay que tener Rust y las dependencias de WebKitGTK para compilar, aunque se escribe poco Rust.
- En Linux la interfaz corre sobre WebKitGTK, así que hay que probarla ahí y no solo en el navegador.
