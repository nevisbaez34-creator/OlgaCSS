<p align="center">
  <img src="https://raw.githubusercontent.com/nevisbaez34-creator/OlgaCSS/main/logo.svg" alt="OlgaCSS Logo" width="540" />
</p>
# OlgaCSS v2.0

**OlgaCSS** es un motor CSS nativo ultrarrápido y sin dependencias que unifica la sintaxis de teclados **estadounidenses (US)**, **latinoamericanos (LATAM)** y **españoles (ES)**, añadiendo macros de diseño, funciones de color, mixins, anidamiento y utilidades modernas.

* **CDN Oficial:** `https://cdn.jsdelivr.net/gh/nevisbaez34-creator/OlgaCSS/ocss.js`
* **Extensión de archivo:** `.ocss`
* **Tipo MIME:** `text/ocss`

---

## Instalación por CDN

Incluye el script oficial desde jsDelivr en el `<head>` de tu HTML:

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mi proyecto con OlgaCSS</title>
  <script src="[https://cdn.jsdelivr.net/gh/nevisbaez34-creator/OlgaCSS/ocss.js](https://cdn.jsdelivr.net/gh/nevisbaez34-creator/OlgaCSS/ocss.js)"></script>
  <!-- Hoja externa opcional -->
  <link rel="stylesheet" type="text/ocss" href="ejemplo.ocss" />
</head>
<body>
  <div ocss="background： #1e293b； color： white； padding： 20px； @redondo；">
    ¡Hola OlgaCSS desde CDN!
  </div>

  <style type="text/ocss">
    .caja ¡
      background： #0284c7；
      padding： 16px；
      border-radius： 12px；
    !
  </style>
</body>
</html>
Referencia de Sintaxis y Comandos
Signos Universales de Teclado (US / LATAM / ES)
Bloques: { }, ¡ !, ｛ ｝

Paréntesis / Funciones: ( ), ¿ ?, （ ）, 〔 〕, ⦅ ⦆

Corchetes: [ ], 【 】, ［ ］

Comillas: " ", ' ', « », “ ”, ‘ ’

Puntuación: :, ：, ;, ；, ,, ，, ., ．, ·

Operadores: + ＋, - － — –, * ＊ ×, / ／ ÷, = ＝

Comentarios: // comentario de línea y /* comentario de bloque */

Macros de Layout y Diseño (@comando;)
@centrar; / @centrar-col; — Centra elementos con Flexbox.

@fila; / @fila(12px); — Contenedor en fila con separación opcional.

@columna; / @columna(16px); — Contenedor en columna con separación opcional.

@cuadricula(3, 16px); — Cuadrícula CSS Grid con columnas y separación.

@pantalla; / @llenar; — Dimensiones de pantalla completa o contenedor completo.

@fijo-arriba; — Barra fija en la parte superior (z-index: 1000).

@cristal; / @cristal(14px); — Efecto glassmorphism con desenfoque de fondo.

@sombra(suave | media | fuerte); — Sombras listas para usar.

@truncar; / @ocultar; — Corte de texto con puntos suspensivos u ocultamiento.

@suave; / @suave(0.3s); / @reset; — Transiciones suaves y reinicio base.

@redondo; — Borde circular (border-radius: 9999px).

Funciones de Valor, Color y Atajos
$nombre-variable — Equivale a var(--nombre-variable).

fluido(min, max) — Tamaño responsivo con clamp().

oscuro(color, %) / claro(color, %) / alfa(color, %) — Ajustes de color con color-mix().

tam: ancho alto; — Define width y height en una sola línea.

pos: arriba derecha abajo izquierda; — Define las cuatro posiciones en una línea.

Mixins, Anidamiento, Animaciones y API JS
@mixin nombre ¡ ... ! y @usar nombre; — Reutilización de bloques de estilos.

Anidamiento (&): Selectores hijos y pseudoclases (&:hover) dentro del bloque padre.

@animar(flotar | latido | girar | aparecer, 2s); — Animaciones integradas.

API (window.OlgaCSS): compile(), minify(), mount(), setVar(), getVar(), setTheme(), scanDocument() y watch().
