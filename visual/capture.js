#!/usr/bin/env node
"use strict";
/* Capturas de las pantallas principales en celular y escritorio, en claro y oscuro (Playwright + Chromium).
   Uso (desde visual/):  npm install && npx playwright install chromium && node capture.js
   - Sirve la carpeta raiz del proyecto con un servidor local y abre la app con un alumno de prueba (seed.js).
   - Guarda PNG en visual/out/ y un resumen en visual/out/report.md.
   - FALLA (codigo 1) si alguna pantalla tiene scroll horizontal, o si no se pudo capturar alguna pantalla.
   - Los errores de JavaScript de la pagina solo se anotan en el reporte (Firebase puede quejarse sin sesion real). */
const fs = require("fs");
const path = require("path");
const http = require("http");
const { chromium } = require("playwright");
const seed = require("./seed");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(__dirname, "out");
const SCREENS = ["inicio", "niveles", "habilidades", "testingti", "progreso", "bingo", "gramatica"];
const VIEWPORTS = { mobile: { width: 390, height: 844 }, desktop: { width: 1280, height: 800 } };
const THEMES = ["light", "dark"];
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png",
  ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json" };

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split("?")[0]);
      if (p === "/") p = "/index.html";
      const file = path.join(ROOT, p);
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end("not found"); }
      res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
      fs.createReadStream(file).pipe(res);
    }).listen(0, "127.0.0.1", () => resolve(srv));
  });
}

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve();
  const base = "http://127.0.0.1:" + srv.address().port + "/";
  const browser = await chromium.launch();
  const rows = [], problems = [], warnings = [];

  for (const [vpName, viewport] of Object.entries(VIEWPORTS)) {
    for (const theme of THEMES) {
      const ctx = await browser.newContext({ viewport, serviceWorkers: "block", reducedMotion: "reduce", locale: "en-US" });
      const page = await ctx.newPage();
      const errs = [];
      page.on("pageerror", (e) => errs.push(String(e.message || e)));
      try {
        await page.goto(base, { waitUntil: "domcontentloaded" });
        await page.waitForFunction(() => typeof goto === "function" && typeof state !== "undefined" && document.getElementById("view-testingti"), null, { timeout: 45000 });
        await page.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important}" });
        await page.evaluate(seed, theme);
      } catch (e) {
        problems.push(`[${vpName}/${theme}] la app no arranco: ${e.message}`);
        await ctx.close();
        continue;
      }
      for (const screen of SCREENS) {
        const tag = `${screen}-${vpName}-${theme}`;
        try {
          await page.evaluate((s) => { goto(s); window.scrollTo(0, 0); }, screen);
          await page.waitForTimeout(350);
          const visible = await page.evaluate((s) => { const v = document.getElementById("view-" + s); return !!v && !v.hidden; }, screen);
          const overflow = await page.evaluate(() => {
            const w = window.innerWidth, doc = document.documentElement;
            if (doc.scrollWidth <= w + 1) return [];
            return [...document.querySelectorAll("body *")].filter((el) => {
              const r = el.getBoundingClientRect();
              return r.width > 0 && r.right > w + 1 && getComputedStyle(el).position !== "fixed";
            }).slice(0, 5).map((el) => el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/)[0] : ""));
          });
          await page.screenshot({ path: path.join(OUT, tag + ".png"), fullPage: true });
          if (!visible) problems.push(`[${tag}] la pantalla no se mostro (view-${screen} sigue oculta)`);
          if (overflow.length) problems.push(`[${tag}] scroll horizontal; elementos que se salen: ${overflow.join(", ")}`);
          rows.push(`| ${screen} | ${vpName} | ${theme} | ${visible ? "ok" : "OCULTA"} | ${overflow.length ? "SCROLL-X" : "ok"} |`);
        } catch (e) {
          problems.push(`[${tag}] no se pudo capturar: ${e.message}`);
        }
      }
      if (errs.length) warnings.push(`[${vpName}/${theme}] ${errs.length} error(es) de JS: ${[...new Set(errs)].slice(0, 3).join(" | ")}`);
      await ctx.close();
    }
  }
  await browser.close(); srv.close();

  const md = ["# Capturas visuales", "", "| Pantalla | Dispositivo | Tema | Visible | Ancho |", "|---|---|---|---|---|", ...rows, "",
    problems.length ? "## Problemas (fallan el chequeo)\n" + problems.map((p) => "- " + p).join("\n") : "Sin problemas de layout.",
    warnings.length ? "\n## Avisos (no fallan)\n" + warnings.map((p) => "- " + p).join("\n") : ""].join("\n");
  fs.writeFileSync(path.join(OUT, "report.md"), md + "\n");
  console.log(md);
  process.exit(problems.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
