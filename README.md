# OlgaCSS Engine v3.3.0
## Documentación completa del motor, sintaxis, macros, funciones y API

**Versión documentada:** `3.3.0`  
**Extensión:** `.ocss`  
**Tipo MIME:** `text/ocss`  
**Dependencias externas del motor:** ninguna  
**Autoría indicada por el proyecto:** Hecho con orgullo en Paraguay.

> Esta guía está elaborada a partir del código fuente completo de OlgaCSS Engine v3.3.0. Describe las funciones que aparecen implementadas en ese archivo. Las propiedades CSS que no se transforman especialmente por OlgaCSS siguen siendo CSS normal.

---

# 1. CDN oficial proporcionado

Este es el CDN indicado para utilizar OlgaCSS v3.3.0:

```html
<script src="https://cdn.jsdelivr.net/npm/olgacss@3.3.0/3.3.0/ocss.js"></script>
```

Colócalo en el documento HTML, preferentemente antes de los bloques de estilos OlgaCSS:

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Mi proyecto con OlgaCSS</title>

  <script src="https://cdn.jsdelivr.net/npm/olgacss@3.3.0/3.3.0/ocss.js"></script>
</head>
<body>

  <style type="text/ocss">
    .titulo {
      @centrar;
      color: #ff6b00;
    }
  </style>

  <h1 class="titulo">Hola OlgaCSS</h1>
</body>
</html>
```

También puedes copiar la URL y guardarla en este espacio para futuras versiones:

```text
CDN utilizado:
https://cdn.jsdelivr.net/npm/olgacss@3.3.0/3.3.0/ocss.js

Versión: 3.3.0
```

---

# 2. ¿Qué es OlgaCSS?

OlgaCSS es un motor que permite escribir estilos con una sintaxis extendida y convertirlos a CSS nativo. Incluye:

- Macros de diseño para Flexbox, Grid, posición, sombras, bordes y efectos.
- Funciones para transformar valores, colores y medidas.
- Variables CSS escritas con `$nombre`.
- Anidamiento de selectores y uso del selector padre `&`.
- Mixins parametrizables mediante `@mixin` y `@usar`.
- Macros personalizadas con `@crearmacro`.
- Macros personalizadas registradas desde JavaScript.
- Animaciones incorporadas.
- Normalización de determinados caracteres alternativos.
- Validación sintáctica y diagnósticos en consola.
- Compilación y minificación.
- Inserción dinámica de estilos.
- Lectura de archivos `.ocss` externos.
- Observación de cambios en el documento y recarga de estilos externos.

OlgaCSS no reemplaza todo CSS: amplía su sintaxis. Puedes combinar las macros con selectores y propiedades CSS convencionales.

---

# 3. Formas de utilizar OlgaCSS

## 3.1. Bloque `<style type="text/ocss">`

```html
<style type="text/ocss">
  .tarjeta {
    padding: 20px;
    @redondo;
    @sombra(suave);
  }
</style>

<div class="tarjeta">Mi tarjeta</div>
```

## 3.2. Bloque `<style data-ocss>`

El motor también reconoce bloques con el atributo `data-ocss`:

```html
<style data-ocss>
  .boton {
    @centrar;
    padding: 12px 20px;
    @redondo;
  }
</style>
```

## 3.3. Archivo externo `.ocss`

```html
<link rel="stylesheet" type="text/ocss" href="estilos.ocss">
```

También reconoce enlaces cuyo `href` termina en `.ocss`:

```html
<link rel="stylesheet" href="estilos.ocss">
```

Los archivos externos se descargan con `fetch()`. El motor mantiene una caché para evitar descargas innecesarias durante los escaneos normales.

## 3.4. Atributo `ocss`

Puedes escribir estilos directamente en un elemento HTML:

```html
<div ocss="@centrar; padding: 20px; @redondo;">
  Contenido
</div>
```

Otro ejemplo:

```html
<button ocss="background: #ff6b00; color: white; padding: 12px 20px; @redondo; @sombra(suave);">
  Presionar
</button>
```

El motor genera una clase para el elemento y crea un bloque `<style>` asociado.

---

# 4. Sintaxis general

## 4.1. Selectores y propiedades normales

```css
.caja {
  color: white;
  background: #222;
  padding: 16px;
  border-radius: 12px;
}
```

## 4.2. Anidamiento

```css
.tarjeta {
  padding: 20px;

  .titulo {
    font-weight: bold;
  }

  &:hover {
    transform: translateY(-4px);
  }
}
```

El motor aplana los selectores anidados y convierte `&` en el selector padre.

## 4.3. Varios selectores

```css
.boton, .enlace {
  color: white;

  &:hover {
    opacity: 0.8;
  }
}
```

## 4.4. Comentarios

Se admiten comentarios de bloque y comentarios de línea:

```css
/* Comentario de bloque */
.caja {
  color: red; // Comentario de línea
}
```

El lexer convierte los comentarios de línea a comentarios de bloque para procesarlos.

## 4.5. Caracteres alternativos

El motor contiene un `TOKEN_MAP` que normaliza determinados signos de ancho completo y signos alternativos. Entre las equivalencias incluidas están:

| Carácter alternativo | Se normaliza como |
|---|---|
| `（` `）` | `(` `)` |
| `〔` `〕` | `(` `)` |
| `⦅` `⦆` | `(` `)` |
| `【` `】` | `[` `]` |
| `［` `］` | `[` `]` |
| `｛` `｝` | `{` `}` |
| `¿` `?` | `(` `)` |
| `¡` `!` | `{` `}` |
| `：` | `:` |
| `；` | `;` |
| `，` | `,` |
| `．` `·` | `.` |
| `＋` | `+` |
| `－` `—` `–` | `-` |
| `＊` `×` | `*` |
| `／` `÷` | `/` |
| `＝` | `=` |
| `＞` | `>` |
| `＜` | `<` |
| `～` | `~` |
| `＃` | `#` |
| `＠` | `@` |
| `％` | `%` |
| `＆` | `&` |
| `｜` | `|` |
| `＼` | `\` |

Las cadenas entre comillas, los comentarios, las URL sin comillas y los caracteres escapados reciben un tratamiento especial para evitar que el lexer modifique su contenido.

---

# 5. Variables CSS con `$`

Puedes declarar variables utilizando `$nombre`:

```css
:root {
  $principal: #ff6b00;
  $fondo: #151515;
  $espaciado: 16px;
}

.boton {
  background: $principal;
  padding: $espaciado;
}

body {
  background: $fondo;
}
```

El motor transforma:

- Una declaración como `$principal: #ff6b00;` en `--principal: #ff6b00;`.
- Una referencia como `color: $principal;` en `color: var(--principal);`.

También puedes trabajar con variables mediante la API JavaScript `setVar()` y `getVar()`.

---

# 6. Catálogo completo de macros integradas

Las macros se escriben con `@` y, cuando se utilizan como declaraciones, terminan con punto y coma.

## 6.1. Alineación y distribución

| Macro | Ejemplo | Resultado |
|---|---|---|
| `@centrar;` | `@centrar;` | Flexbox con centrado horizontal y vertical. |
| `@centrar-col;` | `@centrar-col;` | Flexbox en columna, centrado en ambos ejes. |
| `@centrar-abs;` | `@centrar-abs;` | Posicionamiento absoluto centrado con transform. |
| `@fila;` | `@fila;` | Flexbox en dirección de fila. |
| `@fila(gap);` | `@fila(12px);` | Fila Flexbox con separación. |
| `@columna;` | `@columna;` | Flexbox en dirección de columna. |
| `@columna(gap);` | `@columna(12px);` | Columna Flexbox con separación. |
| `@cuadricula(columnas, gap);` | `@cuadricula(3, 16px);` | Grid con columnas iguales y separación. |

Ejemplo:

```css
.contenedor {
  @fila(16px);
  align-items: center;
  flex-wrap: wrap;
}

.lista {
  @cuadricula(3, 20px);
}
```

## 6.2. Tamaño y posición

| Macro | Ejemplo | Resultado |
|---|---|---|
| `@pantalla;` | `@pantalla;` | `width: 100vw` y `min-height: 100vh`. |
| `@llenar;` | `@llenar;` | Ancho y alto al 100%. |
| `@fijo-arriba;` | `@fijo-arriba;` | Posición fija arriba, ancho 100% y `z-index: 1000`. |
| `@pegar-arriba;` | `@pegar-arriba;` | Posición sticky con `top: 0`. |
| `@pegar-arriba(valor);` | `@pegar-arriba(20px);` | Sticky con el desplazamiento superior indicado. |
| `@absoluto;` | `@absoluto;` | Posición absoluta con `inset: 0`. |
| `@absoluto(t, r, b, l);` | `@absoluto(0, 0, auto, 0);` | Posición absoluta con offsets personalizados. |
| `@aspecto(ratio);` | `@aspecto(16 / 9);` | Define `aspect-ratio`. |

Ejemplo:

```css
.encabezado {
  @fijo-arriba;
}

.imagen {
  @llenar;
  @aspecto(16 / 9);
  object-fit: cover;
}
```

## 6.3. Efectos visuales

| Macro | Ejemplo | Resultado |
|---|---|---|
| `@cristal;` | `@cristal;` | Fondo translúcido, desenfoque de 12px y borde translúcido. |
| `@cristal(blur);` | `@cristal(16px);` | Efecto de cristal con desenfoque indicado. |
| `@sombra(suave);` | `@sombra(suave);` | Sombra ligera. |
| `@sombra(media);` | `@sombra(media);` | Sombra media. |
| `@sombra(fuerte);` | `@sombra(fuerte);` | Sombra intensa. |
| `@sombra(neon);` | `@sombra(neon);` | Sombra luminosa naranja predeterminada. |
| `@sombra(neon, color);` | `@sombra(neon, #00eaff);` | Sombra luminosa del color indicado. |
| `@gradiente(c1, c2);` | `@gradiente(red, blue);` | Degradado de 135 grados entre dos colores. |
| `@gradiente(dirección, colores...);` | `@gradiente(90deg, red, blue, black);` | Degradado con dirección y paradas indicadas. |
| `@texto-gradiente(c1, c2);` | `@texto-gradiente(red, blue);` | Degradado aplicado al texto. |
| `@borde(ancho, color, estilo);` | `@borde(2px, red, solid);` | Define un borde. |
| `@redondo;` | `@redondo;` | Radio de borde de `9999px`. |

Ejemplo:

```css
.tarjeta {
  @cristal(14px);
  @sombra(media);
  @borde(1px, rgba(255,255,255,0.2), solid);
  @redondo;
}

.titulo {
  @texto-gradiente(#ff6b00, #ffb703);
}
```

## 6.4. Espaciado y comportamiento

| Macro | Ejemplo | Resultado |
|---|---|---|
| `@espacio(padding);` | `@espacio(20px);` | Define padding. |
| `@espacio(padding, margin);` | `@espacio(20px, 10px);` | Define padding y margin. |
| `@suave;` | `@suave;` | Transición predeterminada de 0.25s. |
| `@suave(duración);` | `@suave(0.5s);` | Transición con duración personalizada. |
| `@truncar;` | `@truncar;` | Texto en una línea con puntos suspensivos. |
| `@ocultar;` | `@ocultar;` | Oculta con `display: none !important`. |
| `@scroll-oculto;` | `@scroll-oculto;` | Oculta visualmente la barra de desplazamiento. |
| `@solo-lector;` | `@solo-lector;` | Oculta visualmente un contenido, conservándolo para tecnologías de asistencia. |
| `@sin-seleccion;` | `@sin-seleccion;` | Desactiva la selección de texto. |
| `@reset;` | `@reset;` | Establece margin y padding en cero y `box-sizing: border-box`. |

Ejemplo:

```css
.boton {
  @espacio(12px 20px, 8px);
  @redondo;
  @suave;
  user-select: none;
}
```

## 6.5. Animaciones

La macro de animación tiene esta forma:

```css
@animar(nombre);
@animar(nombre, duración);
```

Animaciones incorporadas en el código:

| Nombre | Efecto general |
|---|---|
| `flotar` | Movimiento vertical suave. |
| `latido` | Aumento y reducción de escala. |
| `girar` | Rotación completa. |
| `aparecer` | Aparición con desplazamiento vertical. |
| `rebote` | Movimiento de rebote. |
| `pulso` | Variación de opacidad. |
| `sacudir` | Movimiento horizontal alternado. |
| `deslizar` | Entrada desde la izquierda. |

Ejemplos:

```css
.logo {
  @animar(flotar);
}

.entrada {
  @animar(aparecer, 0.7s);
}
```

Detalles de duración del motor:
- `aparecer` y `deslizar`: duración predeterminada `0.45s` y una ejecución con `forwards`.
- Las demás animaciones: duración predeterminada `2s` y repetición infinita.
- Si se proporciona una duración, se utiliza ese valor.

---

# 7. Funciones para transformar valores

Estas funciones se escriben dentro de los valores de las propiedades.

| Función | Ejemplo | Transformación |
|---|---|---|
| `fluido(min, max)` | `font-size: fluido(1rem, 3rem);` | `clamp(min, 2.5vw + 0.5rem, max)`. |
| `oscuro(color, porcentaje)` | `color: oscuro(#ff8800, 20%);` | Mezcla el color con negro mediante `color-mix()`. |
| `claro(color, porcentaje)` | `color: claro(#222, 20%);` | Mezcla el color con blanco mediante `color-mix()`. |
| `alfa(color, porcentaje)` | `background: alfa(#000, 30%);` | Mezcla el color con transparente. |
| `mezcla(c1, c2, porcentaje)` | `color: mezcla(red, blue, 40%);` | Mezcla dos colores con `color-mix()`. |
| `rem(numero)` | `padding: rem(32);` | Divide el número entre 16 y devuelve una medida `rem`. |

Ejemplos:

```css
.titulo {
  font-size: fluido(1.2rem, 3rem);
}

.fondo {
  background: oscuro(#ff8800, 20%);
}

.texto {
  color: mezcla(#ff6b00, #222, 35%);
}

.contenedor {
  padding: rem(32);
}
```

Notas:
- `fluido()` usa valores predeterminados de `1rem` y `2rem` si no se indican argumentos.
- `oscuro()` usa `#000` y `20%` como valores predeterminados.
- `claro()` usa `#fff` y `20%`.
- `alfa()` usa `#000` y `50%`.
- `mezcla()` usa `#ff6b00`, `#111` y `50%`.
- `rem()` interpreta el número como píxeles y utiliza una base de 16.

---

# 8. Atajos de propiedades

El motor también transforma dos abreviaturas:

## 8.1. `tam`

```css
.caja {
  tam: 200px 100px;
}
```

Se transforma en:

```css
.caja {
  width: 200px;
  height: 100px;
}
```

Si `tam` contiene un solo valor, se convierte solamente en `width`.

## 8.2. `pos`

```css
.caja {
  pos: 10px 20px 30px 40px;
}
```

Se transforma en:

```css
.caja {
  top: 10px;
  right: 20px;
  bottom: 30px;
  left: 40px;
}
```

Si contiene menos de cuatro partes, se transforma en `inset`.

---

# 9. Mixins con `@mixin` y `@usar`

Los mixins permiten definir un bloque reutilizable y luego insertarlo en otros selectores.

## 9.1. Mixin sencillo

```css
@mixin tarjeta {
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px #0002;
}

.panel {
  @usar tarjeta;
}
```

## 9.2. Mixin con parámetros

```css
@mixin espacio($p, $m) {
  padding: $p;
  margin: $m;
}

.caja {
  @usar espacio(20px, 10px);
}
```

## 9.3. Parámetros con valores predeterminados

```css
@mixin boton($fondo: #ff6b00, $texto: white) {
  background: $fondo;
  color: $texto;
  padding: 12px 20px;
}

.boton-principal {
  @usar boton;
}

.boton-secundario {
  @usar boton(#222, white);
}
```

El motor:
- Recoge las definiciones `@mixin`.
- Extrae los parámetros y sus valores predeterminados.
- Reemplaza `@usar nombre(...);` por el cuerpo del mixin.
- Permite que un mixin utilice otro mixin.
- Detecta llamadas circulares.
- Emite un diagnóstico si el mixin no existe o faltan argumentos obligatorios.

**Importante:** en el código fuente, `@usar` utiliza argumentos posicionales. Los argumentos con nombre están implementados para las macros `@crearmacro`, no para los mixins.

---

# 10. Macros personalizadas con `@crearmacro`

Esta es una de las funciones principales del motor. Permite crear macros CSS propias, con parámetros, valores predeterminados y reutilización global.

## 10.1. Estructura

```css
@crearmacro nombre($parametro: valor_por_defecto) {
  propiedad: $parametro;
}
```

## 10.2. Ejemplo completo: tarjeta

```css
@crearmacro tarjeta($pad: 16px, $fondo: #fff) {
  padding: $pad;
  background: $fondo;
  @sombra(suave);
  @redondo;

  &:hover {
    @sombra(media);
  }
}

.caja {
  @tarjeta;
}

.grande {
  @tarjeta(32px);
}

.alerta {
  @tarjeta($fondo: #fee);
}
```

## 10.3. Argumentos predeterminados

Si se define:

```css
@crearmacro espacio($valor: 16px) {
  padding: $valor;
}
```

Puedes utilizar:

```css
.caja {
  @espacio;
}
```

El motor utiliza `16px`.

## 10.4. Argumentos posicionales

```css
@crearmacro caja($ancho: 200px, $alto: 100px) {
  width: $ancho;
  height: $alto;
}

.caja-grande {
  @caja(400px, 250px);
}
```

## 10.5. Argumentos con nombre

```css
.caja {
  @caja($alto: 300px);
}
```

Esto permite cambiar un parámetro sin tener que escribir todos los anteriores.

## 10.6. Macros que usan otras macros

```css
@crearmacro panel {
  @columna(12px);
  @cristal;
  @sombra(media);
  padding: 20px;
}

.panel-principal {
  @panel;
}
```

## 10.7. Macros con selectores anidados

```css
@crearmacro interactivo($color: #ff6b00) {
  background: $color;
  transition: transform 0.2s;

  &:hover {
    transform: scale(1.03);
  }
}

.boton {
  @interactivo;
}
```

## 10.8. Alcance global

Las macros creadas con `@crearmacro` son globales. El motor registra primero las definiciones encontradas en los bloques OlgaCSS y en los archivos `.ocss` externos para que puedan utilizarse desde otros bloques y desde atributos `ocss`.

## 10.9. Reglas y validaciones

El motor contempla:
- Nombre obligatorio.
- Nombre válido: empieza con una letra y puede contener letras, números, guion y guion bajo.
- Parámetros repetidos: se detectan como error.
- Parámetros inválidos: se notifican.
- Nombres reservados: no pueden utilizarse.
- Cuerpo vacío: genera advertencia.
- Definiciones repetidas: se informa que gana la última definición.
- Sobrescritura de una macro integrada: genera advertencia.
- Recursión circular: genera error.
- Parámetros desconocidos: genera error.
- Argumentos de más o faltantes: generan error.

---

# 11. Macros personalizadas desde JavaScript

El motor ofrece tres métodos principales para administrar macros: `crearMacro()`, `borrarMacro()` y `listarMacros()`. También expone `registerMacro()` para registrar manejadores JavaScript.

## 11.1. `OlgaCSS.crearMacro()`

Crea una macro CSS desde JavaScript:

```js
OlgaCSS.crearMacro(
  "tarjeta($pad: 16px)",
  "padding: $pad; box-shadow: 0 4px 12px #0002;"
);
```

También acepta un objeto:

```js
OlgaCSS.crearMacro("tarjeta", {
  params: {
    pad: "16px",
    fondo: "#fff"
  },
  css: "padding: $pad; background: $fondo;"
});
```

Los nombres alternativos del cuerpo aceptados por el código son `css`, `cuerpo` y `body`.

También puedes pasar los parámetros como arreglo:

```js
OlgaCSS.crearMacro("tarjeta", {
  params: ["pad: 16px", "fondo: #fff"],
  css: "padding: $pad; background: $fondo;"
});
```

## 11.2. Crear una macro mediante una función

```js
OlgaCSS.crearMacro("separacion", (valor = "16px") => {
  return `gap: ${valor};`;
});
```

Si la definición es una función, `crearMacro()` la registra como macro JavaScript.

## 11.3. `OlgaCSS.registerMacro()`

Registra directamente una función manejadora:

```js
OlgaCSS.registerMacro("centrado-personalizado", () => {
  return `
    display: flex;
    justify-content: center;
    align-items: center;
  `;
});
```

Uso:

```css
.contenedor {
  @centrado-personalizado;
}
```

Una macro JavaScript puede recibir argumentos:

```js
OlgaCSS.registerMacro("separar", (valor) => {
  return `gap: ${valor};`;
});
```

Uso:

```css
.lista {
  @separar(20px);
}
```

El manejador puede devolver texto CSS. Si el resultado no termina en `;` ni `}`, el motor agrega un punto y coma.

## 11.4. `OlgaCSS.borrarMacro()`

Elimina una macro personalizada:

```js
OlgaCSS.borrarMacro("tarjeta");
```

También acepta el nombre con `@`:

```js
OlgaCSS.borrarMacro("@tarjeta");
```

Devuelve `true` si eliminó una macro y `false` si no encontró ninguna.

## 11.5. `OlgaCSS.listarMacros()`

Devuelve las macros personalizadas registradas:

```js
const macros = OlgaCSS.listarMacros();
console.table(macros);
```

Las entradas de macros CSS contienen:
- `nombre`
- `tipo: "css"`
- `parametros`
- `cuerpo`

Las macros JavaScript contienen:
- `nombre`
- `tipo: "js"`
- `parametros: []`
- `cuerpo: null`

---

# 12. Modo estricto: `@olgastrict`

El código reconoce la directiva:

```css
@olgastrict on;
```

Modos disponibles:

| Directiva | Comportamiento |
|---|---|
| `@olgastrict on;` | Activa validación estricta. |
| `@olgastrict off;` | Desactiva la validación estricta para esa compilación. |
| `@olgastrict warn;` | Activa validación estricta. |
| `@olgastrict error;` | Activa validación estricta y hace que los errores provoquen una excepción. |

Ejemplo:

```css
@olgastrict on;

.caja {
  color: red;
}
```

De forma predeterminada, `compile()` utiliza `strict: true`.

---

# 13. Validación y diagnósticos

La validación puede detectar distintos problemas del código. Entre ellos:

- Comentarios de bloque sin cerrar.
- Cadenas sin cerrar.
- Llaves, paréntesis y corchetes sin pareja.
- Macros desconocidas.
- Macros con sintaxis o argumentos incorrectos.
- Definiciones incompletas de `@crearmacro`.
- Falta de punto y coma.
- Declaraciones fuera de un bloque.
- Declaraciones vacías.
- Propiedades sin nombre.
- Instrucciones inválidas.
- Valores calculados inválidos como `undefined` o `NaN`.
- Variables dentro de condiciones `@media` o `@container` detectadas por el validador.
- Mixins inexistentes.
- Mixins con argumentos incorrectos.
- Recursión circular en mixins o macros.
- Animaciones desconocidas.

Los diagnósticos tienen campos como:

```js
{
  code: "UNKNOWN_MACRO",
  severity: "error",
  line: 4,
  message: "Descripción del problema",
  hint: "Sugerencia para corregirlo",
  formatted: "Mensaje preparado para consola"
}
```

Los niveles utilizados son `error` y `warn`.

---

# 14. API pública completa

El motor expone el objeto global `OlgaCSS`.

| Propiedad o método | Descripción |
|---|---|
| `OlgaCSS.version` | Devuelve la versión del motor (`3.3.0`). |
| `OlgaCSS.extension` | Extensión declarada: `.ocss`. |
| `OlgaCSS.mimeType` | Tipo MIME: `text/ocss`. |
| `OlgaCSS.TOKEN_MAP` | Mapa de caracteres alternativos. |
| `OlgaCSS.compile(source, options)` | Compila OlgaCSS y devuelve CSS nativo. |
| `OlgaCSS.validate(source)` | Valida el código y devuelve `valid` y `diagnostics`. |
| `OlgaCSS.minify(css)` | Minimiza CSS. |
| `OlgaCSS.mount(source, id, options)` | Compila e inserta el resultado en un `<style>`. |
| `OlgaCSS.registerMacro(name, handler)` | Registra una macro JavaScript. |
| `OlgaCSS.crearMacro(header, definition, options)` | Crea una macro CSS o JavaScript. |
| `OlgaCSS.borrarMacro(name)` | Elimina una macro personalizada. |
| `OlgaCSS.listarMacros()` | Lista macros personalizadas. |
| `OlgaCSS.setVar(name, value, target)` | Establece una variable CSS personalizada. |
| `OlgaCSS.getVar(name, target)` | Lee el valor calculado de una variable CSS. |
| `OlgaCSS.setTheme(themeName)` | Establece `data-tema` en el elemento raíz. |
| `OlgaCSS.scanDocument(options)` | Escanea y procesa los bloques OlgaCSS del documento. |
| `OlgaCSS.watch(debounceMs, options)` | Observa cambios relevantes en el documento. |
| `OlgaCSS.live(ms, options)` | Comprueba periódicamente cambios en archivos `.ocss` externos. |

## 14.1. `compile()`

```js
const css = OlgaCSS.compile(`
  .boton {
    @centrar;
    padding: 12px;
  }
`);

console.log(css);
```

Opciones:

```js
const css = OlgaCSS.compile(codigo, {
  strict: true,
  throwInStrict: false,
  minify: false,
  onError(diagnostico) {
    console.log(diagnostico);
  }
});
```

- `strict`: activa o desactiva la validación estricta.
- `throwInStrict`: lanza una excepción cuando hay errores y está activo el modo estricto.
- `minify`: minimiza el resultado.
- `onError`: recibe cada diagnóstico emitido.

## 14.2. `validate()`

```js
const resultado = OlgaCSS.validate(`
  .caja {
    color: red;
  }
`);

console.log(resultado.valid);
console.log(resultado.diagnostics);
```

Devuelve un objeto con `valid` y `diagnostics`. No inserta el CSS en el DOM.

## 14.3. `minify()`

```js
const compacto = OlgaCSS.minify(`
  .caja {
    color: red;
    padding: 20px;
  }
`);
```

Minimiza espacios y separadores, preservando textos protegidos.

## 14.4. `mount()`

```js
OlgaCSS.mount(`
  .caja {
    color: white;
    background: #222;
  }
`, "estilos-personalizados");
```

Crea o actualiza un elemento `<style>` con el ID indicado. El ID predeterminado es `olgacss-runtime`.

## 14.5. `setVar()` y `getVar()`

```js
OlgaCSS.setVar("principal", "#ff6b00");

const color = OlgaCSS.getVar("principal");
console.log(color);
```

También puedes indicar un elemento de destino:

```js
const elemento = document.querySelector(".panel");

OlgaCSS.setVar("principal", "tomato", elemento);
const valor = OlgaCSS.getVar("principal", elemento);
```

Si el nombre no comienza con `--`, el motor agrega ese prefijo. También elimina un `$` inicial.

## 14.6. `setTheme()`

```js
OlgaCSS.setTheme("oscuro");
```

Establece:

```html
<html data-tema="oscuro">
```

El motor no define por sí mismo los colores del tema: tus estilos deben utilizar el atributo `data-tema`.

## 14.7. `scanDocument()`

```js
OlgaCSS.scanDocument();
```

Vuelve a buscar y procesar:
- Elementos con atributo `ocss`.
- Bloques `<style type="text/ocss">`.
- Bloques `<style data-ocss>`.
- Enlaces `link[type="text/ocss"]`.
- Enlaces cuyo `href` termina en `.ocss`.

Puedes solicitar una recarga forzada de los archivos externos:

```js
OlgaCSS.scanDocument({ force: true });
```

## 14.8. `watch()`

```js
const observador = OlgaCSS.watch();
```

Utiliza `MutationObserver` para detectar cambios relevantes en el documento y programar un nuevo escaneo. La demora predeterminada es de 60 milisegundos.

Puedes desconectarlo:

```js
observador.disconnect();
```

## 14.9. `live()`

```js
const detener = OlgaCSS.live(2000);
```

Comprueba los archivos externos cada 2000 milisegundos y vuelve a procesar el documento cuando detecta cambios.

Para detenerlo:

```js
detener();
```

El intervalo mínimo aplicado por el motor es de 500 milisegundos.

---

# 15. Ejemplo integral

Este ejemplo combina CDN, HTML, variables, macros integradas, mixins y una macro personalizada:

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Demo OlgaCSS</title>

  <script src="https://cdn.jsdelivr.net/npm/olgacss@3.3.0/3.3.0/ocss.js"></script>

  <style type="text/ocss">
    :root {
      $principal: #ff6b00;
      $fondo: #171717;
    }

    @crearmacro tarjeta($color: white, $espacio: 20px) {
      background: $color;
      padding: $espacio;
      @redondo;
      @sombra(media);
      @suave;

      &:hover {
        transform: translateY(-4px);
      }
    }

    @mixin centrar-con-gap($gap: 12px) {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: $gap;
    }

    body {
      margin: 0;
      min-height: 100vh;
      background: $fondo;
      color: white;
      font-family: Arial, sans-serif;
      @centrar;
    }

    .panel {
      @tarjeta(#292929, 30px);
      max-width: 420px;
      width: 90%;
      text-align: center;

      .titulo {
        color: $principal;
        font-size: fluido(1.5rem, 2.5rem);
      }

      .boton {
        @usar centrar-con-gap(10px);
        background: $principal;
        color: white;
        padding: 12px 20px;
        border: 0;
        @redondo;
        @suave;

        &:hover {
          transform: scale(1.04);
        }
      }
    }
  </style>
</head>
<body>
  <main class="panel">
    <h1 class="titulo">OlgaCSS 3.3.0</h1>
    <p>Escribe menos, diseña más.</p>
    <button class="boton">Probar OlgaCSS</button>
  </main>
</body>
</html>
```

---

# 16. Recomendaciones y límites que se desprenden del código

- Carga el CDN antes de los estilos que necesiten procesarse.
- Usa `type="text/ocss"` para los bloques OlgaCSS.
- Para archivos externos, utiliza la extensión `.ocss` o el tipo `text/ocss`.
- Termina las declaraciones y las llamadas a macros con `;`.
- Usa nombres no reservados al crear macros.
- Comprueba la consola cuando una macro no se reconoce.
- Evita declarar dos macros con el mismo nombre salvo que quieras reemplazar la anterior.
- `@usar` pertenece al sistema de mixins; `@crearmacro` pertenece al sistema de macros personalizadas.
- Las macros personalizadas se almacenan en memoria durante la ejecución de la página; el código no incluye almacenamiento permanente en `localStorage`.
- `watch()` observa cambios del DOM, mientras que `live()` comprueba cambios en archivos externos.
- `setTheme()` solo establece el atributo `data-tema`; los estilos del tema los debes escribir tú.
- La compatibilidad final de funciones CSS como `color-mix()`, `backdrop-filter` o `clamp()` depende del navegador.

---

# 17. Espacio para el usuario

## CDN personalizado

```text
Nombre o versión:
____________________________________________________

URL:
____________________________________________________

Notas:
____________________________________________________
```

## Mis macros con `@crearmacro`

```css
/* Escribe aquí tus propias macros */

```

## Mis macros JavaScript

```js
// Registra aquí macros JavaScript propias

```

## Mis mixins

```css
/* Escribe aquí tus propios mixins */

```

## Notas y ejemplos

```text


```

---

# 18. Referencia rápida

| Necesidad | Sintaxis |
|---|---|
| Centrar contenido | `@centrar;` |
| Crear una fila | `@fila(12px);` |
| Crear una columna | `@columna(12px);` |
| Crear una cuadrícula | `@cuadricula(3, 16px);` |
| Aplicar cristal | `@cristal(12px);` |
| Aplicar sombra | `@sombra(media);` |
| Aplicar degradado | `@gradiente(135deg, red, blue);` |
| Redondear | `@redondo;` |
| Crear transición | `@suave;` |
| Animar | `@animar(flotar);` |
| Crear mixin | `@mixin nombre { ... }` |
| Usar mixin | `@usar nombre;` |
| Crear macro CSS | `@crearmacro nombre($x: valor) { ... }` |
| Usar macro CSS | `@nombre;` |
| Crear macro JS | `OlgaCSS.crearMacro(...)` |
| Registrar macro JS | `OlgaCSS.registerMacro(...)` |
| Eliminar macro | `OlgaCSS.borrarMacro("nombre")` |
| Listar macros | `OlgaCSS.listarMacros()` |
| Compilar | `OlgaCSS.compile(codigo)` |
| Validar | `OlgaCSS.validate(codigo)` |
| Minimizar | `OlgaCSS.minify(css)` |
| Insertar estilos | `OlgaCSS.mount(codigo)` |
| Escanear página | `OlgaCSS.scanDocument()` |
| Observar DOM | `OlgaCSS.watch()` |
| Vigilar archivos | `OlgaCSS.live()` |

---

**OlgaCSS Engine v3.3.0**  
Motor CSS nativo sin dependencias.  
**Hecho con orgullo en Paraguay.**
