# 011: Guía de estilos

- **Fecha:** 22/12/2026
- **Estado:** aceptada

## Contexto

Hasta la etapa 8 la interfaz usaba los grises y azules de Tailwind, con una variante `dark:` en cada componente. Al medir los contrastes, el gris secundario no llegaba al mínimo en el tema oscuro. Además, cada pantalla elegía sus colores por su cuenta.

Se aprobó una guía de estilos (`guia-de-estilos.md`) con:
- una paleta cálida propia para los dos temas;
- las fuentes Poppins y DM Sans;
- íconos lineales;
- una distribución nueva: panel flotante, botones redondos para crear, control para completar a la derecha.

## Decisión

- **Colores con nombre según su uso**, definidos una sola vez en `src/styles/index.css`:
  - Cada color tiene un valor claro y uno oscuro, que cambian con `prefers-color-scheme`.
  - Los componentes usan `bg-surface`, `text-muted`, `bg-primary`, etc., sin `dark:`.
  - Los grises y colores sueltos de Tailwind no se usan. Solo queda la paleta de etiquetas, que todavía no tiene valores propios.
- **Fuentes empaquetadas con `@fontsource`**, solo los subconjuntos latinos y los pesos que se usan:
  - La app funciona sin internet, así que no se pueden pedir a un servidor.
  - Los paquetes evitan copiar y actualizar archivos a mano.
- **Íconos con `lucide-react`**, que ya estaba en el proyecto y cumple el estilo de la guía. El tamaño y el trazo se configuran una sola vez con `LucideProvider`.
- **Componentes comunes** para lo que se repite: `Button`, `IconButton`, `ViewTitle`, `SidebarSection`, `CompleteToggle` y `FIELD`.
- Cuando la guía y `producto.md` decían cosas distintas sobre la distribución, valió la guía, y `producto.md` se actualizó.
- En toda la app se dice "Borrar", también en el bloc, donde la guía decía "Eliminar".

## Consecuencias

- **Un color nuevo** se agrega en los dos temas a la vez y con el contraste medido. La tabla está en la guía.
- **Valores agregados:** algunos estados que la guía nombra sin dar el valor se definieron al aplicarla, con contraste medido. Son el seleccionado, el hover, el gris de los controles, el texto sobre los botones en el tema oscuro y los botones secundario y Borrar en el oscuro. Falta validarlos a la vista.
- **Contadores de la barra lateral:** sobre el elemento seleccionado usan el color del texto principal. El gris secundario no llega al contraste sobre el fondo oliva.
- **Tamaño de la app:** las fuentes suman unos 70 kB.
- **Pendientes de la guía:**
  - El progreso general es una funcionalidad nueva y va en su propia rama.
  - El logo es provisorio.
  - Faltan los colores de las etiquetas.
