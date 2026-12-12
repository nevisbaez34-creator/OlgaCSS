/**
 * OlgaCSS Engine v3.0.0 — Strict & Production Hardened
 * Motor CSS nativo sin dependencias con sintaxis US / LATAM / ES,
 * modo estricto estilo Python con reporte de línea y sugerencias.
 */
(function (global) {
  "use strict";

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
  };

  const VALID_ANIMS = new Set(Object.keys(BUILTIN_KEYFRAMES));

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

  function createDiagnostic(code, message, hint, line = 1) {
    return {
      code,
      line,
      message,
      hint,
      formatted: `[OlgaStrict • Línea ${line}] (${code}) ${message}${hint ? ` -> Sugerencia: ${hint}` : ""}`,
    };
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

      if (ch === "(") {
        depth++;
        current += ch;
      } else if (ch === ")") {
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
              startLine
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
          if (c === "\n" && !closed) {
            // Permitir salto de línea dentro de string pero avisar si llega al fin sin cerrar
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
              startLine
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
   * Valida llaves balanceadas y declaraciones sospechosas en modo estricto.
   */
  function validateSyntax(css, diagnostics) {
    let depth = 0;
    let quote = null;
    let line = 1;
    let lastOpenBraceLine = 1;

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
        if (depth === 0) lastOpenBraceLine = line;
        depth++;
      } else if (ch === "}") {
        if (depth === 0) {
          diagnostics.push(
            createDiagnostic(
              "UNMATCHED_CLOSING_BRACE",
              "Llave o delimitador de cierre '}' sobrante sin bloque abierto.",
              "Elimina el '}' o '!' extra o revisa si cerraste un bloque antes de tiempo.",
              line
            )
          );
        } else {
          depth--;
        }
      }
    }

    if (depth > 0) {
      diagnostics.push(
        createDiagnostic(
          "UNCLOSED_BLOCK",
          `Quedaron ${depth} bloque(s) sin cerrar ('{' o '¡' sin su cierre '}' o '!').`,
          "Cierra cada bloque con '}' o '!'.",
          lastOpenBraceLine
        )
      );
    }

    // Detectar propiedades vacías tipo "color: ;" o "color:;"
    const lines = css.split("\n");
    lines.forEach((lineText, idx) => {
      const lineNum = idx + 1;
      const trimmed = lineText.trim();
      if (!trimmed || trimmed.startsWith("/*") || trimmed.startsWith("@")) return;

      if (/^[a-zA-Z-]+\s*:\s*;\s*$/.test(trimmed)) {
        diagnostics.push(
          createDiagnostic(
            "EMPTY_DECLARATION",
            `Declaración vacía en "${trimmed}".`,
            "Agrega un valor después de ':' (por ejemplo, 12px, #fff o auto).",
            lineNum
          )
        );
      }

      // Detectar argumentos vacíos en macros
      const badMacro = trimmed.match(/^@(cuadricula|fila|columna|animar|cristal|suave)\(\s*\)\s*;?$/);
      if (badMacro) {
        diagnostics.push(
          createDiagnostic(
            "EMPTY_MACRO_ARGS",
            `La macro "@${badMacro[1]}()" requiere argumentos.`,
            "Revisa la documentación de la macro y pasa valores válidos.",
            lineNum
          )
        );
      }
    });
  }

  function processMixins(css, diagnostics) {
    const mixins = new Map();
    let result = "";
    let i = 0;

    while (i < css.length) {
      const mixinMatch = css.slice(i).match(/^@mixin\s+([a-zA-Z0-9_-]+)\s*\{/);
      if (mixinMatch) {
        const name = mixinMatch[1];
        const braceStart = i + mixinMatch[0].length - 1;
        const braceEnd = findMatchingBrace(css, braceStart);
        if (braceEnd !== -1) {
          mixins.set(name, css.slice(braceStart + 1, braceEnd).trim());
          i = braceEnd + 1;
          continue;
        }
      }
      result += css[i++];
    }

    function resolveUsar(text, seen = new Set()) {
      return text.replace(/@usar\s+([a-zA-Z0-9_-]+)\s*;/g, (match, name, offset) => {
        const lineNum = countLinesBefore(css, offset);
        if (seen.has(name)) {
          diagnostics.push(
            createDiagnostic(
              "CIRCULAR_MIXIN",
              `Recursión circular detectada en el mixin "${name}".`,
              "Evita que un mixin se llame a sí mismo directa o indirectamente.",
              lineNum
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
              lineNum
            )
          );
          return `/* Error: mixin "${name}" no definido */`;
        }
        const nextSeen = new Set(seen);
        nextSeen.add(name);
        return resolveUsar(mixins.get(name), nextSeen);
      });
    }

    return resolveUsar(result);
  }

  function expandMacros(css, diagnostics) {
    // Validar @animar con nombre desconocido
    css.replace(/@animar\(([^;{}()]+)\)\s*;/g, (match, rawArgs, offset) => {
      const [animName] = splitTopLevelArgs(rawArgs);
      if (!VALID_ANIMS.has(animName)) {
        diagnostics.push(
          createDiagnostic(
            "UNKNOWN_ANIMATION",
            `Animación desconocida "${animName}" en @animar().`,
            `Usa una animación válida: ${Array.from(VALID_ANIMS).join(", ")}.`,
            countLinesBefore(css, offset)
          )
        );
      }
      return match;
    });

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
      .replace(/@cristal\(([^;{}]+)\)\s*;/g, (_, blur) => {
        const b = blur.trim();
        return `background: rgba(255, 255, 255, 0.12); backdrop-filter: blur(${b}); -webkit-backdrop-filter: blur(${b}); border: 1px solid rgba(255, 255, 255, 0.2);`;
      })
      .replace(/@cristal\s*;/g, "background: rgba(255, 255, 255, 0.12); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.2);")
      .replace(/@sombra\(suave\)\s*;/g, "box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);")
      .replace(/@sombra\(media\)\s*;/g, "box-shadow: 0 10px 25px rgba(0, 0, 0, 0.25);")
      .replace(/@sombra\(fuerte\)\s*;/g, "box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);")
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
    const used = new Set();
    const updated = css.replace(
      /@animar\((flotar|latido|girar|aparecer)(?:\s*,\s*([^;{}()]+))?\)\s*;/g,
      (_, anim, dur) => {
        used.add(anim);
        const duration = dur ? dur.trim() : "2s";
        const iter = anim === "aparecer" ? "1 forwards" : "infinite";
        return `animation: olga-${anim} ${duration} ease-in-out ${iter};`;
      }
    );

    if (used.size === 0) return updated;

    const keyframes = Array.from(used)
      .map((name) => BUILTIN_KEYFRAMES[name])
      .join("\n");

    return `${keyframes}\n${updated}`;
  }

  function flattenBlock(selector, body) {
    const trimmedSelector = selector.trim();

    if (/^@(media|keyframes|font-face|supports|layer|page)/i.test(trimmedSelector)) {
      return `${trimmedSelector} {\n${body.trim()}\n}\n`;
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
   * Compila OlgaCSS a CSS nativo.
   * Por defecto strict = true (avisa si escribes algo mal).
   */
  function compile(source, options = {}) {
    if (typeof source !== "string" || !source.trim()) return "";

    const strict = options.strict !== undefined ? Boolean(options.strict) : true;
    const throwInStrict = Boolean(options.throwInStrict);
    const onError = typeof options.onError === "function" ? options.onError : null;
    const diagnostics = [];

    try {
      let css = lexNormalize(source, diagnostics);
      css = processMixins(css, diagnostics);
      css = expandMacros(css, diagnostics);
      css = expandFunctions(css);
      css = processAnimations(css);
      css = flattenNesting(css);

      if (strict) {
        validateSyntax(css, diagnostics);
        diagnostics.forEach((d) => {
          console.warn(d.formatted);
          if (onError) onError(d);
        });
        if (throwInStrict && diagnostics.length > 0) {
          throw new Error(diagnostics.map((d) => d.formatted).join("\n"));
        }
      }

      if (options && options.minify) {
        css = minify(css);
      }

      return css.trim();
    } catch (err) {
      if (throwInStrict) throw err;
      console.error("[OlgaCSS] Error de compilación:", err);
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
      style.setAttribute("data-engine", "OlgaCSS-v3.0");
      document.head.appendChild(style);
    }
    if (style.textContent !== css) {
      style.textContent = css;
    }
    return css;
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

  const processedInlineElements = typeof WeakSet !== "undefined" ? new WeakSet() : null;
  const loadedExternalCache = new Map();
  let inlineCounter = 0;

  async function scanDocument() {
    if (typeof document === "undefined") return;

    document.querySelectorAll("[ocss]").forEach((el) => {
      if (processedInlineElements && processedInlineElements.has(el)) return;
      const cls = `ocss-el-${++inlineCounter}`;
      el.classList.add(cls);
      mount(`.${cls} { ${el.getAttribute("ocss")} }`, `style-${cls}`);
      if (processedInlineElements) processedInlineElements.add(el);
    });

    document.querySelectorAll('style[type="text/ocss"]').forEach((block, idx) => {
      const id = block.id ? `${block.id}-compiled` : `ocss-block-${idx}`;
      mount(block.textContent, id);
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
        mount(raw, `ocss-file-${idx}`);
      } catch (err) {
        console.warn(`[OlgaCSS] No se pudo cargar "${href}":`, err.message);
      }
    }
  }

  function watch(debounceMs = 60) {
    if (typeof document === "undefined" || typeof MutationObserver === "undefined") {
      return null;
    }

    let timer = null;
    const scheduleScan = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        scanDocument();
      }, debounceMs);
    };

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        const targetEl = m.target && m.target.nodeType === 1 ? m.target : m.target && m.target.parentElement;
        if (targetEl && targetEl.matches && targetEl.matches('style[data-engine^="OlgaCSS"]')) {
          continue;
        }
        if (m.type === "attributes" && m.attributeName === "ocss") {
          if (processedInlineElements && m.target) {
            processedInlineElements.delete(m.target);
          }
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
    version: "3.0.0",
    extension: ".ocss",
    mimeType: "text/ocss",
    TOKEN_MAP,
    compile,
    minify,
    mount,
    setVar,
    getVar,
    setTheme,
    scanDocument,
    watch,
  };

  global.OlgaCSS = OlgaCSS;

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", scanDocument);
    } else {
      scanDocument();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
