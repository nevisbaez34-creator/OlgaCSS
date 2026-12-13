<p align="center">
  <img src="https://raw.githubusercontent.com/nevisbaez34-creator/OlgaCSS/main/logo.svg" alt="OlgaCSS Logo" width="540" />
</p>

# OlgaCSS 3.2.0

Español | [English](README.en.md)

Motor CSS sin dependencias, con atajos en español. Escribes CSS normal, usas macros como `@centrar` y OlgaCSS lo convierte en CSS nativo en el navegador.

- **Extensión:** `.ocss`
- **Tipo MIME:** `text/ocss`
- **Archivo del motor:** `ocss.js`

## Instalación por CDN

```html
<script src="https://cdn.jsdelivr.net/gh/nevisbaez34-creator/OlgaCSS/3.2.0/ocss.js"></script>
```

Cada versión vive en su propia carpeta (`3.1.0/`, `3.2.0/`...). Indica siempre el número de versión en el enlace.

## Cómo se usa

### 1. Dentro del HTML

```html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <style type="text/ocss">
        :root {
            $color: #ff6b00;
        }
        body {
            margin: 0;
            min-height: 100vh;
            @centrar;
        }
        h1 {
            color: $color;
            @animar(aparecer);
        }
    </style>
    <script src="https://cdn.jsdelivr.net/gh/nevisbaez34-creator/OlgaCSS/3.2.0/ocss.js"></script>
</head>
<body>
    <h1>¡Hola mundo!</h1>
</body>
</html>
```

### 2. En un archivo `.ocss`

```html
<link type="text/ocss" href="estilos.ocss">
<script src="https://cdn.jsdelivr.net/gh/nevisbaez34-creator/OlgaCSS/3.2.0/ocss.js"></script>
```

El archivo se descarga con `fetch`, así que necesitas un servidor (por ejemplo `python -m http.server`). No funciona abriendo el HTML con doble clic.

### 3. En un atributo

```html
<div ocss="@centrar; padding: 1rem">Hola</div>
```

## Variables

```css
:root {
    $principal: #ff6b00;
}
.boton {
    background: $principal;
}
```

`$principal: ...;` y `--principal: ...;` hacen lo mismo. No se pueden usar variables dentro de la condición de un `@media`.

## Anidamiento

```css
.tarjeta {
    padding: 1rem;
    h2 {
        margin: 0;
    }
    &:hover {
        @sombra(media);
    }
    @media (max-width: 600px) {
        padding: 0.5rem;
    }
}
```

## Mixins

```css
@mixin caja($ancho, $color: red) {
    width: $ancho;
    color: $color;
}
.aviso {
    @usar caja(200px);
}
.error {
    @usar caja(100%, darkred);
}
```

## Macros

Todas terminan en `;`.

| Macro | Qué hace |
|---|---|
| `@centrar;` `@centrar-col;` | Centra con flexbox, en fila o en columna |
| `@fila(8px);` `@columna(8px);` | Flexbox con separación opcional |
| `@cuadricula(3, 16px);` | Cuadrícula de columnas iguales |
| `@pantalla;` `@llenar;` | Ocupa la pantalla o el contenedor |
| `@fijo-arriba;` `@pegar-arriba(0);` | Posición fija o pegajosa arriba |
| `@absoluto;` | Posición absoluta |
| `@espacio(16px, 8px);` | `padding` y `margin` |
| `@aspecto(16 / 9);` | Proporción |
| `@borde(1px, red);` `@redondo;` | Borde y bordes redondeados |
| `@sombra(suave);` | También `media`, `fuerte` y `neon, color` |
| `@cristal(12px);` | Efecto de vidrio |
| `@gradiente(red, blue);` | Fondo degradado |
| `@texto-gradiente(red, blue);` | Texto degradado |
| `@suave(0.3s);` | Transición |
| `@truncar;` `@ocultar;` `@scroll-oculto;` `@reset;` | Utilidades |
| `@animar(latido, 1s);` | Animaciones: `flotar`, `latido`, `girar`, `aparecer`, `rebote`, `pulso`, `sacudir`, `deslizar` |

## Funciones

| Función | Resultado |
|---|---|
| `rem(24)` | `1.5rem` |
| `fluido(1rem, 2rem)` | `clamp()` adaptable |
| `oscuro(red, 20%)` `claro(red, 20%)` | Mezcla con negro o blanco |
| `alfa(red, 50%)` | Transparencia |
| `mezcla(red, blue, 50%)` | Mezcla dos colores |

Atajos de propiedades: `tam: 100px 50px;` (ancho y alto) y `pos: 0 0 auto auto;` (arriba, derecha, abajo, izquierda).

## Errores y modo estricto

Los errores salen en la consola (F12). Puedes cambiarlo al inicio del código:

| Directiva | Efecto |
|---|---|
| `@olgastrict on;` | Muestra los errores (por defecto) |
| `@olgastrict off;` | No revisa errores |
| `@olgastrict error;` | Si hay errores, no compila |

## Signos reservados

Fuera de comillas, comentarios y `url()`, `¿ ?` equivalen a `( )` y `¡ !` a `{ }`. `!important` y los caracteres escapados con `\` se respetan. Pon las URL con espacios o paréntesis entre comillas.

## API de JavaScript

| Método | Uso |
|---|---|
| `OlgaCSS.compile(codigo, { minify: true })` | Devuelve CSS nativo |
| `OlgaCSS.validate(codigo)` | Devuelve `{ valid, diagnostics }` |
| `OlgaCSS.mount(codigo, id)` | Compila y agrega el estilo a la página |
| `OlgaCSS.minify(css)` | Comprime CSS |
| `OlgaCSS.watch()` | Aplica estilos a elementos agregados después |
| `OlgaCSS.live(2000)` | Recarga los `.ocss` al cambiar (solo para desarrollo) |
| `OlgaCSS.scanDocument({ force: true })` | Vuelve a leer y descargar todo |
| `OlgaCSS.setVar(nombre, valor)` `OlgaCSS.getVar(nombre)` | Cambia o lee variables |
| `OlgaCSS.setTheme("oscuro")` | Pone `data-tema="oscuro"` en `<html>` |
| `OlgaCSS.registerMacro(nombre, funcion)` | Crea tu propia macro |

`live()` devuelve una función para detenerlo:

```js
const detener = OlgaCSS.live(2000);
detener();
```

## Precompilar (opcional)

No es obligatorio. Si quieres que los visitantes no compilen nada, genera el CSS con `OlgaCSS.compile()` y pégalo en un `<style>` normal.

## Licencia

Apache License 2.0. Ver los archivos `LICENSE` y `NOTICE`.

El nombre "OlgaCSS" identifica la versión oficial de este proyecto. Las versiones modificadas deben usar otro nombre.
