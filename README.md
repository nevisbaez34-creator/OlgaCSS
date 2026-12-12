<p align="center">
  <img src="https://raw.githubusercontent.com/nevisbaez34-creator/OlgaCSS/main/logo.svg" alt="OlgaCSS Logo" width="540" />
</p>

# OlgaCSS v3.1.0

**OlgaCSS** es un motor CSS nativo ultrarrápido y sin dependencias que unifica la sintaxis de teclados **estadounidenses (US)**, **latinoamericanos (LATAM)** y **españoles (ES)**, incorporando **OlgaStrict** con reporte garantizado en consola, mixins parametrizables, anidamiento profundo, funciones y macros modernas.

* **CDN Oficial:** `https://cdn.jsdelivr.net/gh/nevisbaez34-creator/OlgaCSS/3.1.0/ocss.js`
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
    ¡Hola OlgaCSS v3.1.0 desde CDN!
  </div>

  <style type="text/ocss">
    @olgastrict on;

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

OlgaStrict (Control de errores en consola)
@olgastrict on; / @olgastrict warn; / @olgastrict error; / @olgastrict off;

Detecta bloques o paréntesis sin cerrar, llaves sobrantes, macros desconocidas, declaraciones vacías y falta de ;, enviando los diagnósticos directamente a la consola con línea y sugerencia.

Macros de Layout y Diseño (@comando;)
@centrar; / @centrar-col; — Centra elementos con Flexbox.

@fila; / @fila(12px); — Contenedor en fila con separación opcional.

@columna; / @columna(16px); — Contenedor en columna con separación opcional.

@cuadricula(3, 16px); — Cuadrícula CSS Grid con columnas y separación.

@pantalla; / @llenar; — Dimensiones de pantalla completa o contenedor completo.

@fijo-arriba; / @pegar-arriba(0); / @absoluto(t, r, b, l); — Posicionamiento rápido.

@cristal; / @cristal(14px); — Efecto glassmorphism con desenfoque de fondo.

@gradiente(dir, c1, c2); / @texto-gradiente(c1, c2); — Degradados de fondo y texto.

@borde(ancho, color, estilo); / @espacio(padding, margin); / @aspecto(16/9); — Atajos de estilo.

@sombra(suave | media | fuerte | neon); — Sombras listas para usar.

@truncar; / @ocultar; / @scroll-oculto; — Control de desborde y visibilidad.

@suave; / @suave(0.3s); / @redondo; / @reset; — Transiciones, bordes circulares y reinicio base.

Funciones de Valor, Color y Atajos
$nombre-variable — Equivale a var(--nombre-variable).

fluido(min, max) — Tamaño responsivo con clamp().

oscuro(color, %) / claro(color, %) / alfa(color, %) / mezcla(c1, c2, %) — Ajustes con color-mix().

rem(px) — Convierte píxeles a rem (base 16px).

tam: ancho alto; — Define width y height en una sola línea.

pos: arriba derecha abajo izquierda; — Define las cuatro posiciones en una línea.

Mixins, Anidamiento, Animaciones y API JS
@mixin nombre($arg) ¡ ... ! y @usar nombre(valor); — Bloques reutilizables con o sin parámetros.

Anidamiento (&): Selectores hijos, pseudoclases (&:hover) y reglas @media / @supports anidadas.
@animar(flotar | latido | girar | aparecer | rebote | pulso | sacudir | deslizar, 2s); — Animaciones integradas.

API (window.OlgaCSS): compile(), validate(), minify(), mount(), registerMacro(), setVar(), getVar(), setTheme(), scanDocument() y watch().
@animar(flotar | latido | girar | aparecer | rebote | pulso | sacudir | deslizar, 2s); — Animaciones integradas.

API (window.OlgaCSS): compile(), validate(), minify(), mount(), registerMacro(), setVar(), getVar(), setTheme(), scanDocument() y watch().
