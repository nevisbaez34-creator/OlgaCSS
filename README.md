# OlgaCSS v2.0

**OlgaCSS** es un motor CSS nativo ultrarrápido y sin dependencias que unifica la sintaxis de teclados **estadounidenses (US)**, **latinoamericanos (LATAM)** y **españoles (ES)**, añadiendo más de 50 macros, funciones de color, mixins, anidamiento y utilidades modernas.

## Extensión Oficial y MIME Type
* **Extensión de archivo:** `.ocss`
* **Tipo MIME:** `text/ocss`
* **Motor en tiempo de ejecución:** `ocss.js`

---

## Instalación Rápida

Incluye `el CDN ` en el `<head>` de tu HTML y enlaza tus hojas `.ocss` o escribe bloques directamente:

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <script src="https://cdn.jsdelivr.net/gh/nevisbaez34-creator/OlgaCSS/ocss.js"></script>
  <!-- Archivo externo .ocss -->
  <link rel="stylesheet" type="text/ocss" href="estilos.ocss" />
</head>
<body>
  <!-- Atributo inline ocss -->
  <div ocss="background： #1e293b； color： white； padding： 20px； @redondo；">
    ¡Hola OlgaCSS!
  </div>

  <!-- Bloque interno .ocss -->
  <style type="text/ocss">
    .caja ¡
      background： #0284c7；
      padding： 16px；
      border-radius： 12px；
    !
  </style>
Tabla de Comandos y Sintaxis (55 Funciones)1. Signos Universales de Teclado (US / LATAM / ES)CategoríaSignos soportados en OlgaCSSEquivalente CSS NativoBloques{ }, ¡ !, ｛ ｝{ }Paréntesis / Funciones( ), ¿ ?, （ ）, 〔 〕, ⦅ ⦆( )Corchetes[ ], 【 】, ［ ］[ ]Comillas" ", ' ', « », “ ”, ‘ ’" " / ' 'Puntuación:, ：, ;, ；, ,, ，, ., ．, ·:, ;, ,, .Operadores+ ＋, - － — –, * ＊ ×, / ／ ÷, = ＝+, -, *, /, =Comentarios// comentario de línea y /* bloque *//* comentario */2. Macros de Layout y Diseño (@comando;)@centrar; — Centra hijos horizontal y verticalmente con Flexbox.@centrar-col; — Centra hijos en columna con Flexbox.@fila; / @fila(12px); — display: flex; flex-direction: row; con gap opcional.@columna; / @columna(16px); — display: flex; flex-direction: column; con gap opcional.@cuadricula(3, 16px); — Crea un CSS Grid de 3 columnas iguales con gap de 16px.@pantalla; — width: 100vw; height: 100vh;.@llenar; — width: 100%; height: 100%;.@fijo-arriba; — Posiciona una barra fija en la parte superior (z-index: 1000).@cristal; / @cristal(16px); — Efecto Glassmorphism con desenfoque de fondo.@sombra(suave); / @sombra(media); / @sombra(fuerte); — Sombras listas para usar.@truncar; — Recorta texto largo en una línea con ....@ocultar; — Oculta el elemento (display: none !important).@suave; / @suave(0.4s); — Transición suave con curva cubic-bezier.@redondo; — Borde circular perfecto (border-radius: 9999px).@reset; — Reinicia margin: 0; padding: 0; box-sizing: border-box;.3. Funciones de Valor, Color y Atajos$nombre-variable — Se compila automáticamente a var(--nombre-variable).fluido(1rem, 2.5rem) — Genera tipografía o tamaños responsivos con clamp().oscuro(#38bdf8, 30%) — Oscurece cualquier color usando color-mix().claro(#38bdf8, 25%) — Aclara cualquier color usando color-mix().alfa(#38bdf8, 40%) — Aplica transparencia a cualquier color hexadecimal o nombre.tam: 200px 100px; — Define width: 200px; height: 100px; en una propiedad.pos: 0 0 auto 0; — Define top, right, bottom y left de una vez.4. Mixins, Anidamiento y Animaciones@mixin nombre ¡ ... ! y @usar nombre; — Reutiliza bloques de estilos.Anidamiento (&): Escribe selectores hijos o pseudoclases (&:hover) dentro del bloque padre.@animar(flotar, 3s); — Animaciones integradas: flotar, latido, girar y aparecer.5. API JavaScript (window.OlgaCSS)OlgaCSS.compile(codigo, { minify: true }) — Compila código .ocss a string CSS nativo.OlgaCSS.minify(css) — Minifica CSS nativo.OlgaCSS.mount(codigo, "mi-id") — Compila e inyecta el resultado en el <head>.OlgaCSS.setVar("primario", "#ff0055") — Cambia una variable CSS en tiempo real.OlgaCSS.getVar("primario") — Lee el valor actual de una variable CSS.OlgaCSS.setTheme("oscuro") — Cambia el atributo data-tema del documento.OlgaCSS.scanDocument() — Escanea y compila todos los .ocss, <style type="text/ocss"> y atributos ocss="".OlgaCSS.watch() — Activa un MutationObserver para compilar elementos dinámicos automáticamente.
</body>
</html>
Tabla de Comandos y Sintaxis (55 Funciones)1. Signos Universales de Teclado (US / LATAM / ES)CategoríaSignos soportados en OlgaCSSEquivalente CSS NativoBloques{ }, ¡ !, ｛ ｝{ }Paréntesis / Funciones( ), ¿ ?, （ ）, 〔 〕, ⦅ ⦆( )Corchetes[ ], 【 】, ［ ］[ ]Comillas" ", ' ', « », “ ”, ‘ ’" " / ' 'Puntuación:, ：, ;, ；, ,, ，, ., ．, ·:, ;, ,, .Operadores+ ＋, - － — –, * ＊ ×, / ／ ÷, = ＝+, -, *, /, =Comentarios// comentario de línea y /* bloque *//* comentario */2. Macros de Layout y Diseño (@comando;)@centrar; — Centra hijos horizontal y verticalmente con Flexbox.@centrar-col; — Centra hijos en columna con Flexbox.@fila; / @fila(12px); — display: flex; flex-direction: row; con gap opcional.@columna; / @columna(16px); — display: flex; flex-direction: column; con gap opcional.@cuadricula(3, 16px); — Crea un CSS Grid de 3 columnas iguales con gap de 16px.@pantalla; — width: 100vw; height: 100vh;.@llenar; — width: 100%; height: 100%;.@fijo-arriba; — Posiciona una barra fija en la parte superior (z-index: 1000).@cristal; / @cristal(16px); — Efecto Glassmorphism con desenfoque de fondo.@sombra(suave); / @sombra(media); / @sombra(fuerte); — Sombras listas para usar.@truncar; — Recorta texto largo en una línea con ....@ocultar; — Oculta el elemento (display: none !important).@suave; / @suave(0.4s); — Transición suave con curva cubic-bezier.@redondo; — Borde circular perfecto (border-radius: 9999px).@reset; — Reinicia margin: 0; padding: 0; box-sizing: border-box;.3. Funciones de Valor, Color y Atajos$nombre-variable — Se compila automáticamente a var(--nombre-variable).fluido(1rem, 2.5rem) — Genera tipografía o tamaños responsivos con clamp().oscuro(#38bdf8, 30%) — Oscurece cualquier color usando color-mix().claro(#38bdf8, 25%) — Aclara cualquier color usando color-mix().alfa(#38bdf8, 40%) — Aplica transparencia a cualquier color hexadecimal o nombre.tam: 200px 100px; — Define width: 200px; height: 100px; en una propiedad.pos: 0 0 auto 0; — Define top, right, bottom y left de una vez.4. Mixins, Anidamiento y Animaciones@mixin nombre ¡ ... ! y @usar nombre; — Reutiliza bloques de estilos.Anidamiento (&): Escribe selectores hijos o pseudoclases (&:hover) dentro del bloque padre.@animar(flotar, 3s); — Animaciones integradas: flotar, latido, girar y aparecer.5. API JavaScript (window.OlgaCSS)OlgaCSS.compile(codigo, { minify: true }) — Compila código .ocss a string CSS nativo.OlgaCSS.minify(css) — Minifica CSS nativo.OlgaCSS.mount(codigo, "mi-id") — Compila e inyecta el resultado en el <head>.OlgaCSS.setVar("primario", "#ff0055") — Cambia una variable CSS en tiempo real.OlgaCSS.getVar("primario") — Lee el valor actual de una variable CSS.OlgaCSS.setTheme("oscuro") — Cambia el atributo data-tema del documento.OlgaCSS.scanDocument() — Escanea y compila todos los .ocss, <style type="text/ocss"> y atributos ocss="".OlgaCSS.watch() — Activa un MutationObserver para compilar elementos dinámicos automáticamente.
