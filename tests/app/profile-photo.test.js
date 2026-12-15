"use strict";
/* Perfil: solo foto (o iniciales si aun no hay) y sin avatares de animales; enlace de Android solo en celulares Android. */
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const { loadApp } = require("../helpers/load-app");
const ROOT = path.resolve(__dirname, "..", "..");
const PHOTO = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAAAP/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==";

test("iniciales: dos letras del nombre, una sola palabra, vacio y texto raro", () => {
  const a = loadApp({ native: false }), I = a.w.UTNIcons;
  const txt = (h) => (/<text[^>]*>([^<]*)<\/text>/.exec(h) || [])[1];
  assert.strictEqual(txt(I.initials("Erick Maycon")), "EM");
  assert.strictEqual(txt(I.initials("  ana maria lopez ")), "AM");
  assert.strictEqual(txt(I.initials("Luis")), "LU");
  assert.match(I.initials(""), /<svg class="icon/, "sin nombre usa el icono de persona");
  assert.ok(!/<img|<script/.test(I.initials("<img src=x>")), "no inyecta HTML");
  assert.match(I.initials("Ana Paz", "#0C9C61"), /fill="#0C9C61"/);
  a.close();
});

test("perfil: ya no hay avatares de animales; sin foto se ven las iniciales y con foto, la foto", () => {
  const a = loadApp({ native: false }), w = a.w, d = w.document;
  a.loginStudent("u1", "Erick Maycon", "901V");
  w.state.profile.name = "Erick Maycon"; w.updateProfileUI();
  assert.match(d.getElementById("profile-chip-avatar").innerHTML, />EM</, "chip con iniciales");
  assert.match(d.getElementById("bp-avatar").innerHTML, />EM</);
  d.getElementById("profile-open").click();
  assert.strictEqual(d.getElementById("avatar-grid"), null, "sin rejilla de avatares");
  assert.strictEqual(d.querySelectorAll("#profile-modal .avatar-option").length, 0);
  assert.ok(!/avatar/i.test(d.querySelector("#profile-modal").textContent.replace(/profile photo/gi, "")), "el modal ya no habla de avatares");
  assert.match(d.getElementById("photo-preview").innerHTML, />EM</, "vista previa con iniciales");
  const inp = d.getElementById("profile-name-input"); inp.value = "Sofia Lara"; inp.dispatchEvent(new w.Event("input"));
  assert.match(d.getElementById("photo-preview").innerHTML, />SL</, "la vista previa sigue al nombre");
  assert.strictEqual(d.getElementById("photo-remove").textContent, "Remove photo");
  w.state.profile.photo = PHOTO; w.updateProfileUI();
  assert.ok(d.getElementById("profile-chip-avatar").querySelector("img.avatar-photo"));
  assert.ok(!/animal|fox|owl/.test(d.getElementById("profile-chip-avatar").innerHTML));
  d.getElementById("profile-save").click();
  assert.strictEqual(w.state.profile.name, "Sofia Lara");
  assert.deepStrictEqual(a.errors.filter((e) => !/scrollIntoView/.test(e)), []);
  a.close();
});

test("ruta de aprendizaje: la mascota es tu foto o tus iniciales, no un animal", () => {
  const a = loadApp({ native: false }), w = a.w, d = w.document;
  a.loginStudent("u1", "Erick Maycon", "901V");
  w.state.profile.name = "Erick Maycon";
  w.goto("aprender");
  const m = d.querySelector(".path-mascot");
  if (m) { assert.match(m.innerHTML, />EM</); assert.ok(!/<path/.test(m.innerHTML)); }
  a.close();
});

test("bingo: sin selector de iconos; la insignia es la foto o las iniciales sobre el color elegido", () => {
  const a = loadApp({ native: false }), w = a.w, d = w.document;
  assert.strictEqual(d.getElementById("bingo-avatar-emojis"), null, "ya no hay iconos para elegir");
  assert.ok(d.getElementById("bingo-avatar-colors"), "queda el color y el apodo");
  assert.ok(d.getElementById("bingo-avatar-nickname"));
  assert.doesNotMatch(d.getElementById("bingo-avatar-screen").textContent, /Choose an icon|Create your avatar/);
  const sin = w.bingoBadgeHtml({ nombre: "Ana Paz", avatarColor: "#0C9C61", avatarEmoji: "fox" });
  assert.match(sin, />AP</); assert.match(sin, /#0C9C61/); assert.ok(!/<img/.test(sin));
  const con = w.bingoBadgeHtml({ nombre: "Ana Paz", photo: PHOTO });
  assert.match(con, /<img class="avatar-photo"/); assert.match(con, /has-photo/);
  a.close();
});

function boot(ua) {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8").replace(/<script[\s\S]*?<\/script>/g, "");
  const dom = new JSDOM(html, { runScripts: "outside-only", url: "https://myutnenglishclass.vercel.app/" });
  Object.defineProperty(dom.window.navigator, "userAgent", { value: ua, configurable: true });
  dom.window.eval(fs.readFileSync(path.join(ROOT, "js/install-app.js"), "utf8"));
  return dom.window.document;
}
test("enlace 'Descargar app para Android': oculto en PC/laptop e iPhone, visible solo en un Android", () => {
  const link = (d) => d.querySelector('footer a[href="descargar.html"], a[href="descargar.html"][style*="underline"]');
  const desktop = boot("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36");
  assert.strictEqual(link(desktop).closest("p").style.display, "none", "escritorio");
  const iphone = boot("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148");
  assert.strictEqual(link(iphone).closest("p").style.display, "none", "iPhone");
  const android = boot("Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36");
  assert.notStrictEqual(link(android).closest("p").style.display, "none", "Android");
  assert.strictEqual(android.getElementById("install-banner").hidden, false, "el aviso sigue saliendo en Android");
  assert.strictEqual(desktop.getElementById("install-banner").hidden, true);
});

test("recordatorios en navegador de PC: se explica sin ofrecer la descarga", () => {
  const a = loadApp({ native: false }), w = a.w, d = w.document;
  a.loginStudent("u1", "Erick", "901V");
  w.goto("progreso");
  const info = d.getElementById("rm-info");
  assert.match(info.textContent, /Android app/);
  assert.strictEqual(info.querySelector("a"), null);
  a.close();
});

test("perfil: cabe un nombre completo con dos apellidos", () => {
  const a = loadApp({ native: false }), w = a.w, d = w.document;
  a.loginStudent("u1", "Erick", "901V");
  const inp = d.getElementById("profile-name-input");
  assert.ok(Number(inp.getAttribute("maxlength")) >= 50, "limite holgado");
  const full = "Erick Maycon Aragon Villagomez";
  assert.ok(full.length > 28);
  d.getElementById("profile-open").click();
  inp.value = full;
  d.getElementById("profile-save").click();
  assert.strictEqual(w.state.profile.name, full);
  assert.strictEqual(d.getElementById("bp-name").textContent, full);
  a.close();
});
