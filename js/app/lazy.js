"use strict";
/* Carga bajo demanda de Gramática (datos y vista) y de los juegos de palabras/memoria.
   Las listas están en index.html (window.__UTN_LAZY__). utnNeed(grupo, cb) llama a cb cuando
   el grupo está listo; si ya lo estaba (o no hay listas, como en las pruebas), de inmediato. */
(function () {
  var groups = window.__UTN_LAZY__;
  var ready = {}, waiting = {}, loaded = {};

  function load(path, done) {
    if (loaded[path]) return done(true);
    var s = document.createElement("script");
    s.src = path;
    s.async = false;
    s.onload = function () { loaded[path] = true; done(true); };
    s.onerror = function () { s.remove(); done(false); };
    document.body.appendChild(s);
  }

  function runStage(name, i) {
    var stage = groups[name][i];
    if (!stage) {
      ready[name] = true;
      document.body.classList.remove("loading-" + name);
      waiting[name].splice(0).forEach(function (cb) { cb(); });
      delete waiting[name];
      return;
    }
    var left = stage.length, failed = false;
    stage.forEach(function (path) {
      load(path, function (ok) {
        if (!ok) failed = true;
        if (--left) return;
        if (!failed) return runStage(name, i + 1);
        // Sin conexión y sin copia guardada: se puede reintentar al volver a entrar.
        document.body.classList.remove("loading-" + name);
        delete waiting[name];
        showGenericToast("This section didn't load. Check your connection and try again.");
      });
    });
  }

  window.utnNeed = function (name, cb) {
    if (!groups || ready[name]) { if (cb) cb(); return; }
    if (waiting[name]) { if (cb) waiting[name].push(cb); return; }
    waiting[name] = cb ? [cb] : [];
    document.body.classList.add("loading-" + name);
    runStage(name, 0);
  };

  /* Alumnos y profesor usan Gramática fuera de su sección (tareas, "Resume", Insights):
     con sesión iniciada se descarga en segundo plano, después de mostrar la app. */
  var student = document.getElementById("header-authed-actions");
  var admin = document.getElementById("admin-shell");
  function prefetch() {
    if (!(student && !student.hidden) && !(admin && !admin.hidden)) return;
    setTimeout(function () {
      window.utnNeed("grammar", function () {
        var home = document.getElementById("view-inicio");
        if (home && !home.hidden && typeof renderHomeDash === "function") renderHomeDash();
      });
    }, 1200);
  }
  if (groups && window.MutationObserver) {
    [student, admin].forEach(function (el) {
      if (el) new MutationObserver(prefetch).observe(el, { attributes: true, attributeFilter: ["hidden"] });
    });
    prefetch();
  }
})();
