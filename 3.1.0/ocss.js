/**
 * OlgaCSS Engine v3.1.0 — Strict & Production Hardened
 * Motor CSS nativo sin dependencias con sintaxis US / LATAM / ES,
 * modo estricto con reporte garantizado en consola, mixins parametrizables,
 * anidamiento profundo y macros avanzadas.
 */
(function (global) {
  "use strict";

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
    "centrar", "centrar-col", "fila", "columna", "cuadricula",
    "pantalla", "llenar", "fijo-arriba", "pegar-arriba", "absoluto",
    "cristal", "sombra", "truncar", "ocultar", "suave", "redondo",
    "reset", "gradiente", "texto-gradiente", "borde", "espacio",
    "aspecto", "scroll-oculto", "animar", "mixin", "usar", "olgastrict",
    "media", "keyframes", "font-face", "supports", "layer", "page",
    "import", "charset", "namespace", "container", "property"
  ]);

  const customMacros = new Map();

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
      return "";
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
      if (ch === "!" && /^important\b/i.test(source.slice(i + 1).trimStart())) {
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
    css.replace(/([^{}\n]+)\{\s*\}/g, (_, sel, offset) => {
      const cleanSel = sel.trim();
      if (cleanSel && !cleanSel.startsWith("/*")) {
        diagnostics.push(
          createDiagnostic(
            "EMPTY_RULE_BLOCK",
            `El bloque "${cleanSel} { }" está vacío.`,
            "Agrega propiedades dentro del bloque o elimínalo.",
            countLinesBefore(css, offset),
            "warn"
          )
        );
      }
      return "";
    });

    // Validación línea por línea
    const lines = css.split("\n");
    lines.forEach((lineText, idx) => {
      const lineNum = idx + 1;
      const trimmed = lineText.replace(/\/\*[\s\S]*?\*\//g, "").trim();
      if (!trimmed) return;

      // Macros @ desconocidas
      const atMatch = trimmed.match(/^@([a-zA-Z0-9_-]+)/);
      if (atMatch) {
        const atName = atMatch[1].toLowerCase();
        if (!KNOWN_AT_RULES.has(atName) && !customMacros.has(atName)) {
          diagnostics.push(
            createDiagnostic(
              "UNKNOWN_MACRO",
              `La macro o directiva "@${atMatch[1]}" no existe en OlgaCSS.`,
              "Revisa el nombre de la macro (ej. @centrar, @fila, @cuadricula, @cristal, @animar).",
              lineNum,
              "error"
            )
          );
        }
        return;
      }

      // Ignorar líneas de apertura/cierre de bloque
      if (trimmed.endsWith("{") || trimmed === "}") return;

      // Declaración vacía tipo "color: ;"
      if (/^[a-zA-Z-]+\s*:\s*;\s*$/.test(trimmed)) {
        diagnostics.push(
          createDiagnostic(
            "EMPTY_DECLARATION",
            `Declaración vacía en "${trimmed}".`,
            "Agrega un valor después de ':' (por ejemplo, 12px, #ff6b00 o auto).",
            lineNum,
            "error"
          )
        );
        return;
      }

      // Valor sin propiedad tipo ": 20px;"
      if (/^:\s*[^;]+;?$/.test(trimmed)) {
        diagnostics.push(
          createDiagnostic(
            "MISSING_PROPERTY",
            `Falta el nombre de la propiedad antes de '${trimmed}'.`,
            "Escribe 'propiedad: valor;' (ejemplo: padding: 20px;).",
            lineNum,
            "error"
          )
        );
        return;
      }

      // Línea dentro de bloque sin ':' ni '{'
      if (!trimmed.includes(":") && !trimmed.includes("{") && !trimmed.includes("}")) {
        diagnostics.push(
          createDiagnostic(
            "INVALID_STATEMENT",
            `Instrucción inválida "${trimmed}" (falta ':' o '{').`,
            "Si es una propiedad usa 'clave: valor;'; si es un selector ábrelo con '{' o '¡'.",
            lineNum,
            "error"
          )
        );
        return;
      }

      // Propiedad con valor pero sin ';' al final
      if (trimmed.includes(":") && !trimmed.endsWith(";") && !trimmed.endsWith("{") && !trimmed.endsWith(",")) {
        diagnostics.push(
          createDiagnostic(
            "MISSING_SEMICOLON",
            `Falta punto y coma ';' al final de "${trimmed}".`,
            `Agrega ';' al final: "${trimmed};".`,
            lineNum,
            "error"
          )
        );
      }

      // Valor con 'undefined' o 'NaN'
      if (/:\s*(undefined|NaN)\b/i.test(trimmed)) {
        diagnostics.push(
          createDiagnostic(
            "INVALID_COMPUTED_VALUE",
            `Valor inválido detectado en "${trimmed}".`,
            "Revisa los argumentos de tus funciones o variables.",
            lineNum,
            "error"
          )
        );
      }
    });
  }

  /**
   * Procesa @mixin nombre($a, $b) { ... } y @usar nombre(1, 2);
   */
  function processMixins(css, diagnostics) {
    const mixins = new Map();
    let result = "";
    let i = 0;

    while (i < css.length) {
      const slice = css.slice(i);
      const mixinMatch = slice.match(/^@mixin\s+([a-zA-Z0-9_-]+)(?:\(([^)]*)\))?\s*\{/);
      if (mixinMatch) {
        const name = mixinMatch[1];
        const rawParams = mixinMatch[2] || "";
        const params = rawParams
          .split(",")
          .map((p) => p.trim().replace(/^\$/, ""))
          .filter(Boolean);

        const braceStart = i + mixinMatch[0].length - 1;
        const braceEnd = findMatchingBrace(css, braceStart);
        if (braceEnd !== -1) {
          mixins.set(name, {
            params,
            body: css.slice(braceStart + 1, braceEnd).trim(),
          });
          i = braceEnd + 1;
          continue;
        }
      }
      result += css[i++];
    }

    function resolveUsar(text, seen = new Set()) {
      return text.replace(/@usar\s+([a-zA-Z0-9_-]+)(?:\(([^;{}]*)\))?\s*;/g, (match, name, rawArgs, offset) => {
        const lineNum = countLinesBefore(css, offset);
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
          if (args.length < def.params.length) {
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
          def.params.forEach((param, idx) => {
            const val = args[idx] !== undefined ? args[idx] : "inherit";
            const paramRegex = new RegExp(`\\$${param}\\b`, "g");
            expandedBody = expandedBody.replace(paramRegex, val);
          });
        }

        const nextSeen = new Set(seen);
        nextSeen.add(name);
        return resolveUsar(expandedBody, nextSeen);
      });
    }

    return resolveUsar(result);
  }

  function expandMacros(css, diagnostics) {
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
    css.replace(/@animar\(([^;{}()]+)\)\s*;/g, (match, rawArgs, offset) => {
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

    // Expandir macros personalizadas registradas por el usuario
    for (const [macroName, handler] of customMacros.entries()) {
      const reWithArgs = new RegExp(`@${macroName}\\(([^;{}]+)\\)\\s*;`, "g");
      css = css.replace(reWithArgs, (_, rawArgs) => handler(...splitTopLevelArgs(rawArgs)));
      const reNoArgs = new RegExp(`@${macroName}\\s*;`, "g");
      css = css.replace(reNoArgs, () => handler());
    }

    return css
      .replace(/@centrar-col\s*;/g, "display: flex; flex-direction: column; justify-content: center; align-items: center;")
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
    css = css.replace(/(?<![a-zA-Z0-9_-])\$([a-zA-Z][a-zA-Z0-9_-]*)/g, "var(--$1)");

    css = css.replace(/\bfluido\(([^;{}]+)\)/g, (_, raw) => {
      const [minVal = "1rem", maxVal = "2rem"] = splitTopLevelArgs(raw);
      return `clamp(${minVal}, 2.5vw + 0.5rem, ${maxVal})`;
    });

    css = css.replace(/\boscuro\(([^;{}]+)\)/g, (_, raw) => {
      const [color = "#000", pct = "20%"] = splitTopLevelArgs(raw);
      return `color-mix(in srgb, ${color}, #000 ${pct})`;
    });

    css = css.replace(/\bclaro\(([^;{}]+)\)/g, (_, raw) => {
      const [color = "#fff", pct = "20%"] = splitTopLevelArgs(raw);
      return `color-mix(in srgb, ${color}, #fff ${pct})`;
    });

    css = css.replace(/\balfa\(([^;{}]+)\)/g, (_, raw) => {
      const [color = "#000", pct = "50%"] = splitTopLevelArgs(raw);
      return `color-mix(in srgb, ${color} ${pct}, transparent)`;
    });

    css = css.replace(/\bmezcla\(([^;{}]+)\)/g, (_, raw) => {
      const [c1 = "#ff6b00", c2 = "#111", pct = "50%"] = splitTopLevelArgs(raw);
      return `color-mix(in srgb, ${c1} ${pct}, ${c2})`;
    });

    css = css.replace(/\brem\(([^;{}()]+)\)/g, (_, rawPx) => {
      const num = parseFloat(rawPx);
      if (Number.isNaN(num)) return "NaN";
      return `${+(num / 16).toFixed(4)}rem`;
    });

    css = css.replace(/\btam\s*:\s*([^;{}]+);/g, (_, expr) => {
      const parts = expr.trim().split(/\s+/);
      if (parts.length < 2) return `width: ${expr.trim()};`;
      const [w, ...rest] = parts;
      return `width: ${w}; height: ${rest.join(" ")};`;
    });

    css = css.replace(/\bpos\s*:\s*([^;{}]+);/g, (_, expr) => {
      const parts = expr.trim().split(/\s+/);
      if (parts.length < 4) return `inset: ${expr.trim()};`;
      const [t, r, b, ...lRest] = parts;
      return `top: ${t}; right: ${r}; bottom: ${b}; left: ${lRest.join(" ")};`;
    });

    return css;
  }

  function processAnimations(css) {
    const animPattern = new RegExp(
      `@animar\\((${Array.from(VALID_ANIMS).join("|")})(?:\\s*,\\s*([^;{}()]+))?\\)\\s*;`,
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

    return `${keyframes}\n${updated}`;
  }

  function flattenBlock(selector, body) {
    const trimmedSelector = selector.trim();

    if (/^@(keyframes|font-face|page)/i.test(trimmedSelector)) {
      return `${trimmedSelector} {\n${body.trim()}\n}\n`;
    }

    if (/^@(media|supports|layer|container)/i.test(trimmedSelector)) {
      return `${trimmedSelector} {\n${flattenNesting(body).trim()}\n}\n`;
    }

    let ownDecls = "";
    let nestedOutput = "";
    let i = 0;

    while (i < body.length) {
      const openIdx = body.indexOf("{", i);
      if (openIdx === -1) {
        ownDecls += body.slice(i);
        break;
      }

      const rawHeader = body.slice(i, openIdx);
      const lastSemi = rawHeader.lastIndexOf(";");
      if (lastSemi !== -1) {
        ownDecls += rawHeader.slice(0, lastSemi + 1);
      }
      const childSelector = (lastSemi !== -1 ? rawHeader.slice(lastSemi + 1) : rawHeader).trim();
      const closeIdx = findMatchingBrace(body, openIdx);

      if (closeIdx === -1) {
        ownDecls += body.slice(i);
        break;
      }

      const childBody = body.slice(openIdx + 1, closeIdx);
      const fullChildSelector = childSelector.includes("&")
        ? childSelector.replace(/&/g, trimmedSelector)
        : `${trimmedSelector} ${childSelector}`;

      nestedOutput += flattenBlock(fullChildSelector, childBody);
      i = closeIdx + 1;
    }

    let out = "";
    const cleanDecls = ownDecls.trim();
    if (cleanDecls) {
      out += `${trimmedSelector} {\n  ${cleanDecls}\n}\n`;
    }
    out += nestedOutput;
    return out;
  }

  function flattenNesting(css) {
    let out = "";
    let i = 0;

    while (i < css.length) {
      const openIdx = css.indexOf("{", i);
      if (openIdx === -1) {
        out += css.slice(i);
        break;
      }

      const header = css.slice(i, openIdx).trim();
      const closeIdx = findMatchingBrace(css, openIdx);
      if (closeIdx === -1) {
        out += css.slice(i);
        break;
      }

      const body = css.slice(openIdx + 1, closeIdx);
      out += flattenBlock(header, body);
      i = closeIdx + 1;
    }

    return out;
  }

  function minify(css) {
    if (typeof css !== "string") return "";
    return css
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\s+/g, " ")
      .replace(/\s*([{}:;,>+~])\s*/g, "$1")
      .replace(/;}/g, "}")
      .trim();
  }

  /**
   * Valida código OlgaCSS sin inyectarlo en el DOM.
   */
  function validate(source) {
    const diagnostics = [];
    if (typeof source !== "string" || !source.trim()) {
      return { valid: true, diagnostics };
    }
    const { cleaned } = parseStrictDirective(source);
    let css = lexNormalize(cleaned, diagnostics);
    css = processMixins(css, diagnostics);
    css = expandMacros(css, diagnostics);
    css = expandFunctions(css);
    css = processAnimations(css);
    css = flattenNesting(css);
    validateSyntax(css, diagnostics);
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
      let css = lexNormalize(cleaned, diagnostics);
      css = processMixins(css, diagnostics);
      css = expandMacros(css, diagnostics);
      css = expandFunctions(css);
      css = processAnimations(css);
      css = flattenNesting(css);

      if (strict) {
        validateSyntax(css, diagnostics);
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
      style.setAttribute("data-engine", "OlgaCSS-v3.1");
      document.head.appendChild(style);
    }
    if (style.textContent !== css) {
      style.textContent = css;
    }
    return css;
  }

  function registerMacro(name, handler) {
    if (typeof name === "string" && typeof handler === "function") {
      const cleanName = name.replace(/^@/, "").toLowerCase();
      customMacros.set(cleanName, handler);
      KNOWN_AT_RULES.add(cleanName);
    }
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

  async function scanDocument(options = {}) {
    if (typeof document === "undefined") return;

    document.querySelectorAll("[ocss]").forEach((el) => {
      const rawAttr = el.getAttribute("ocss") || "";
      if (processedInlineElements) {
        const prev = processedInlineElements.get(el);
        if (prev && prev.raw === rawAttr) return;
        if (prev && prev.cls) el.classList.remove(prev.cls);
      }

      const cls = `ocss-el-${++inlineCounter}`;
      el.classList.add(cls);
      mount(`.${cls} {\n  ${rawAttr}\n}`, `style-${cls}`, options);
      if (processedInlineElements) {
        processedInlineElements.set(el, { raw: rawAttr, cls });
      }
    });

    document.querySelectorAll('style[type="text/ocss"], style[data-ocss]').forEach((block, idx) => {
      const id = block.id ? `${block.id}-compiled` : `ocss-block-${idx}`;
      mount(block.textContent, id, options);
    });

    const links = document.querySelectorAll('link[type="text/ocss"], link[href$=".ocss"]');
    for (let idx = 0; idx < links.length; idx++) {
      const href = links[idx].getAttribute("href");
      if (!href) continue;
      try {
        let raw = loadedExternalCache.get(href);
        if (!raw) {
          const res = await fetch(href);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          raw = await res.text();
          loadedExternalCache.set(href, raw);
        }
        mount(raw, `ocss-file-${idx}`, options);
      } catch (err) {
        nativeConsole.error(`[OlgaCSS] No se pudo cargar "${href}":`, err.message);
      }
    }
  }

  function watch(debounceMs = 60, options = {}) {
    if (typeof document === "undefined" || typeof MutationObserver === "undefined") {
      return null;
    }

    let timer = null;
    const scheduleScan = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        scanDocument(options);
      }, debounceMs);
    };

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        const targetEl = m.target && m.target.nodeType === 1 ? m.target : m.target && m.target.parentElement;
        if (targetEl && targetEl.matches && targetEl.matches('style[data-engine^="OlgaCSS"]')) {
          continue;
        }
        if (m.type === "attributes" && m.attributeName === "ocss") {
          scheduleScan();
          break;
        }
        if (m.type === "childList" && m.addedNodes.length > 0) {
          scheduleScan();
          break;
        }
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["ocss"],
    });

    return observer;
  }

  const OlgaCSS = {
    version: "3.1.0",
    extension: ".ocss",
    mimeType: "text/ocss",
    TOKEN_MAP,
    compile,
    validate,
    minify,
    mount,
    registerMacro,
    setVar,
    getVar,
    setTheme,
    scanDocument,
    watch,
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
