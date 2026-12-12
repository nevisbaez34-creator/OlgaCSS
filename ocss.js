/**
 * OlgaCSS Engine v2.0 — Ultra-Lightweight Native CSS Engine
 * 55 Funciones y características: Lexer seguro, teclados US/LATAM/ES, Mixins,
 * Nesting, Variables dinámicas, Atajos de diseño, Animaciones y API DOM.
 */
(function (global) {
  "use strict";

  // =========================================================================
  // 1-20: MAPEO UNIVERSAL DE TECLADOS (US, LATAM, ES Y TIPOGRÁFICOS)
  // =========================================================================
  const TOKEN_MAP = new Map([
    // 1-4: Paréntesis y agrupadores
    ["（", "("], ["）", ")"], ["〔", "("], ["〕", ")"], ["⦅", "("], ["⦆", ")"],
    // 5-8: Corchetes y bloques
    ["【", "["], ["】", "]"], ["［", "["], ["］", "]"], ["｛", "{"], ["｝", "}"],
    // 9-12: Signos invertidos ES/LATAM como bloques y funciones
    ["¿", "("], ["?", ")"], ["¡", "{"], ["!", "}"],
    // 13-16: Puntuación de declaración y separación
    ["：", ":"], ["；", ";"], ["，", ","], ["．", "."], ["·", "."],
    // 17-20: Operadores matemáticos y selectores
    ["＋", "+"], ["－", "-"], ["—", "-"], ["–", "-"], ["＊", "*"], ["×", "*"],
    ["／", "/"], ["÷", "/"], ["＝", "="], ["＞", ">"], ["＜", "<"], ["～", "~"],
    ["＃", "#"], ["＠", "@"], ["％", "%"], ["＆", "&"], ["｜", "|"], ["＼", "\\"],
  ]);

  const QUOTE_CHARS = new Set(['"', "'", "“", "”", "‘", "’", "«", "»"]);

  // =========================================================================
  // 21-35: MACROS Y ATAJOS DE PROPIEDADES / LAYOUT
  // =========================================================================
  const MACRO_EXPANSIONS = [
    // 21: @centrar -> Flexbox centrado perfecto
    [/@centrar\s*;/g, "display: flex; justify-content: center; align-items: center;"],
    // 22: @centrar-col -> Flexbox columna centrada
    [/@centrar-col\s*;/g, "display: flex; flex-direction: column; justify-content: center; align-items: center;"],
    // 23: @fila -> Flexbox fila con separación opcional
    [/@fila\(([^)]+)\)\s*;/g, "display: flex; flex-direction: row; gap: $1;"],
    [/@fila\s*;/g, "display: flex; flex-direction: row;"],
    // 24: @columna -> Flexbox columna con gap
    [/@columna\(([^)]+)\)\s*;/g, "display: flex; flex-direction: column; gap: $1;"],
    [/@columna\s*;/g, "display: flex; flex-direction: column;"],
    // 25: @cuadricula(cols, gap) -> CSS Grid rápido
    [/@cuadricula\(([^,]+),\s*([^)]+)\)\s*;/g, "display: grid; grid-template-columns: repeat($1, 1fr); gap: $2;"],
    // 26: @pantalla -> 100vw x 100vh
    [/@pantalla\s*;/g, "width: 100vw; height: 100vh;"],
    // 27: @llenar -> 100% ancho y alto
    [/@llenar\s*;/g, "width: 100%; height: 100%;"],
    // 28: @fijo-arriba -> Header sticky/fixed superior
    [/@fijo-arriba\s*;/g, "position: fixed; top: 0; left: 0; width: 100%; z-index: 1000;"],
    // 29: @cristal(blur) -> Glassmorphism instantáneo
    [/@cristal\(([^)]+)\)\s*;/g, "background: rgba(255, 255, 255, 0.12); backdrop-filter: blur($1); -webkit-backdrop-filter: blur($1); border: 1px solid rgba(255, 255, 255, 0.2);"],
    [/@cristal\s*;/g, "background: rgba(255, 255, 255, 0.12); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.2);"],
    // 30: @sombra(nivel) -> Sombras predefinidas (suave, media, fuerte)
    [/@sombra\(suave\)\s*;/g, "box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);"],
    [/@sombra\(media\)\s*;/g, "box-shadow: 0 10px 25px rgba(0, 0, 0, 0.25);"],
    [/@sombra\(fuerte\)\s*;/g, "box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);"],
    // 31: @truncar -> Texto en una línea con puntos suspensivos
    [/@truncar\s*;/g, "overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"],
    // 32: @ocultar -> Ocultar elemento
    [/@ocultar\s*;/g, "display: none !important;"],
    // 33: @suave(tiempo) -> Transición global suave
    [/@suave\(([^)]+)\)\s*;/g, "transition: all $1 cubic-bezier(0.4, 0, 0.2, 1);"],
    [/@suave\s*;/g, "transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);"],
    // 34: @redondo -> Círculo perfecto
    [/@redondo\s*;/g, "border-radius: 9999px;"],
    // 35: @reset -> Reset rápido de márgenes
    [/@reset\s*;/g, "margin: 0; padding: 0; box-sizing: border-box;"],
  ];

  // =========================================================================
  // 36-42: FUNCIONES DE VALOR Y UNIDADES INTELIGENTES
  // =========================================================================
  function expandFunctions(css) {
    // 36: $variable -> var(--variable)
    css = css.replace(/\$([a-zA-Z0-9_-]+)/g, "var(--$1)");
    // 37: fluido(min, max) -> clamp() responsivo
    css = css.replace(/fluido\(([^,]+),\s*([^)]+)\)/g, "clamp($1, 2.5vw + 0.5rem, $2)");
    // 38: oscuro(color, %) -> color-mix con negro
    css = css.replace(/oscuro\(([^,]+),\s*([^)]+)\)/g, "color-mix(in srgb, $1, #000 $2)");
    // 39: claro(color, %) -> color-mix con blanco
    css = css.replace(/claro\(([^,]+),\s*([^)]+)\)/g, "color-mix(in srgb, $1, #fff $2)");
    // 40: alfa(color, opacidad%) -> color-mix transparente
    css = css.replace(/alfa\(([^,]+),\s*([^)]+)\)/g, "color-mix(in srgb, $1 $2, transparent)");
    // 41: tam(w, h) -> width y height en una sola línea
    css = css.replace(/tam\s*:\s*([^\s;]+)\s+([^\s;]+)\s*;/g, "width: $1; height: $2;");
    // 42: pos(top, right, bottom, left) -> posicionamiento rápido
    css = css.replace(/pos\s*:\s*([^\s;]+)\s+([^\s;]+)\s+([^\s;]+)\s+([^\s;]+)\s*;/g, "top: $1; right: $2; bottom: $3; left: $4;");
    return css;
  }

  // =========================================================================
  // 43-46: SISTEMA DE MIXINS (@mixin nombre { ... } y @usar nombre;)
  // =========================================================================
  function processMixins(css) {
    const mixins = new Map();
    css = css.replace(/@mixin\s+([a-zA-Z0-9_-]+)\s*\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g, (_, name, body) => {
      mixins.set(name, body.trim());
      return "";
    });
    css = css.replace(/@usar\s+([a-zA-Z0-9_-]+)\s*;/g, (_, name) => {
      return mixins.get(name) || `/* Mixin "${name}" no encontrado */`;
    });
    return css;
  }

  // =========================================================================
  // 47: ANIMACIONES PREDEFINIDAS (@animacion flotar / latido / girar / aparecer)
  // =========================================================================
  const BUILTIN_KEYFRAMES = {
    flotar: `@keyframes olga-flotar { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }`,
    latido: `@keyframes olga-latido { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); } }`,
    girar: `@keyframes olga-girar { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`,
    aparecer: `@keyframes olga-aparecer { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`,
  };

  function processAnimations(css) {
    const used = new Set();
    css = css.replace(/@animar\((flotar|latido|girar|aparecer)(?:,\s*([^)]+))?\)\s*;/g, (_, anim, dur) => {
      used.add(anim);
      const duration = dur ? dur.trim() : "2s";
      const iter = anim === "aparecer" ? "1 forwards" : "infinite";
      return `animation: olga-${anim} ${duration} ease-in-out ${iter};`;
    });
    let kfBlock = "";
    used.forEach((anim) => {
      kfBlock += BUILTIN_KEYFRAMES[anim] + "\n";
    });
    return kfBlock + css;
  }

  // =========================================================================
  // 48: ANIDAMIENTO (NESTING) ESTILO SCSS/NATIVO CON '&'
  // =========================================================================
  function flattenNesting(css) {
    // Soporta bloques anidados de 1 nivel con & o selectores hijos directos
    let changed = true;
    let safety = 0;
    while (changed && safety < 10) {
      changed = false;
      safety++;
      css = css.replace(/([^{};@]+)\{([^{}]*?)([^{};]+)\{([^{}]*)\}([^{}]*)\}/g, (match, parentSel, before, childSel, childBody, after) => {
        changed = true;
        const p = parentSel.trim();
        const c = childSel.trim();
        const resolvedSelector = c.includes("&") ? c.replace(/&/g, p) : `${p} ${c}`;
        const parentBlock = (before.trim() || after.trim()) ? `${p} {\n  ${before.trim()}\n  ${after.trim()}\n}\n` : "";
        const childBlock = `${resolvedSelector} {\n  ${childBody.trim()}\n}\n`;
        return parentBlock + childBlock;
      });
    }
    return css;
  }

  function normalizeQuote(ch) {
    return (ch === "‘" || ch === "’" || ch === "'") ? "'" : '"';
  }

  // =========================================================================
  // 49: COMPILADOR PRINCIPAL (LEXER + TRANSFORMADOR)
  // =========================================================================
  function compile(source, options = {}) {
    if (typeof source !== "string") return "";

    let out = "";
    let i = 0;
    const len = source.length;

    while (i < len) {
      const ch = source[i];
      const next = source[i + 1];

      // Comentarios /* ... */
      if (ch === "/" && next === "*") {
        out += "/*";
        i += 2;
        while (i < len && !(source[i] === "*" && source[i + 1] === "/")) out += source[i++];
        if (i < len) { out += "*/"; i += 2; }
        continue;
      }

      // Comentarios de línea // ...
      if (ch === "/" && next === "/") {
        out += "/*";
        i += 2;
        while (i < len && source[i] !== "\n") out += source[i++];
        out += " */";
        continue;
      }

      // Cadenas protegidas ("...", '...', «...», “...”)
      if (QUOTE_CHARS.has(ch)) {
        const qType = normalizeQuote(ch);
        out += qType;
        i++;
        while (i < len) {
          const c = source[i];
          if (c === "\\") { out += c + (source[i + 1] ?? ""); i += 2; continue; }
          if (QUOTE_CHARS.has(c) && normalizeQuote(c) === qType) { out += qType; i++; break; }
          out += c;
          i++;
        }
        continue;
      }

      // Proteger !important
      if (ch === "!" && /^important\b/i.test(source.slice(i + 1).trimStart())) {
        out += "!";
        i++;
        continue;
      }

      out += TOKEN_MAP.get(ch) ?? ch;
      i++;
    }

    // Pipeline de transformaciones
    out = processMixins(out);
    for (const [regex, replacement] of MACRO_EXPANSIONS) {
      out = out.replace(regex, replacement);
    }
    out = expandFunctions(out);
    out = processAnimations(out);
    out = flattenNesting(out);

    // 50: Minificación opcional
    if (options.minify) {
      out = minify(out);
    }

    return out.trim();
  }

  // =========================================================================
  // 50-55: API DEL MOTOR (MINIFY, MOUNT, VARS, THEME, WATCH, EXPORT)
  // =========================================================================

  // 50: Minificador CSS ultrarrápido
  function minify(css) {
    return css
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\s+/g, " ")
      .replace(/\s*([{}:;,>+~])\s*/g, "$1")
      .replace(/;}/g, "}")
      .trim();
  }

  // 51: Inyección y actualización en el DOM
  function mount(source, id = "olgacss-runtime", options = {}) {
    const css = compile(source, options);
    let style = document.getElementById(id);
    if (!style) {
      style = document.createElement("style");
      style.id = id;
      style.setAttribute("data-engine", "OlgaCSS-v2");
      document.head.appendChild(style);
    }
    style.textContent = css;
    return css;
  }

  // 52: Control dinámico de variables CSS ($var)
  function setVar(name, value, target = document.documentElement) {
    const cleanName = name.startsWith("--") ? name : `--${name.replace(/^\$/, "")}`;
    target.style.setProperty(cleanName, value);
  }

  function getVar(name, target = document.documentElement) {
    const cleanName = name.startsWith("--") ? name : `--${name.replace(/^\$/, "")}`;
    return getComputedStyle(target).getPropertyValue(cleanName).trim();
  }

  // 53: Cambio de tema instantáneo (data-tema)
  function setTheme(themeName) {
    document.documentElement.setAttribute("data-tema", themeName);
  }

  // 54: Escaneo de <style type="text/ocss">, <link href="*.ocss"> y atributos inline ocss="..."
  async function scanDocument() {
    // Atributos inline: <div ocss="background： red； @centrar；">
    document.querySelectorAll("[ocss]").forEach((el, idx) => {
      const cls = `ocss-inline-el-${idx}`;
      el.classList.add(cls);
      mount(`.${cls} { ${el.getAttribute("ocss")} }`, `style-${cls}`);
    });

    // Bloques <style type="text/ocss">
    document.querySelectorAll('style[type="text/ocss"]').forEach((block, idx) => {
      const id = block.id ? `${block.id}-compiled` : `ocss-block-${idx}`;
      mount(block.textContent, id);
    });

    // Archivos externos .ocss
    const links = document.querySelectorAll('link[type="text/ocss"], link[href$=".ocss"]');
    for (let idx = 0; idx < links.length; idx++) {
      const href = links[idx].getAttribute("href");
      if (!href) continue;
      try {
        const res = await fetch(href);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        mount(await res.text(), `ocss-file-${idx}`);
      } catch (err) {
        console.warn(`[OlgaCSS] Error cargando "${href}":`, err.message);
      }
    }
  }

  // 55: Observador en tiempo real de cambios en el DOM
  function watch() {
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "attributes" && m.attributeName === "ocss") {
          scanDocument();
          break;
        }
        if (m.addedNodes.length > 0) {
          scanDocument();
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
    version: "2.0.0",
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
