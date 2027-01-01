#!/usr/bin/env node
/* Genera css/themes/lite-mode.css a partir del CSS actual. Volver a correr si cambian los estilos con vidrio. */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, ".."), OUT = "css/themes/lite-mode.css";
const files = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/css-order.json"), "utf8")).filter((f) => f !== OUT);

function parse(css) { // -> [{sel, body, kids}]
  const out = []; let i = 0, start = 0;
  while (i < css.length) {
    if (css[i] === ";") start = i + 1;
    if (css[i] === "{") {
      let d = 1, j = i + 1;
      while (j < css.length && d) { if (css[j] === "{") d++; else if (css[j] === "}") d--; j++; }
      const sel = css.slice(start, i).trim(), body = css.slice(i + 1, j - 1);
      out.push(/^@(media|supports)/.test(sel) ? { sel, kids: parse(body) } : { sel, body });
      i = start = j; continue;
    }
    i++;
  }
  return out;
}
const split = (s) => { const r = []; let d = 0, c = ""; for (const ch of s) { if (ch === "(") d++; if (ch === ")") d--; if (ch === "," && !d) { r.push(c.trim()); c = ""; } else c += ch; } r.push(c.trim()); return r.filter(Boolean); };
const trees = files.map((f) => parse(fs.readFileSync(path.join(ROOT, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")));

const glass = new Set();
(function find(ns) { for (const n of ns) { if (n.kids) find(n.kids); else if (/backdrop-filter\s*:(?!\s*none)/.test(n.body) && n.sel[0] !== "@") split(n.sel).forEach((s) => glass.add(s)); } })(trees.flat());

// Sube la opacidad solo de superficies (alfa .25-.9); los brillos muy tenues se quedan igual.
const solid = (v) => v.replace(/(rgba?\([^()]*?[,/]\s*)(0?\.\d+|\d+%)(\s*\))/g, (m, a, x, z) => {
  const n = x.endsWith("%") ? parseFloat(x) / 100 : parseFloat(x);
  return n >= 0.25 && n < 0.9 ? a + "0.96" + z : m;
});
const scope = (s) => /^html(?![\w-])/.test(s) ? "html.fx-lite" + s.slice(4) : s.startsWith(":root") ? ":root.fx-lite" + s.slice(5) : s.startsWith("[data-theme") ? "html.fx-lite" + s : "html.fx-lite " + s;

function emit(ns) {
  let css = "";
  for (const n of ns) {
    if (n.kids) { const inner = emit(n.kids); if (inner) css += n.sel + "{\n" + inner + "}\n"; continue; }
    if (n.sel[0] === "@") continue;
    const decls = n.body.split(";").map((d) => d.trim()).filter(Boolean);
    const sels = split(n.sel), hit = sels.filter((s) => glass.has(s));
    const vars = decls.filter((d) => /^--[\w-]*(glass|surface|panel)[\w-]*\s*:/.test(d) && solid(d) !== d).map(solid);
    if (vars.length) css += sels.map(scope).join(",") + "{" + vars.join(";") + "}\n";
    const bg = decls.filter((d) => /^background(-color|-image)?\s*:/.test(d) && solid(d) !== d).map(solid);
    if (hit.length && bg.length) css += hit.map(scope).join(",") + "{" + bg.join(";") + "}\n";
  }
  return css;
}
const base = `/* Generado por scripts/gen-lite-css.js: no editar a mano. */
html.fx-lite *, html.fx-lite *::before, html.fx-lite *::after { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
html.fx-lite *:not([class*="spin"]):not([class*="load"]):not([class*="typing"]),
html.fx-lite *::before, html.fx-lite *::after { animation-iteration-count: 1 !important; }
`;
const body = trees.map(emit).join("");
fs.writeFileSync(path.join(ROOT, OUT), base + body);
console.log("OK lite-mode.css: " + glass.size + " selectores de vidrio, " + (body.match(/fx-lite/g) || []).length + " ajustes de fondo");
