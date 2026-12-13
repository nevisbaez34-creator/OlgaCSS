# OlgaCSS 3.2.0

[Español](README.md) | English

A dependency-free CSS engine with shortcuts in Spanish. You write normal CSS, use macros such as `@centrar` ("center"), and OlgaCSS turns it into native CSS in the browser.

- **File extension:** `.ocss`
- **MIME type:** `text/ocss`
- **Engine file:** `ocss.js`

Macro names and error messages are in Spanish. The tables below explain each one.

## Install from CDN

```html
<script src="https://cdn.jsdelivr.net/gh/nevisbaez34-creator/OlgaCSS/3.2.0/ocss.js"></script>
```

Each version lives in its own folder (`3.1.0/`, `3.2.0/`...). Always include the version number in the link.

## Usage

### 1. Inside HTML

```html
<!DOCTYPE html>
<html lang="en">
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
    <h1>Hello world!</h1>
</body>
</html>
```

### 2. In a `.ocss` file

```html
<link type="text/ocss" href="styles.ocss">
<script src="https://cdn.jsdelivr.net/gh/nevisbaez34-creator/OlgaCSS/3.2.0/ocss.js"></script>
```

The file is loaded with `fetch`, so you need a server (for example `python -m http.server`). Opening the HTML file with a double click will not work.

### 3. In an attribute

```html
<div ocss="@centrar; padding: 1rem">Hello</div>
```

## Variables

```css
:root {
    $main: #ff6b00;
}
.button {
    background: $main;
}
```

`$main: ...;` and `--main: ...;` do the same thing. Variables cannot be used inside a `@media` condition.

## Nesting

```css
.card {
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

Define them with `@mixin` and apply them with `@usar` ("use"). Parameters can have default values.

```css
@mixin box($width, $color: red) {
    width: $width;
    color: $color;
}
.notice {
    @usar box(200px);
}
.error {
    @usar box(100%, darkred);
}
```

## Macros

All of them end with `;`.

| Macro | What it does |
|---|---|
| `@centrar;` `@centrar-col;` | Centers with flexbox, in a row or a column |
| `@fila(8px);` `@columna(8px);` | Flex row or column with an optional gap |
| `@cuadricula(3, 16px);` | Grid with equal columns |
| `@pantalla;` `@llenar;` | Fills the screen or the container |
| `@fijo-arriba;` `@pegar-arriba(0);` | Fixed or sticky at the top |
| `@absoluto;` | Absolute position |
| `@espacio(16px, 8px);` | `padding` and `margin` |
| `@aspecto(16 / 9);` | Aspect ratio |
| `@borde(1px, red);` `@redondo;` | Border and rounded corners |
| `@sombra(suave);` | Shadow: `suave` (soft), `media` (medium), `fuerte` (strong) or `neon, color` |
| `@cristal(12px);` | Glass effect |
| `@gradiente(red, blue);` | Gradient background |
| `@texto-gradiente(red, blue);` | Gradient text |
| `@suave(0.3s);` | Smooth transition |
| `@truncar;` `@ocultar;` `@scroll-oculto;` `@reset;` | Truncate text, hide, hide scrollbar, reset spacing |
| `@animar(latido, 1s);` | Animations: `flotar` (float), `latido` (heartbeat), `girar` (spin), `aparecer` (appear), `rebote` (bounce), `pulso` (pulse), `sacudir` (shake), `deslizar` (slide) |

## Functions

| Function | Result |
|---|---|
| `rem(24)` | `1.5rem` |
| `fluido(1rem, 2rem)` | Responsive `clamp()` |
| `oscuro(red, 20%)` `claro(red, 20%)` | Darker or lighter color |
| `alfa(red, 50%)` | Transparency |
| `mezcla(red, blue, 50%)` | Mixes two colors |

Property shortcuts: `tam: 100px 50px;` (width and height) and `pos: 0 0 auto auto;` (top, right, bottom, left).

## Errors and strict mode

Errors appear in the browser console (F12). You can change this at the start of your code:

| Directive | Effect |
|---|---|
| `@olgastrict on;` | Shows errors (default) |
| `@olgastrict off;` | Does not check for errors |
| `@olgastrict error;` | Does not compile if there are errors |

## Reserved symbols

Outside quotes, comments and `url()`, `¿ ?` work like `( )` and `¡ !` work like `{ }`. `!important` and characters escaped with `\` are respected. Put URLs with spaces or parentheses in quotes.

## JavaScript API

| Method | Use |
|---|---|
| `OlgaCSS.compile(code, { minify: true })` | Returns native CSS |
| `OlgaCSS.validate(code)` | Returns `{ valid, diagnostics }` |
| `OlgaCSS.mount(code, id)` | Compiles and adds the style to the page |
| `OlgaCSS.minify(css)` | Compresses CSS |
| `OlgaCSS.watch()` | Styles elements added later |
| `OlgaCSS.live(2000)` | Reloads `.ocss` files when they change (development only) |
| `OlgaCSS.scanDocument({ force: true })` | Reads and downloads everything again |
| `OlgaCSS.setVar(name, value)` `OlgaCSS.getVar(name)` | Sets or reads variables |
| `OlgaCSS.setTheme("dark")` | Adds `data-tema="dark"` to `<html>` |
| `OlgaCSS.registerMacro(name, fn)` | Creates your own macro |

`live()` returns a function that stops it:

```js
const stop = OlgaCSS.live(2000);
stop();
```

## Precompiling (optional)

It is not required. If you want visitors to skip compilation, generate the CSS with `OlgaCSS.compile()` and paste it into a normal `<style>` tag.

## License

Apache License 2.0. See the `LICENSE` and `NOTICE` files.

The name "OlgaCSS" identifies the official version of this project. Modified versions must use a different name.
