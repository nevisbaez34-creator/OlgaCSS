/**
 * OlgaCSS Engine v2.1.0 — Production Ready
 * Motor CSS nativo sin dependencias con soporte US / LATAM / ES,
 * lexer seguro, macros, mixins, anidamiento estable, caché y observador DOM.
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

  function normalizeQuote(ch) {
    return ch === "‘" || ch === "’" || ch === "'" ? "'" : '"';
  }

  /**
   * Divide argumentos por coma respetando paréntesis anidados y comillas.
   */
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

  /**
   * Encuentra el índice de la llave de cierre '}' correspondiente a openBraceIndex.
   */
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
   * Lexer principal: normaliza signos US/LATAM/ES sin alterar strings ni comentarios.
   */
  function lexNormalize(source) {
    let out = "";
    let i = 0;
    const len = source.length;

    while (i < len) {
      const ch = source[i];
      const next = source[i + 1];

      // Comentario de bloque /* ... */
      if (ch === "/" && next === "*") {
        out += "/*";
        i += 2;
        while (i < len && !(source[i] === "*" && source[i + 1] === "/")) {
          out += source[i++];
        }
        if (i < len) {
          out += "*/";
          i += 2;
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
        continue;
      }

      // Cadenas de texto
      if (QUOTE_CHARS.has(ch)) {
        const qType = normalizeQuote(ch);
        out += qType;
        i++;
        while (i < len) {
          const c = source[i];
          if (c === "\\") {
            out += c + (source[i + 1] ?? "");
            i += 2;
            continue;
          }
          if (QUOTE_CHARS.has(c) && normalizeQuote(c) === qType) {
            out += qType;
            i++;
            break;
          }
          out += c;
          i++;
        }
        continue;
      }

      // Preservar !important
      if (ch === "!" && /^important\b/i.test(source.slice(i + 1).trimStart())) {
        out += "!";
        i++;
        continue;
      }

      out += TOKEN_MAP.get(ch) ?? ch;
      i++;
    }

    return out;
  }

  /**
   * Procesa @mixin nombre { ... } y @usar nombre; de forma segura (sin recursión infinita).
   */
  function processMixins(css) {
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
      return text.replace(/@usar\s+([a-zA-Z0-9_-]+)\s*;/g, (_, name) => {
        if (seen.has(name)) {
          return `/* Ciclo detectado en mixin "${name}" */`;
        }
        if (!mixins.has(name)) {
          return `/* Mixin "${name}" no definido */`;
        }
        const nextSeen = new Set(seen);
        nextSeen.add(name);
        return resolveUsar(mixins.get(name), nextSeen);
      });
    }

    return resolveUsar(result);
  }

  /**
   * Expande macros @comando; de layout y utilidades.
   */
  function expandMacros(css) {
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

  /**
   * Expande funciones de valor ($var, fluido, oscuro, claro, alfa, tam, pos).
   */
  function expandFunctions(css) {
    // $variable -> var(--variable) (evita capturar propiedades/funciones ya válidas)
    css = css.replace(/(?<![a-zA-Z0-9_-])\$([a-zA-Z][a-zA-Z0-9_-]*)/g, "var(--$1)");

    // fluido(min, max)
    css = css.replace(/\bfluido\(([^;{}]+)\)/g, (_, raw) => {
      const [minVal = "1rem", maxVal = "2rem"] = splitTopLevelArgs(raw);
      return `clamp(${minVal}, 2.5vw + 0.5rem, ${maxVal})`;
    });

    // oscuro(color, %)
    css = css.replace(/\boscuro\(([^;{}]+)\)/g, (_, raw) => {
      const [color = "#000", pct = "20%"] = splitTopLevelArgs(raw);
      return `color-mix(in srgb, ${color}, #000 ${pct})`;
    });

    // claro(color, %)
    css = css.replace(/\bclaro\(([^;{}]+)\)/g, (_, raw) => {
      const [color = "#fff", pct = "20%"] = splitTopLevelArgs(raw);
      return `color-mix(in srgb, ${color}, #fff ${pct})`;
    });

    // alfa(color, %)
    css = css.replace(/\balfa\(([^;{}]+)\)/g, (_, raw) => {
      const [color = "#000", pct = "50%"] = splitTopLevelArgs(raw);
      return `color-mix(in srgb, ${color} ${pct}, transparent)`;
    });

    // tam: ancho alto;
    css = css.replace(/\btam\s*:\s*([^;{}]+);/g, (_, expr) => {
      const parts = expr.trim().split(/\s+/);
      if (parts.length < 2) return `width: ${expr.trim()};`;
      const [w, ...rest] = parts;
      return `width: ${w}; height: ${rest.join(" ")};`;
    });

    // pos: top right bottom left;
    css = css.replace(/\bpos\s*:\s*([^;{}]+);/g, (_, expr) => {
      const parts = expr.trim().split(/\s+/);
      if (parts.length < 4) return `inset: ${expr.trim()};`;
      const [t, r, b, ...lRest] = parts;
      return `top: ${t}; right: ${r}; bottom: ${b}; left: ${lRest.join(" ")};`;
    });

    return css;
  }

  /**
   * Inyecta @keyframes usados por @animar(...).
   */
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

  /**
   * Aplana selectores anidados con seguridad sin alterar @media ni @keyframes.
   */
  function flattenBlock(selector, body) {
    const trimmedSelector = selector.trim();

    // No aplanar reglas at-rule de contenedor/animación/fuente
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
      // Separar declaraciones previas del selector hijo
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

  function compile(source, options = {}) {
    if (typeof source !== "string" || !source.trim()) return "";
    try {
      let css = lexNormalize(source);
      css = processMixins(css);
      css = expandMacros(css);
      css = expandFunctions(css);
      css = processAnimations(css);
      css = flattenNesting(css);
      if (options && options.minify) {
        css = minify(css);
      }
      return css.trim();
    } catch (err) {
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
      style.setAttribute("data-engine", "OlgaCSS-v2.1");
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

    // 1. Atributos inline [ocss] sin duplicar clases
    document.querySelectorAll("[ocss]").forEach((el) => {
      if (processedInlineElements && processedInlineElements.has(el)) return;
      const cls = `ocss-el-${++inlineCounter}`;
      el.classList.add(cls);
      mount(`.${cls} { ${el.getAttribute("ocss")} }`, `style-${cls}`);
      if (processedInlineElements) processedInlineElements.add(el);
    });

    // 2. Bloques <style type="text/ocss">
    document.querySelectorAll('style[type="text/ocss"]').forEach((block, idx) => {
      const id = block.id ? `${block.id}-compiled` : `ocss-block-${idx}`;
      mount(block.textContent, id);
    });

    // 3. Hojas externas .ocss con caché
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
    version: "2.1.0",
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
