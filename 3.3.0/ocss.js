/**
 * OlgaCSS Engine v3.3.0 — Strict & Production Hardened
 * Motor CSS nativo sin dependencias con sintaxis US / LATAM / ES,
 * modo estricto con reporte garantizado en consola, mixins parametrizables,
 * anidamiento profundo, macros avanzadas y macros personalizadas (@crearmacro).
 *
 * ─── @crearmacro ─────────────────────────────────────────────────────────────
 *   @crearmacro tarjeta($pad: 16px, $fondo: #fff) {
 *     padding: $pad;
 *     background: $fondo;
 *     @sombra(suave);
 *     &:hover { @sombra(media); }
 *   }
 *
 *   .caja    { @tarjeta;               }   // usa los valores por defecto
 *   .grande  { @tarjeta(32px);         }   // argumentos posicionales
 *   .alerta  { @tarjeta($fondo: #fee); }   // argumentos con nombre
 *
 *   • Las macros son globales: se pueden definir en un <style type="text/ocss">
 *     o en un .ocss y usar en cualquier otro (incluido el atributo ocss="").
 *   • Pueden usar otras macros (@centrar, @usar, otras @crearmacro) y selectores
 *     anidados con &.
 *   • Desde JS: OlgaCSS.crearMacro("nombre($a: 1px)", "padding: $a;")
 *               OlgaCSS.borrarMacro("nombre")  ·  OlgaCSS.listarMacros()
 */
(function (global) {
  "use strict";

  const VERSION = "3.3.0";

  // Si OlgaCSS ya está cargado, la segunda copia no hace nada
  if (global.OlgaCSS && typeof global.OlgaCSS.scanDocument === "function") {
    global.console?.warn(`[OlgaCSS] Ya está cargada la versión ${global.OlgaCSS.version}; se ignora esta copia.`);
    return;
  }

  // Mensaje de bienvenida (solo en el navegador)
  if (typeof document !== "undefined") {
    global.console?.log(
      `%c OlgaCSS ${VERSION} %c\nWelcome to use OlgaCSS, this is the perfect library for your projects.\n🎨 Escribe menos, diseña más. ¡Hecho con orgullo en Paraguay! 🇵🇾`,
      "background: #ff6b00; color: #fff; font-size: 18px; font-weight: bold; border-radius: 6px; padding: 4px 8px;",
      "color: #ff6b00; font-size: 13px; font-weight: bold;"
    );
  }

  // Referencias nativas blindadas para que los errores salgan en consola sí o sí
  const nativeConsole = {
    error: typeof console !== "undefined" && console.error ? console.error.bind(console) : () => {},
    warn: typeof console !== "undefined" && console.warn ? console.warn.bind(console) : () => {},
    info: typeof console !== "undefined" && console.info ? console.info.bind(console) : () => {},
  };

  const TOKEN_MAP = new Map([
    // Paréntesis y agrupadores
    ["（", "("], ["）", ")"], ["〔", "("], ["〕", ")"], ["⦅", "("], ["⦆", ")"],
    // Corchetes y bloques
    ["【", "["], ["】", "]"], ["［", "["], ["］", "]"], ["｛", "{"], ["｝", "}"],
    // Signos invertidos ES/LATAM como delimitadores alternativos
    ["¿", "("], ["?", ")"], ["¡", "{"], ["!", "}"],
    // Puntuación de declaración y separación
    ["：", ":"], ["；", ";"], ["，", ","], ["．", "."], ["·", "."],
    // Operadores matemáticos y selectores
    ["＋", "+"], ["－", "-"], ["—", "-"], ["–", "-"], ["＊", "*"], ["×", "*"],
    ["／", "/"], ["÷", "/"], ["＝", "="], ["＞", ">"], ["＜", "<"], ["～", "~"],
    ["＃", "#"], ["＠", "@"], ["％", "%"], ["＆", "&"], ["｜", "|"], ["＼", "\\"],
  ]);

  const QUOTE_CHARS = new Set(['"', "'", "“", "”", "‘", "’", "«", "»"]);

  const BUILTIN_KEYFRAMES = {
    flotar:
      "@keyframes olga-flotar { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }",
    latido:
      "@keyframes olga-latido { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); } }",
    girar:
      "@keyframes olga-girar { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }",
    aparecer:
      "@keyframes olga-aparecer { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }",
    rebote:
      "@keyframes olga-rebote { 0%, 100% { transform: translateY(0); } 40% { transform: translateY(-14px); } 70% { transform: translateY(-5px); } }",
    pulso:
      "@keyframes olga-pulso { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }",
    sacudir:
      "@keyframes olga-sacudir { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }",
    deslizar:
      "@keyframes olga-deslizar { from { opacity: 0; transform: translateX(-16px); } to { opacity: 1; transform: translateX(0); } }",
  };

  const VALID_ANIMS = new Set(Object.keys(BUILTIN_KEYFRAMES));

  const KNOWN_AT_RULES = new Set([
    "centrar", "centrar-col", "centrar-abs", "fila", "columna", "cuadricula",
    "pantalla", "llenar", "fijo-arriba", "pegar-arriba", "absoluto",
    "cristal", "sombra", "truncar", "ocultar", "suave", "redondo",
    "reset", "gradiente", "texto-gradiente", "borde", "espacio",
    "aspecto", "scroll-oculto", "solo-lector", "sin-seleccion",
    "animar", "mixin", "usar", "olgastrict", "crearmacro",
    "media", "keyframes", "font-face", "supports", "layer", "page",
    "import", "charset", "namespace", "container", "property"
  ]);

  const CSS_AT_RULES = new Set([
    "media", "keyframes", "font-face", "supports", "layer", "page",
    "import", "charset", "namespace", "container", "property"
  ]);

  // Nombres que ninguna macro personalizada puede usar (directivas y at-rules de CSS)
  const RESERVED_NAMES = new Set([...CSS_AT_RULES, "mixin", "usar", "olgastrict", "crearmacro"]);
  // Macros integradas de OlgaCSS: se pueden sobrescribir, pero se avisa
  const BUILTIN_MACROS = new Set([...KNOWN_AT_RULES].filter((n) => !RESERVED_NAMES.has(n)));

  const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}0-9_-]*$/u;

  const customMacros = new Map(); // registerMacro(nombre, función JS)
  const userMacros = new Map(); // @crearmacro / crearMacro(): definidas con CSS
  let macroRevision = 0; // sube cada vez que cambia alguna macro

  const isCustomMacro = (name) => customMacros.has(name) || userMacros.has(name);

  function normalizeQuote(ch) {
    return ch === "‘" || ch === "’" || ch === "'" ? "'" : '"';
  }

  function countLinesBefore(str, index) {
    let lines = 1;
    for (let i = 0; i < index && i < str.length; i++) {
      if (str[i] === "\n") lines++;
    }
    return lines;
  }

  function createDiagnostic(code, message, hint, line = 1, severity = "error") {
    return {
      code,
      severity,
      line,
      message,
      hint,
      formatted: `[OlgaStrict • ${severity.toUpperCase()} • Línea ${line}] (${code}) ${message}${
        hint ? ` -> Sugerencia: ${hint}` : ""
      }`,
    };
  }

  function emitDiagnostics(diagnostics, onError) {
    for (const d of diagnostics) {
      if (d.severity === "warn") {
        nativeConsole.warn(d.formatted);
      } else {
        nativeConsole.error(d.formatted);
      }
      if (onError) {
        try {
          onError(d);
        } catch (_) {}
      }
    }
  }

  function splitTopLevelArgs(input) {
    const args = [];
    let current = "";
    let depth = 0;
    let quote = null;

    for (let i = 0; i < input.length; i++) {
      const ch = input[i];
      if (quote) {
        current += ch;
        if (ch === "\\" && i + 1 < input.length) {
          current += input[++i];
        } else if (ch === quote) {
          quote = null;
        }
        continue;
      }

      if (ch === '"' || ch === "'") {
        quote = ch;
        current += ch;
        continue;
      }

      if (ch === "(" || ch === "[") {
        depth++;
        current += ch;
      } else if (ch === ")" || ch === "]") {
        depth = Math.max(0, depth - 1);
        current += ch;
      } else if (ch === "," && depth === 0) {
        args.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }

    if (current.trim().length > 0 || args.length > 0) {
      args.push(current.trim());
    }
    return args;
  }

  function findMatchingBrace(str, openBraceIndex) {
    let depth = 0;
    let quote = null;

    for (let i = openBraceIndex; i < str.length; i++) {
      const ch = str[i];
      if (quote) {
        if (ch === "\\" && i + 1 < str.length) {
          i++;
        } else if (ch === quote) {
          quote = null;
        }
        continue;
      }

      if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === "{") {
        depth++;
      } else if (ch === "}") {
        depth--;
        if (depth === 0) return i;
      }
    }
    return -1;
  }

  /**
   * Extrae directivas @olgastrict inline antes de compilar.
   */
  function parseStrictDirective(source) {
    let mode = null;
    const cleaned = source.replace(/@olgastrict\s+(on|off|error|warn)\s*;?/gi, (_, val) => {
      mode = val.toLowerCase();
      return _.replace(/[^\n]/g, "");
    });
    return { cleaned, mode };
  }

  /**
   * Lexer con seguimiento de líneas y detección de errores sintácticos.
   */
  function lexNormalize(source, diagnostics) {
    let out = "";
    let i = 0;
    let line = 1;
    const len = source.length;

    const pushChar = (c) => {
      if (c === "\n") line++;
      out += c;
    };

    while (i < len) {
      const ch = source[i];
      const next = source[i + 1];

      // Caracteres escapados (.a\\?b, .hover\\!x) no son delimitadores
      if (ch === "\\" && i + 1 < len && source[i + 1] !== "\n") {
        out += ch + source[i + 1];
        i += 2;
        continue;
      }

      // url(...) sin comillas se copia intacta
      const urlMatch = (ch === "u" || ch === "U") && /^url\(\s*[^"'\s)“”‘’«»][^)\n]*\s*\)/i.exec(source.slice(i, i + 2048));
      if (urlMatch) {
        out += urlMatch[0];
        i += urlMatch[0].length;
        continue;
      }

      // Comentario de bloque /* ... */
      if (ch === "/" && next === "*") {
        const startLine = line;
        out += "/*";
        i += 2;
        let closed = false;
        while (i < len) {
          if (source[i] === "*" && source[i + 1] === "/") {
            out += "*/";
            i += 2;
            closed = true;
            break;
          }
          pushChar(source[i++]);
        }
        if (!closed) {
          diagnostics.push(
            createDiagnostic(
              "UNCLOSED_BLOCK_COMMENT",
              "Comentario de bloque '/*' sin cerrar.",
              "Agrega '*/' al final del comentario.",
              startLine,
              "error"
            )
          );
          out += " */";
        }
        continue;
      }

      // Comentario de línea // ...
      if (ch === "/" && next === "/") {
        out += "/*";
        i += 2;
        while (i < len && source[i] !== "\n") {
          out += source[i++];
        }
        out += " */";
        if (i < len && source[i] === "\n") {
          pushChar(source[i++]);
        }
        continue;
      }

      // Cadenas protegidas
      if (QUOTE_CHARS.has(ch)) {
        const startLine = line;
        const qType = normalizeQuote(ch);
        out += qType;
        i++;
        let closed = false;

        while (i < len) {
          const c = source[i];
          if (c === "\\") {
            out += c;
            if (i + 1 < len) {
              pushChar(source[++i]);
            }
            i++;
            continue;
          }
          if (QUOTE_CHARS.has(c) && normalizeQuote(c) === qType) {
            out += qType;
            i++;
            closed = true;
            break;
          }
          pushChar(c);
          i++;
        }

        if (!closed) {
          diagnostics.push(
            createDiagnostic(
              "UNCLOSED_STRING",
              `Cadena de texto abierta con '${ch}' sin cerrar.`,
              `Cierra la cadena con '${ch === "«" ? "»" : ch}' antes de continuar.`,
              startLine,
              "error"
            )
          );
          out += qType;
        }
        continue;
      }

      // Preservar !important
      if (ch === "!" && /^important\b/i.test(source.slice(i + 1, i + 40).trimStart())) {
        out += "!";
        i++;
        continue;
      }

      if (ch === "\n") line++;
      out += TOKEN_MAP.get(ch) ?? ch;
      i++;
    }

    return out;
  }

  /**
   * Valida llaves, paréntesis, corchetes, macros desconocidas y declaraciones rotas.
   */
  function validateSyntax(css, diagnostics) {
    css = css.replace(
      /("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*')|\/\*[\s\S]*?\*\//g,
      (m, str) => str || m.replace(/[^\n]/g, " ")
    );
    let braceDepth = 0;
    let parenDepth = 0;
    let bracketDepth = 0;
    let quote = null;
    let line = 1;
    let lastOpenBraceLine = 1;
    let lastOpenParenLine = 1;
    let lastOpenBracketLine = 1;

    for (let i = 0; i < css.length; i++) {
      const ch = css[i];
      if (ch === "\n") line++;

      if (quote) {
        if (ch === "\\" && i + 1 < css.length) {
          i++;
        } else if (ch === quote) {
          quote = null;
        }
        continue;
      }

      if (ch === '"' || ch === "'") {
        quote = ch;
        continue;
      }

      if (ch === "{") {
        if (braceDepth === 0) lastOpenBraceLine = line;
        braceDepth++;
      } else if (ch === "}") {
        if (braceDepth === 0) {
          diagnostics.push(
            createDiagnostic(
              "UNMATCHED_CLOSING_BRACE",
              "Delimitador de cierre '}' o '!' sobrante sin bloque abierto.",
              "Elimina el '}' o '!' extra o revisa si cerraste un bloque antes de tiempo.",
              line,
              "error"
            )
          );
        } else {
          braceDepth--;
        }
      } else if (ch === "(") {
        if (parenDepth === 0) lastOpenParenLine = line;
        parenDepth++;
      } else if (ch === ")") {
        if (parenDepth === 0) {
          diagnostics.push(
            createDiagnostic(
              "UNMATCHED_CLOSING_PAREN",
              "Paréntesis de cierre ')' o '?' sobrante sin apertura.",
              "Revisa los paréntesis de tus funciones o macros.",
              line,
              "error"
            )
          );
        } else {
          parenDepth--;
        }
      } else if (ch === "[") {
        if (bracketDepth === 0) lastOpenBracketLine = line;
        bracketDepth++;
      } else if (ch === "]") {
        if (bracketDepth === 0) {
          diagnostics.push(
            createDiagnostic(
              "UNMATCHED_CLOSING_BRACKET",
              "Corchete de cierre ']' sobrante sin '[' correspondiente.",
              "Verifica los selectores de atributo [...].",
              line,
              "error"
            )
          );
        } else {
          bracketDepth--;
        }
      }
    }

    if (braceDepth > 0) {
      diagnostics.push(
        createDiagnostic(
          "UNCLOSED_BLOCK",
          `Quedaron ${braceDepth} bloque(s) sin cerrar ('{' o '¡' sin su cierre '}' o '!').`,
          "Cierra cada bloque abierto con '}' o '!'.",
          lastOpenBraceLine,
          "error"
        )
      );
    }

    if (parenDepth > 0) {
      diagnostics.push(
        createDiagnostic(
          "UNCLOSED_PAREN",
          `Quedaron ${parenDepth} paréntesis '(' sin cerrar.`,
          "Cierra cada '(' con ')' antes de terminar la línea o bloque.",
          lastOpenParenLine,
          "error"
        )
      );
    }

    if (bracketDepth > 0) {
      diagnostics.push(
        createDiagnostic(
          "UNCLOSED_BRACKET",
          `Quedaron ${bracketDepth} corchete(s) '[' sin cerrar.`,
          "Cierra cada '[' con ']'.",
          lastOpenBracketLine,
          "error"
        )
      );
    }

    // Bloques completamente vacíos
    css.replace(/([^{};\s][^{};]*)\{\s*\}/g, (_, sel, offset) => {
      const cleanSel = sel.trim().replace(/\s+/g, " ");
      diagnostics.push(
        createDiagnostic(
          "EMPTY_RULE_BLOCK",
          `El bloque "${cleanSel} { }" está vacío.`,
          "Agrega propiedades dentro del bloque o elimínalo.",
          countLinesBefore(css, offset),
          "warn"
        )
      );
      return "";
    });

    // Validación por instrucción: cada una termina en '{', '}' o ';'
    const report = (code, message, hint, atLine) =>
      diagnostics.push(createDiagnostic(code, message, hint, atLine, "error"));

    const checkMacro = (text, shown, atName, end, atLine) => {
      const complete = atName === "usar"
        ? /^@usar\s+[\p{L}\p{M}0-9_-]+(\([\s\S]*\))?$/u.test(text)
        : /^@[\p{L}\p{M}0-9_-]+(\([\s\S]*\))?$/u.test(text);
      if (end !== ";" || !complete) {
        report("MISSING_SEMICOLON", `Falta punto y coma ';' en "${shown}".`,
          "Termina cada macro con ';'.", atLine);
        return;
      }
      if (atName === "usar" || isCustomMacro(atName)) return;
      const output = processAnimations(expandMacros(`${text};`, []));
      if (!output.includes(text.match(/^@[\p{L}\p{M}0-9_-]+/u)[0])) return;
      // Las animaciones desconocidas ya tienen su propio aviso
      if (atName === "animar" && text.includes("(")) return;
      const hints = {
        sombra: "Usa @sombra(suave), @sombra(media), @sombra(fuerte) o @sombra(neon, color).",
        animar: `Usa @animar(nombre); con: ${Array.from(VALID_ANIMS).join(", ")}.`,
      };
      report("INVALID_MACRO", `"${shown}" no es una forma válida de @${atName}.`,
        hints[atName] || "Revisa los argumentos de la macro.", atLine);
    };

    const checkStatement = (raw, end, startIdx) => {
      // level: cuántas llaves hay abiertas en este punto
      const text = raw.trim();
      if (!text) return;
      const atLine = countLinesBefore(css, startIdx + raw.length - raw.trimStart().length);
      const shown = text.replace(/\s+/g, " ");

      if (end === "{" && /^@(media|container)\b/i.test(text) && /\$[\p{L}]|var\(/u.test(text)) {
        report("VARIABLE_IN_MEDIA", `CSS no permite variables en "${shown}".`,
          "Escribe el valor directamente, por ejemplo (max-width: 600px).", atLine);
        return;
      }

      const atMatch = text.match(/^@([\p{L}\p{M}0-9_-]+)/u);
      if (atMatch) {
        const atName = atMatch[1].toLowerCase();
        if (!KNOWN_AT_RULES.has(atName) && !isCustomMacro(atName)) {
          report("UNKNOWN_MACRO", `La macro o directiva "@${atMatch[1]}" no existe en OlgaCSS.`,
            "Revisa el nombre (ej. @centrar, @fila, @cuadricula, @cristal, @animar) o créala con @crearmacro.", atLine);
        } else if (atName === "crearmacro" && end !== "{") {
          report("INVALID_MACRO_DEFINITION", `Definición incompleta "${shown}".`,
            "Usa @crearmacro nombre($param: valor) { propiedades }.", atLine);
        } else if (/^(import|charset|namespace)$/.test(atName) && end !== ";") {
          report("MISSING_SEMICOLON", `Falta punto y coma ';' en "${shown}".`,
            "@import, @charset y @namespace terminan con ';'.", atLine);
        } else if (end !== "{" && !CSS_AT_RULES.has(atName)) {
          checkMacro(text, shown, atName, end, atLine);
        }
        return;
      }

      if (level === 0 && end === ";" && text.includes(":") && !/^(--|\$)/.test(text)) {
        report("DECLARATION_OUTSIDE_BLOCK", `"${shown}" está fuera de un bloque.`,
          "Ponla dentro de un selector, por ejemplo body { ... }.", atLine);
        return;
      }

      // Antes de '{' va un selector: puede tener comas y ocupar varias líneas
      if (end === "{") return;

      if (/^[\p{L}\p{M}-]+\s*:$/u.test(text)) {
        report("EMPTY_DECLARATION", `Declaración vacía en "${shown}".`,
          "Agrega un valor después de ':' (por ejemplo, 12px, #ff6b00 o auto).", atLine);
      } else if (text.startsWith(":")) {
        report("MISSING_PROPERTY", `Falta el nombre de la propiedad antes de '${shown}'.`,
          "Escribe 'propiedad: valor;' (ejemplo: padding: 20px;).", atLine);
      } else if (!text.includes(":")) {
        report("INVALID_STATEMENT", `Instrucción inválida "${shown}" (falta ':' o '{').`,
          "Si es una propiedad usa 'clave: valor;'; si es un selector ábrelo con '{' o '¡'.", atLine);
      } else if (end !== ";" || (!text.startsWith("--") && /\n\s*-{0,2}[\p{L}\p{M}][\p{L}\p{M}0-9-]*\s*:/u.test(protect(text).masked))) {
        report("MISSING_SEMICOLON", `Falta punto y coma ';' en "${shown}".`,
          "Termina cada declaración con ';'.", atLine);
      } else if (/:\s*(undefined|NaN)\b/i.test(expandFunctions(protect(text).masked))) {
        report("INVALID_COMPUTED_VALUE", `Valor inválido detectado en "${shown}".`,
          "Revisa los argumentos de tus funciones o variables.", atLine);
      }
    };

    let start = 0;
    let depth = 0;
    let level = 0;
    let str = null;
    for (let i = 0; i < css.length; i++) {
      const ch = css[i];
      if (str) {
        if (ch === "\\") i++;
        else if (ch === str) str = null;
      } else if (ch === "\\") {
        i++;
      } else if (ch === '"' || ch === "'") {
        str = ch;
      } else if (ch === "(" || ch === "[") {
        depth++;
      } else if (ch === ")" || ch === "]") {
        depth = Math.max(0, depth - 1);
      } else if (ch === "{" || ch === "}" || (ch === ";" && depth === 0)) {
        checkStatement(css.slice(start, i), ch, start);
        if (ch === "{") level++;
        else if (ch === "}") level = Math.max(0, level - 1);
        start = i + 1;
        depth = 0;
      }
    }
    checkStatement(css.slice(start), "", start);
  }

  /**
   * Procesa @mixin nombre($a, $b) { ... } y @usar nombre(1, 2);
   */
  function processMixins(css, diagnostics) {
    const mixins = new Map();
    const defRe = /@mixin\s+([\p{L}\p{M}0-9_-]+)(?:\(((?:[^(){}]|\((?:[^()]|\([^()]*\))*\))*)\))?\s*\{/gu;
    let result = "";
    let last = 0;
    let mixinMatch;

    // Búsqueda lineal (antes se re-cortaba el texto en cada carácter: O(n²))
    while ((mixinMatch = defRe.exec(css))) {
      const name = mixinMatch[1];
      const rawParams = mixinMatch[2] || "";
      const params = [];
      const defaults = [];
      splitTopLevelArgs(rawParams).forEach((raw) => {
        const [, param, fallback] = raw.trim().match(/^\$?([^:\s]*)\s*(?::\s*([\s\S]*))?$/) || [];
        if (!param) return;
        params.push(param);
        defaults.push(fallback);
      });

      const braceStart = mixinMatch.index + mixinMatch[0].length - 1;
      const braceEnd = findMatchingBrace(css, braceStart);
      if (braceEnd === -1) continue;

      mixins.set(name, {
        params,
        defaults,
        body: css.slice(braceStart + 1, braceEnd).trim(),
      });
      result += css.slice(last, mixinMatch.index) + css.slice(mixinMatch.index, braceEnd + 1).replace(/[^\n]/g, "");
      last = braceEnd + 1;
      defRe.lastIndex = last;
    }
    result += css.slice(last);

    function resolveUsar(text, seen = new Set(), baseLine = 0) {
      return text.replace(/@usar\s+([\p{L}\p{M}0-9_-]+)(?:\(([^;{}]*)\))?\s*;/gu, (match, name, rawArgs, offset) => {
        const lineNum = baseLine || countLinesBefore(text, offset);
        if (seen.has(name)) {
          diagnostics.push(
            createDiagnostic(
              "CIRCULAR_MIXIN",
              `Recursión circular detectada en el mixin "${name}".`,
              "Evita que un mixin se llame a sí mismo directa o indirectamente.",
              lineNum,
              "error"
            )
          );
          return `/* Error: mixin circular "${name}" */`;
        }
        if (!mixins.has(name)) {
          diagnostics.push(
            createDiagnostic(
              "UNKNOWN_MIXIN",
              `El mixin "${name}" no existe.`,
              `Define "@mixin ${name} { ... }" antes de usar "@usar ${name};".`,
              lineNum,
              "error"
            )
          );
          return `/* Error: mixin "${name}" no definido */`;
        }

        const def = mixins.get(name);
        let expandedBody = def.body;

        if (def.params.length > 0) {
          const args = rawArgs ? splitTopLevelArgs(rawArgs) : [];
          if (def.params.some((_, idx) => args[idx] === undefined && def.defaults[idx] === undefined)) {
            diagnostics.push(
              createDiagnostic(
                "MIXIN_ARGS_MISMATCH",
                `El mixin "${name}" espera ${def.params.length} parámetro(s) (${def.params.map((p) => "$" + p).join(", ")}) y recibió ${args.length}.`,
                `Pasa todos los parámetros en @usar ${name}(...).`,
                lineNum,
                "error"
              )
            );
          }
          // Una sola pasada: un valor como $b no vuelve a reemplazarse
          const values = new Map(
            def.params.map((param, idx) => [param, args[idx] ?? def.defaults[idx] ?? "inherit"])
          );
          expandedBody = expandedBody.replace(/\$([\p{L}\p{M}0-9_-]+)/gu, (m, name) => (values.has(name) ? values.get(name) : m));
        }

        const nextSeen = new Set(seen);
        nextSeen.add(name);
        // Se colapsan los saltos de línea sin romper los textos protegidos (\u0001N\u0001)
        const oneLine = expandedBody.replace(/(\u0001\d+\n*\u0001)|\s*\n\s*/g, (m, tok) => tok || " ");
        return resolveUsar(oneLine, nextSeen, lineNum);
      });
    }

    return resolveUsar(result);
  }

  // ───────────────────────── @crearmacro ─────────────────────────

  /**
   * Convierte "$a: 1px, $b" en { params, defaults, errors }.
   */
  function parseMacroParams(raw) {
    const params = [];
    const defaults = [];
    const errors = [];
    for (const item of splitTopLevelArgs(raw || "")) {
      const mm = item.match(/^\$?([\p{L}\p{M}0-9_-]+)\s*(?::\s*([\s\S]*))?$/u);
      if (!mm) {
        errors.push(`Parámetro inválido "${item}".`);
        continue;
      }
      if (params.includes(mm[1])) {
        errors.push(`Parámetro duplicado "$${mm[1]}".`);
        continue;
      }
      params.push(mm[1]);
      const fallback = mm[2] !== undefined ? mm[2].trim() : "";
      defaults.push(fallback === "" ? undefined : fallback);
    }
    return { params, defaults, errors };
  }

  /**
   * Registra (o reemplaza) una macro personalizada. Devuelve true si quedó registrada.
   */
  function defineUserMacro(rawName, parsed, body, diagnostics, line, localNames) {
    const name = String(rawName || "").replace(/^@/, "");
    const err = (code, message, hint) =>
      diagnostics.push(createDiagnostic(code, message, hint, line, "error"));

    if (!name) {
      err("MISSING_MACRO_NAME", "@crearmacro necesita un nombre.", "Escribe @crearmacro nombre($param: valor) { ... }.");
      return false;
    }
    if (!NAME_RE.test(name)) {
      err("INVALID_MACRO_NAME", `El nombre de macro "${name}" no es válido.`, "Usa letras, números, '-' o '_' y empieza con una letra.");
      return false;
    }
    const key = name.toLowerCase();
    if (RESERVED_NAMES.has(key)) {
      err("RESERVED_MACRO_NAME", `"${name}" es una directiva reservada y no se puede usar como macro.`, "Elige otro nombre.");
      return false;
    }
    if (parsed.errors.length) {
      parsed.errors.forEach((e) => err("INVALID_MACRO_PARAMS", `Macro "${name}": ${e}`, "Usa $nombre o $nombre: valor, separados por comas."));
      return false;
    }

    if (localNames) {
      if (localNames.has(key)) {
        diagnostics.push(
          createDiagnostic("MACRO_REDEFINED", `La macro "${name}" se define más de una vez; gana la última.`, "Renombra una de las dos.", line, "warn")
        );
      }
      localNames.add(key);
    }

    let clean = String(body || "").replace(/\s*\n\s*/g, " ").trim();
    if (clean && !/[;}]$/.test(clean)) clean += ";";
    if (!clean) {
      diagnostics.push(
        createDiagnostic("EMPTY_MACRO_BODY", `La macro "${name}" está vacía.`, "Agrega propiedades dentro de la macro.", line, "warn")
      );
    }

    const entry = { name, params: parsed.params, defaults: parsed.defaults, body: clean };
    const prev = userMacros.get(key);
    const changed =
      !prev ||
      prev.body !== entry.body ||
      JSON.stringify(prev.params) !== JSON.stringify(entry.params) ||
      JSON.stringify(prev.defaults) !== JSON.stringify(entry.defaults);

    if (changed) {
      if (BUILTIN_MACROS.has(key)) {
        diagnostics.push(
          createDiagnostic("MACRO_SHADOWS_BUILTIN", `La macro "${name}" reemplaza a la macro integrada @${key}.`, "Usa otro nombre si no era tu intención.", line, "warn")
        );
      }
      userMacros.set(key, entry);
      macroRevision++;
    }
    return true;
  }

  /**
   * Busca @crearmacro nombre($p: x) { ... }, registra la macro y borra la definición del CSS.
   * Se ejecuta sobre texto ya protegido; "restore" devuelve cadenas y urls originales.
   */
  function extractUserMacros(css, diagnostics, restore) {
    if (!/@crearmacro/i.test(css)) return css;
    const re = /@crearmacro\b\s*@?([\p{L}\p{M}0-9_-]*)\s*(?:\(((?:[^(){}]|\((?:[^()]|\([^()]*\))*\))*)\))?\s*\{/giu;
    const localNames = new Set();
    let out = "";
    let last = 0;
    let m;

    while ((m = re.exec(css))) {
      const braceStart = m.index + m[0].length - 1;
      const braceEnd = findMatchingBrace(css, braceStart);
      if (braceEnd === -1) continue; // el validador reporta el bloque sin cerrar

      out += css.slice(last, m.index) + css.slice(m.index, braceEnd + 1).replace(/[^\n]/g, "");
      last = braceEnd + 1;
      re.lastIndex = last;

      defineUserMacro(
        m[1],
        parseMacroParams(restore(m[2] || "")),
        restore(css.slice(braceStart + 1, braceEnd)),
        diagnostics,
        countLinesBefore(css, m.index),
        localNames
      );
    }
    return out + css.slice(last);
  }

  /**
   * Expande los usos @nombre; @nombre(a, b); y @nombre($param: valor); de las macros creadas.
   */
  function expandUserMacros(css, diagnostics, mask, seen = new Set()) {
    if (userMacros.size === 0 || css.indexOf("@") === -1) return css;

    const names = Array.from(userMacros.keys()).sort((a, b) => b.length - a.length).join("|");
    const re = new RegExp(
      "@(" + names + ")(?![\\p{L}\\p{M}0-9_-])(?:\\(((?:[^(){};]|\\((?:[^()]|\\([^()]*\\))*\\))*)\\))?\\s*;",
      "giu"
    );

    return css.replace(re, (match, rawName, rawArgs, offset) => {
      const key = rawName.toLowerCase();
      const def = userMacros.get(key);
      if (!def) return match;
      const fail = (code, message, hint) =>
        diagnostics.push(createDiagnostic(code, message, hint, countLinesBefore(css, offset), "error"));

      if (seen.has(key)) {
        fail("CIRCULAR_MACRO", `Recursión circular detectada en la macro "${def.name}".`,
          "Evita que una macro se llame a sí misma directa o indirectamente.");
        return `/* Error: macro circular "${def.name}" */`;
      }

      const values = new Map();
      const positional = [];
      const list = rawArgs && rawArgs.trim() ? splitTopLevelArgs(rawArgs) : [];

      for (const arg of list) {
        const named = arg.match(/^\$([\p{L}\p{M}0-9_-]+)\s*:\s*([\s\S]+)$/u);
        if (!named) {
          positional.push(arg);
        } else if (!def.params.includes(named[1])) {
          fail("UNKNOWN_MACRO_PARAM", `La macro "${def.name}" no tiene el parámetro "$${named[1]}".`,
            def.params.length ? `Parámetros disponibles: ${def.params.map((p) => "$" + p).join(", ")}.` : "Esta macro no recibe parámetros.");
        } else {
          values.set(named[1], named[2].trim());
        }
      }

      let p = 0;
      for (const arg of positional) {
        while (p < def.params.length && values.has(def.params[p])) p++;
        if (p >= def.params.length) {
          fail("MACRO_ARGS_MISMATCH", `La macro "${def.name}" recibe ${def.params.length} parámetro(s) y se le pasaron más.`,
            def.params.length ? `Usa: @${def.name}(${def.params.map((x) => "$" + x).join(", ")});` : `Usa: @${def.name};`);
          break;
        }
        values.set(def.params[p++], arg);
      }

      const missing = [];
      def.params.forEach((param, idx) => {
        if (values.has(param)) return;
        if (def.defaults[idx] !== undefined) {
          values.set(param, mask(def.defaults[idx]));
        } else {
          missing.push("$" + param);
          values.set(param, "inherit");
        }
      });
      if (missing.length) {
        fail("MACRO_ARGS_MISMATCH", `Falta(n) ${missing.join(", ")} en @${def.name}(...).`,
          `Pasa el valor o define un valor por defecto: @crearmacro ${def.name}(${missing[0]}: valor) { ... }.`);
      }

      // Una sola pasada: un valor como $b no vuelve a reemplazarse
      const body = mask(def.body).replace(/\$([\p{L}\p{M}0-9_-]+)/gu, (m, n) => (values.has(n) ? values.get(n) : m));
      return expandUserMacros(body, diagnostics, mask, new Set(seen).add(key));
    });
  }

  /** Registra solo las definiciones @crearmacro de un texto, sin compilarlo ni reportar errores. */
  function preloadMacros(source) {
    if (typeof source !== "string" || !/@crearmacro/i.test(source)) return;
    const silent = [];
    const { cleaned } = parseStrictDirective(source);
    const { masked, restore } = protect(lexNormalize(cleaned, silent));
    extractUserMacros(masked, silent, restore);
  }

  // ───────────────────────── Macros integradas ─────────────────────────

  function expandMacros(css, diagnostics, restore = (t) => t) {
    // Validar argumentos vacíos en macros que los requieren
    css.replace(/@(cuadricula|gradiente|texto-gradiente|borde|animar)\(\s*\)\s*;/g, (match, mName, offset) => {
      diagnostics.push(
        createDiagnostic(
          "EMPTY_MACRO_ARGS",
          `La macro "@${mName}()" no puede ir vacía.`,
          `Pasa los argumentos requeridos dentro de @${mName}(...).`,
          countLinesBefore(css, offset),
          "error"
        )
      );
      return match;
    });

    // Validar @animar con nombre desconocido
    css.replace(/@animar\(([^;{}]+)\)\s*;/g, (match, rawArgs, offset) => {
      const [animName] = splitTopLevelArgs(rawArgs);
      if (animName && !VALID_ANIMS.has(animName)) {
        diagnostics.push(
          createDiagnostic(
            "UNKNOWN_ANIMATION",
            `Animación desconocida "${animName}" en @animar().`,
            `Usa una animación válida: ${Array.from(VALID_ANIMS).join(", ")}.`,
            countLinesBefore(css, offset),
            "error"
          )
        );
      }
      return match;
    });

    // Expandir macros registradas desde JS con registerMacro()
    for (const [macroName, handler] of customMacros.entries()) {
      const run = (...args) => {
        try {
          const out = handler(...args);
          const text = out == null ? "" : String(out).trim();
          return text && !/[;}]$/.test(text) ? `${text};` : text;
        } catch (err) {
          diagnostics.push(
            createDiagnostic(
              "MACRO_HANDLER_ERROR",
              `La macro "@${macroName}" lanzó un error: ${err?.message || err}.`,
              "Revisa la función registrada con registerMacro().",
              1,
              "error"
            )
          );
          return "";
        }
      };
      const reWithArgs = new RegExp(`@${macroName}\\(([^;{}]+)\\)\\s*;`, "g");
      css = css.replace(reWithArgs, (_, rawArgs) => run(...splitTopLevelArgs(rawArgs).map(restore)));
      const reNoArgs = new RegExp(`@${macroName}\\s*;`, "g");
      css = css.replace(reNoArgs, () => run());
    }

    return css
      .replace(/@centrar-col\s*;/g, "display: flex; flex-direction: column; justify-content: center; align-items: center;")
      .replace(/@centrar-abs\s*;/g, "position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);")
      .replace(/@centrar\s*;/g, "display: flex; justify-content: center; align-items: center;")
      .replace(/@fila\(([^;{}]+)\)\s*;/g, (_, gap) => `display: flex; flex-direction: row; gap: ${gap.trim()};`)
      .replace(/@fila\s*;/g, "display: flex; flex-direction: row;")
      .replace(/@columna\(([^;{}]+)\)\s*;/g, (_, gap) => `display: flex; flex-direction: column; gap: ${gap.trim()};`)
      .replace(/@columna\s*;/g, "display: flex; flex-direction: column;")
      .replace(/@cuadricula\(([^;{}]+)\)\s*;/g, (_, rawArgs) => {
        const [cols = "2", gap = "16px"] = splitTopLevelArgs(rawArgs);
        return `display: grid; grid-template-columns: repeat(${cols}, minmax(0, 1fr)); gap: ${gap};`;
      })
      .replace(/@pantalla\s*;/g, "width: 100vw; min-height: 100vh;")
      .replace(/@llenar\s*;/g, "width: 100%; height: 100%;")
      .replace(/@fijo-arriba\s*;/g, "position: fixed; top: 0; left: 0; width: 100%; z-index: 1000;")
      .replace(/@pegar-arriba(?:\(([^;{}]+)\))?\s*;/g, (_, top) => `position: sticky; top: ${top ? top.trim() : "0"}; z-index: 500;`)
      .replace(/@absoluto(?:\(([^;{}]+)\))?\s*;/g, (_, rawArgs) => {
        if (!rawArgs) return "position: absolute; inset: 0;";
        const [t = "0", r = t, b = t, l = r] = splitTopLevelArgs(rawArgs);
        return `position: absolute; top: ${t}; right: ${r}; bottom: ${b}; left: ${l};`;
      })
      .replace(/@cristal\(([^;{}]+)\)\s*;/g, (_, blur) => {
        const b = blur.trim();
        return `background: rgba(255, 255, 255, 0.12); backdrop-filter: blur(${b}); -webkit-backdrop-filter: blur(${b}); border: 1px solid rgba(255, 255, 255, 0.2);`;
      })
      .replace(/@cristal\s*;/g, "background: rgba(255, 255, 255, 0.12); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.2);")
      .replace(/@gradiente\(([^;{}]+)\)\s*;/g, (_, rawArgs) => {
        const args = splitTopLevelArgs(rawArgs);
        if (args.length === 2) return `background: linear-gradient(135deg, ${args[0]}, ${args[1]});`;
        const [dir = "135deg", ...stops] = args;
        return `background: linear-gradient(${dir}, ${stops.join(", ")});`;
      })
      .replace(/@texto-gradiente\(([^;{}]+)\)\s*;/g, (_, rawArgs) => {
        const [c1 = "#ff6b00", c2 = "#ffb703"] = splitTopLevelArgs(rawArgs);
        return `background: linear-gradient(135deg, ${c1}, ${c2}); -webkit-background-clip: text; background-clip: text; color: transparent;`;
      })
      .replace(/@borde\(([^;{}]+)\)\s*;/g, (_, rawArgs) => {
        const [width = "1px", color = "rgba(255,255,255,0.2)", style = "solid"] = splitTopLevelArgs(rawArgs);
        return `border: ${width} ${style} ${color};`;
      })
      .replace(/@espacio\(([^;{}]+)\)\s*;/g, (_, rawArgs) => {
        const [p = "16px", m] = splitTopLevelArgs(rawArgs);
        return m ? `padding: ${p}; margin: ${m};` : `padding: ${p};`;
      })
      .replace(/@aspecto\(([^;{}]+)\)\s*;/g, (_, ratio) => `aspect-ratio: ${ratio.trim()};`)
      .replace(/@scroll-oculto\s*;/g, "scrollbar-width: none; -ms-overflow-style: none;")
      .replace(/@solo-lector\s*;/g, "position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;")
      .replace(/@sin-seleccion\s*;/g, "-webkit-user-select: none; user-select: none;")
      .replace(/@sombra\(suave\)\s*;/g, "box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);")
      .replace(/@sombra\(media\)\s*;/g, "box-shadow: 0 10px 25px rgba(0, 0, 0, 0.25);")
      .replace(/@sombra\(fuerte\)\s*;/g, "box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);")
      .replace(/@sombra\(neon(?:\s*,\s*([^;{}]+))?\)\s*;/g, (_, color) => {
        const c = color ? color.trim() : "#ff6b00";
        return `box-shadow: 0 0 18px ${c}, 0 0 36px color-mix(in srgb, ${c} 45%, transparent);`;
      })
      .replace(/@truncar\s*;/g, "overflow: hidden; text-overflow: ellipsis; white-space: nowrap;")
      .replace(/@ocultar\s*;/g, "display: none !important;")
      .replace(/@suave\(([^;{}]+)\)\s*;/g, (_, dur) => `transition: all ${dur.trim()} cubic-bezier(0.4, 0, 0.2, 1);`)
      .replace(/@suave\s*;/g, "transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);")
      .replace(/@redondo\s*;/g, "border-radius: 9999px;")
      .replace(/@reset\s*;/g, "margin: 0; padding: 0; box-sizing: border-box;");
  }

  function expandFunctions(css) {
    css = css.replace(/(^|[{};\u0001])(\s*)\$([\p{L}\p{M}][\p{L}\p{M}0-9_-]*)(?=\s*:)/gu, "$1$2--$3");
    css = css.replace(/(?<![\p{L}\p{M}0-9_-])\$([\p{L}\p{M}][\p{L}\p{M}0-9_-]*)/gu, "var(--$1)");

    css = replaceFunction(css, "fluido", (raw) => {
      const [minVal = "1rem", maxVal = "2rem"] = splitTopLevelArgs(raw);
      return `clamp(${minVal}, 2.5vw + 0.5rem, ${maxVal})`;
    });

    css = replaceFunction(css, "oscuro", (raw) => {
      const [color = "#000", pct = "20%"] = splitTopLevelArgs(raw);
      return `color-mix(in srgb, ${color}, #000 ${pct})`;
    });

    css = replaceFunction(css, "claro", (raw) => {
      const [color = "#fff", pct = "20%"] = splitTopLevelArgs(raw);
      return `color-mix(in srgb, ${color}, #fff ${pct})`;
    });

    css = replaceFunction(css, "alfa", (raw) => {
      const [color = "#000", pct = "50%"] = splitTopLevelArgs(raw);
      return `color-mix(in srgb, ${color} ${pct}, transparent)`;
    });

    css = replaceFunction(css, "mezcla", (raw) => {
      const [c1 = "#ff6b00", c2 = "#111", pct = "50%"] = splitTopLevelArgs(raw);
      return `color-mix(in srgb, ${c1} ${pct}, ${c2})`;
    });

    css = replaceFunction(css, "rem", (raw) => {
      if (raw.includes("(")) return `rem(${raw})`;
      const num = parseFloat(raw);
      return Number.isNaN(num) ? "NaN" : `${+(num / 16).toFixed(4)}rem`;
    });

    css = css.replace(/(?<![\p{L}\p{M}0-9_-])tam\s*:\s*([^;{}]+);/gu, (_, expr) => {
      const parts = expr.trim().split(/\s+/);
      if (parts.length < 2) return `width: ${expr.trim()};`;
      const [w, ...rest] = parts;
      return `width: ${w}; height: ${rest.join(" ")};`;
    });

    css = css.replace(/(?<![\p{L}\p{M}0-9_-])pos\s*:\s*([^;{}]+);/gu, (_, expr) => {
      const parts = expr.trim().split(/\s+/);
      if (parts.length < 4) return `inset: ${expr.trim()};`;
      const [t, r, b, ...lRest] = parts;
      return `top: ${t}; right: ${r}; bottom: ${b}; left: ${lRest.join(" ")};`;
    });

    return css;
  }

  function processAnimations(css) {
    const animPattern = new RegExp(
      `@animar\\((${Array.from(VALID_ANIMS).join("|")})(?:\\s*,\\s*([^;{}]+))?\\)\\s*;`,
      "g"
    );
    const used = new Set();
    const updated = css.replace(animPattern, (_, anim, dur) => {
      used.add(anim);
      const duration = dur ? dur.trim() : anim === "aparecer" || anim === "deslizar" ? "0.45s" : "2s";
      const iter = anim === "aparecer" || anim === "deslizar" ? "1 forwards" : "infinite";
      return `animation: olga-${anim} ${duration} ease-in-out ${iter};`;
    });

    if (used.size === 0) return updated;

    const keyframes = Array.from(used)
      .map((name) => BUILTIN_KEYFRAMES[name])
      .join("\n");

    const head = updated.match(/^(?:\s|\u0001\d+\n*\u0001|@(?:charset|import|namespace)\b[^;{}]*;)*/)[0];
    return `${head}${keyframes}\n${updated.slice(head.length)}`;
  }

  function flattenNesting(css, parents = null) {
    let decls = "";
    let nested = "";
    let i = 0;

    while (i < css.length) {
      const openIdx = css.indexOf("{", i);
      const closeIdx = openIdx === -1 ? -1 : findMatchingBrace(css, openIdx);
      if (closeIdx === -1) {
        decls += css.slice(i);
        break;
      }

      // Lo anterior al último ';' son declaraciones; lo demás, el selector
      const raw = css.slice(i, openIdx);
      const cut = raw.lastIndexOf(";") + 1;
      decls += raw.slice(0, cut);

      // Los comentarios previos al selector se separan para no romper @media
      let header = raw.slice(cut).trim();
      const comments = header.match(/^(?:\u0001\d+\n*\u0001\s*)*/)[0];
      header = header.slice(comments.length);
      nested += comments;

      const body = css.slice(openIdx + 1, closeIdx);

      if (/^@(media|supports|layer|container)\b/i.test(header)) {
        const inner = flattenNesting(body, parents).trim();
        // Un @media vacío no hace nada; @layer vacío sí importa (define el orden)
        if (inner || /^@layer\b/i.test(header)) nested += `${header} {\n${inner}\n}\n`;
      } else if (/^@/.test(header)) {
        // @keyframes, @font-face, @page, @property...: se copian tal cual
        nested += `${header} {\n${body.trim()}\n}\n`;
      } else {
        let selectors = [header];
        if (parents) {
          selectors = [];
          for (const parent of parents) {
            for (const child of splitTopLevelArgs(header)) {
              selectors.push(child.includes("&") ? child.replace(/&/g, () => parent) : `${parent} ${child}`);
            }
          }
        }
        nested += flattenNesting(body, parents ? selectors : splitTopLevelArgs(header));
      }
      i = closeIdx + 1;
    }

    if (!parents) {
      const vars = [];
      const rest = decls
        .replace(/--[\p{L}\p{M}0-9_-]+\s*:[^;]*;/gu, (d) => {
          vars.push(`  ${d}`);
          return "";
        })
        .trim();
      const root = vars.length ? `:root {\n${vars.join("\n")}\n}\n` : "";
      return `${rest ? `${rest}\n` : ""}${root}${nested}`;
    }

    const own = decls.trim();
    return own ? `${parents.join(", ")} {\n  ${own}\n}\n${nested}` : nested;
  }

  function minify(css) {
    if (typeof css !== "string") return "";
    const { masked, restore } = protect(css);
    // No se tocan '+', '>', '~' (calc) ni el espacio antes de ':' (".a :hover")
    return restore(
      masked
        .replace(/\u0001(\d+)\n*\u0001/g, (m) => (restore(m).startsWith("/*") ? " " : m))
        .replace(/\s+/g, " ")
        .replace(/ ?([{};,]) ?/g, "$1")
        .replace(/: /g, ":")
        .replace(/;}/g, "}")
        .trim()
    );
  }

  const PROTECT_RE =
    /\\[\s\S]|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\/\*[\s\S]*?\*\/|url\(\s*[^"'\s)][^)]*\)/gi;

  /**
   * Oculta cadenas, comentarios y url() detrás de marcadores \u0001N\u0001.
   * mask() permite proteger más texto (p. ej. el cuerpo de una macro) en el mismo almacén.
   */
  function protect(css) {
    const store = [];
    const mask = (text) =>
      String(text).replace(PROTECT_RE, (m) => (m[0] === "\\" ? m : `\u0001${store.push(m) - 1}${m.replace(/[^\n]/g, "")}\u0001`));
    const restore = (text) => String(text).replace(/\u0001(\d+)\n*\u0001/g, (_, n) => store[n]);
    return { masked: mask(css), restore, mask };
  }

  /** Reemplaza nombre(...) respetando paréntesis anidados, de adentro hacia afuera. */
  function replaceFunction(css, name, handler) {
    // String.raw: con una plantilla normal "\p" pierde la barra y el lookbehind queda mal
    const re = new RegExp(String.raw`(?<![\p{L}\p{M}0-9_-])${name}\(`, "gu");
    let out = "";
    let last = 0;
    let match;
    while ((match = re.exec(css))) {
      const open = re.lastIndex - 1;
      let depth = 0;
      let close = -1;
      for (let i = open; i < css.length; i++) {
        if (css[i] === "(") depth++;
        else if (css[i] === ")" && --depth === 0) {
          close = i;
          break;
        } else if (css[i] === ";" || css[i] === "{" || css[i] === "}") break;
      }
      if (close === -1) continue;
      const inner = replaceFunction(css.slice(open + 1, close), name, handler);
      out += css.slice(last, match.index) + handler(inner);
      last = close + 1;
      re.lastIndex = last;
    }
    return out + css.slice(last);
  }

  function transform(source, diagnostics) {
    const normalized = lexNormalize(source, diagnostics);
    const { masked, restore, mask } = protect(normalized);
    let css = extractUserMacros(masked, diagnostics, restore);
    css = expandUserMacros(css, diagnostics, mask);
    css = processMixins(css, diagnostics);
    css = expandUserMacros(css, diagnostics, mask); // macros que aparecieron dentro de mixins
    css = expandMacros(css, diagnostics, restore);
    css = expandFunctions(css);
    css = processAnimations(css);
    css = flattenNesting(css);
    return { css: restore(css), normalized };
  }

  /**
   * Valida código OlgaCSS sin inyectarlo en el DOM.
   */
  function validate(source) {
    const diagnostics = [];
    if (typeof source !== "string" || !source.trim()) {
      return { valid: true, diagnostics };
    }
    const { cleaned, mode } = parseStrictDirective(source);
    if (mode === "off") return { valid: true, diagnostics };
    validateSyntax(transform(cleaned, diagnostics).normalized, diagnostics);
    return {
      valid: diagnostics.filter((d) => d.severity === "error").length === 0,
      diagnostics,
    };
  }

  /**
   * Compila OlgaCSS a CSS nativo.
   * Por defecto strict = true (reporta errores en consola sí o sí).
   */
  function compile(source, options = {}) {
    if (typeof source !== "string" || !source.trim()) return "";

    const { cleaned, mode } = parseStrictDirective(source);
    let strict = options.strict !== undefined ? Boolean(options.strict) : true;
    let throwInStrict = Boolean(options.throwInStrict);

    if (mode === "off") strict = false;
    if (mode === "on" || mode === "warn") strict = true;
    if (mode === "error") {
      strict = true;
      throwInStrict = true;
    }

    const onError = typeof options.onError === "function" ? options.onError : null;
    const diagnostics = [];

    try {
      let { css, normalized } = transform(cleaned, diagnostics);

      if (strict) {
        validateSyntax(normalized, diagnostics);
        emitDiagnostics(diagnostics, onError);

        if (throwInStrict && diagnostics.some((d) => d.severity === "error")) {
          throw new Error(diagnostics.map((d) => d.formatted).join("\n"));
        }
      }

      if (options && options.minify) {
        css = minify(css);
      }

      return css.trim();
    } catch (err) {
      nativeConsole.error("[OlgaCSS] Fallo fatal de compilación:", err.message || err);
      if (throwInStrict) throw err;
      return "";
    }
  }

  function mount(source, id = "olgacss-runtime", options = {}) {
    if (typeof document === "undefined") return compile(source, options);
    const css = compile(source, options);
    let style = document.getElementById(id);
    if (!style) {
      style = document.createElement("style");
      style.id = id;
      style.setAttribute("data-engine", `OlgaCSS-v${VERSION}`);
      document.head.appendChild(style);
    }
    if (style.textContent !== css) {
      style.textContent = css;
    }
    return css;
  }

  // ───────────────────────── API de macros ─────────────────────────

  /** Registra una macro escrita como función JS: registerMacro("nombre", (a, b) => "css;") */
  function registerMacro(name, handler) {
    if (typeof name !== "string" || typeof handler !== "function") {
      nativeConsole.warn("[OlgaCSS] registerMacro(nombre, función) necesita un nombre y una función.");
      return false;
    }
    const key = name.replace(/^@/, "").toLowerCase();
    if (!NAME_RE.test(key) || RESERVED_NAMES.has(key)) {
      nativeConsole.warn(`[OlgaCSS] "${name}" no es un nombre de macro válido o es una directiva reservada.`);
      return false;
    }
    customMacros.set(key, handler);
    macroRevision++;
    return true;
  }

  /**
   * Crea una macro desde JS, equivalente a @crearmacro.
   *   crearMacro("tarjeta($pad: 16px)", "padding: $pad;")
   *   crearMacro("tarjeta", { params: { pad: "16px" }, css: "padding: $pad;" })
   *   crearMacro("tarjeta", (pad) => `padding: ${pad};`)   // función JS
   */
  function crearMacro(header, definition, options = {}) {
    if (typeof definition === "function") return registerMacro(header, definition);

    const diagnostics = [];
    const fail = (code, message, hint) => {
      diagnostics.push(createDiagnostic(code, message, hint, 1, "error"));
      emitDiagnostics(diagnostics, options.onError);
      return false;
    };

    const head = String(header ?? "").trim().replace(/^@/, "");
    const hm = head.match(/^([\p{L}\p{M}0-9_-]*)\s*(?:\(([\s\S]*)\))?$/u);
    if (!hm) return fail("INVALID_MACRO_NAME", `Encabezado de macro inválido "${head}".`, 'Usa crearMacro("nombre($param: valor)", "css").');

    let rawParams = hm[2] || "";
    let body;
    if (typeof definition === "string") {
      body = definition;
    } else if (definition && typeof definition === "object") {
      body = String(definition.css ?? definition.cuerpo ?? definition.body ?? "");
      if (definition.params) {
        rawParams = (Array.isArray(definition.params)
          ? definition.params
          : Object.entries(definition.params).map(([k, v]) => `${k}: ${v}`)
        ).join(", ");
      }
    } else {
      return fail("INVALID_MACRO_BODY", "crearMacro necesita un texto CSS, un objeto { params, css } o una función.", 'Ejemplo: crearMacro("caja($pad: 8px)", "padding: $pad;").');
    }

    const parsed = parseMacroParams(lexNormalize(rawParams, diagnostics));
    const ok = defineUserMacro(hm[1], parsed, lexNormalize(body, diagnostics), diagnostics, 1, null);
    emitDiagnostics(diagnostics, options.onError);
    return ok;
  }

  /** Elimina una macro (de @crearmacro, crearMacro o registerMacro). */
  function borrarMacro(name) {
    const key = String(name ?? "").replace(/^@/, "").toLowerCase();
    const a = userMacros.delete(key);
    const b = customMacros.delete(key);
    if (a || b) macroRevision++;
    return a || b;
  }

  /** Lista las macros personalizadas registradas. */
  function listarMacros() {
    const out = [];
    userMacros.forEach((d) =>
      out.push({
        nombre: d.name,
        tipo: "css",
        parametros: d.params.map((p, i) => (d.defaults[i] !== undefined ? `$${p}: ${d.defaults[i]}` : `$${p}`)),
        cuerpo: d.body,
      })
    );
    customMacros.forEach((_, nombre) => out.push({ nombre, tipo: "js", parametros: [], cuerpo: null }));
    return out;
  }

  function setVar(name, value, target) {
    if (typeof document === "undefined") return;
    const el = target || document.documentElement;
    const prop = name.startsWith("--") ? name : `--${name.replace(/^\$/, "")}`;
    el.style.setProperty(prop, value);
  }

  function getVar(name, target) {
    if (typeof document === "undefined" || typeof getComputedStyle === "undefined") return "";
    const el = target || document.documentElement;
    const prop = name.startsWith("--") ? name : `--${name.replace(/^\$/, "")}`;
    return getComputedStyle(el).getPropertyValue(prop).trim();
  }

  function setTheme(themeName) {
    if (typeof document === "undefined") return;
    document.documentElement.setAttribute("data-tema", themeName);
  }

  const processedInlineElements = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  const loadedExternalCache = new Map();
  let inlineCounter = 0;
  const inlineStyles = new Map(); // clase -> elemento
  const blockStyles = new Set(); // ids creados para <style> y <link>

  function removeOrphans() {
    inlineStyles.forEach((el, cls) => {
      if (el.isConnected && el.hasAttribute("ocss") && el.classList.contains(cls)) return;
      document.getElementById(`style-${cls}`)?.remove();
      el.classList.remove(cls);
      inlineStyles.delete(cls);
      if (processedInlineElements?.get(el)?.cls === cls) processedInlineElements.delete(el);
    });
  }

  /** Descarga un .ocss (con caché). Devuelve null si falla. */
  async function loadExternal(href, options) {
    if (!href) return null;
    try {
      let raw = options.force ? undefined : loadedExternalCache.get(href);
      if (raw === undefined) {
        const res = await fetch(href, options.force ? { cache: "reload" } : undefined);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        raw = await res.text();
        loadedExternalCache.set(href, raw);
      }
      return raw;
    } catch (err) {
      nativeConsole.error(`[OlgaCSS] No se pudo cargar "${href}":`, err.message);
      return null;
    }
  }

  async function scanDocument(options = {}) {
    if (typeof document === "undefined") return;

    removeOrphans();

    const blocks = Array.from(document.querySelectorAll('style[type="text/ocss"], style[data-ocss]'));
    const links = Array.from(document.querySelectorAll('link[type="text/ocss"], link[href$=".ocss"]'));
    const hrefs = links.map((l) => l.getAttribute("href"));

    // Los archivos externos se bajan en paralelo y antes de compilar, para que las
    // macros definidas en ellos ya existan cuando se usen en otro lado.
    const mustFetch = hrefs.some((h) => h && (options.force || !loadedExternalCache.has(h)));
    const files = mustFetch
      ? await Promise.all(hrefs.map((h) => loadExternal(h, options)))
      : hrefs.map((h) => (h ? loadedExternalCache.get(h) ?? null : null));

    // Primero se registran todas las @crearmacro de la página
    blocks.forEach((b) => preloadMacros(b.textContent));
    files.forEach((f) => preloadMacros(f));

    document.querySelectorAll("[ocss]").forEach((el) => {
      const rawAttr = el.getAttribute("ocss") || "";
      if (processedInlineElements) {
        const prev = processedInlineElements.get(el);
        // Se recompila si cambió el atributo o alguna macro
        if (prev && prev.raw === rawAttr && prev.rev === macroRevision) return;
        if (prev && prev.cls) {
          el.classList.remove(prev.cls);
          document.getElementById(`style-${prev.cls}`)?.remove();
          inlineStyles.delete(prev.cls);
        }
      }

      const cls = `ocss-el-${++inlineCounter}`;
      el.classList.add(cls);
      inlineStyles.set(cls, el);
      const attr = rawAttr.trim();
      const body = !attr || /[;}!]$/.test(attr) ? attr : `${attr};`;
      mount(`.${cls} {\n  ${body}\n}`, `style-${cls}`, options);
      if (processedInlineElements) {
        processedInlineElements.set(el, { raw: rawAttr, cls, rev: macroRevision });
      }
    });

    const alive = new Set();
    blocks.forEach((block, idx) => {
      const id = block.id ? `${block.id}-compiled` : `ocss-block-${idx}`;
      alive.add(id);
      mount(block.textContent, id, options);
    });

    links.forEach((_, idx) => alive.add(`ocss-file-${idx}`));
    blockStyles.forEach((id) => {
      if (!alive.has(id)) document.getElementById(id)?.remove();
    });
    blockStyles.clear();
    alive.forEach((id) => blockStyles.add(id));

    files.forEach((raw, idx) => {
      if (raw !== null && raw !== undefined) mount(raw, `ocss-file-${idx}`, options);
    });
  }

  let stopLive = null;

  /** Revisa los .ocss cada "ms" milisegundos y aplica los cambios. Devuelve una función para detenerlo. */
  function live(ms = 2000, options = {}) {
    if (typeof document === "undefined") return () => {};
    if (stopLive) stopLive();
    let timer = null;
    let stopped = false;

    const check = async () => {
      const links = document.querySelectorAll('link[type="text/ocss"], link[href$=".ocss"]');
      let changed = false;
      for (let idx = 0; idx < links.length; idx++) {
        const href = links[idx].getAttribute("href");
        if (!href) continue;
        try {
          const res = await fetch(href, { cache: "no-cache" });
          if (!res.ok) continue;
          const raw = await res.text();
          if (stopped) return;
          if (raw !== loadedExternalCache.get(href)) {
            loadedExternalCache.set(href, raw);
            changed = true;
          }
        } catch {
          // sin conexión: se intenta de nuevo en la siguiente vuelta
        }
      }
      // Un solo escaneo: así también se actualizan los elementos que usan macros que cambiaron
      if (changed && !stopped) await scanDocument(options);
      if (!stopped) timer = setTimeout(check, Math.max(500, ms));
    };

    timer = setTimeout(check, Math.max(500, ms));
    stopLive = () => {
      stopped = true;
      clearTimeout(timer);
      stopLive = null;
    };
    return stopLive;
  }

  let activeObserver = null;

  function watch(debounceMs = 60, options = {}) {
    if (typeof document === "undefined" || typeof MutationObserver === "undefined") {
      return null;
    }
    if (activeObserver) return activeObserver;

    let timer = null;
    const scheduleScan = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        scanDocument(options);
      }, debounceMs);
    };

    const SOURCES = '[ocss], style[type="text/ocss"], style[data-ocss], link[type="text/ocss"], link[href$=".ocss"]';
    const isRelevant = (node) =>
      node.nodeType === 1 && (node.matches(SOURCES) || node.querySelector(SOURCES) !== null);

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        const target = m.target.nodeType === 1 ? m.target : m.target.parentElement;
        if (target && target.matches('style[data-engine^="OlgaCSS"]')) continue;
        if (
          m.type === "attributes" ||
          // texto de un <style type="text/ocss"> que cambió
          (target && target.matches('style[type="text/ocss"], style[data-ocss]')) ||
          (m.type === "childList" && [...m.addedNodes, ...m.removedNodes].some(isRelevant))
        ) {
          scheduleScan();
          break;
        }
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["ocss"],
    });

    const disconnect = observer.disconnect.bind(observer);
    observer.disconnect = () => {
      disconnect();
      activeObserver = null;
    };
    activeObserver = observer;
    return observer;
  }

  const OlgaCSS = {
    version: VERSION,
    extension: ".ocss",
    mimeType: "text/ocss",
    TOKEN_MAP,
    compile,
    validate,
    minify,
    mount,
    registerMacro,
    crearMacro,
    borrarMacro,
    listarMacros,
    setVar,
    getVar,
    setTheme,
    scanDocument,
    watch,
    live,
  };

  global.OlgaCSS = OlgaCSS;

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => scanDocument());
    } else {
      scanDocument();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
