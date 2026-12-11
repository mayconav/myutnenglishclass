"use strict";
/* Menu de Grammar: buscador de temas.
   Un tema esta "listo" si grammar-render.js le puso la clase .has-content (tiene
   contenido en GRAMMAR_CONTENT). Los que aun no tengan contenido se ocultan para que
   el estudiante solo vea lo que funciona. Se carga DESPUES de grammar-render.js. */
(function () {
  var menu = document.getElementById("grammar-menu");
  var input = document.getElementById("grammar-search-input");
  if (!menu || !input) return;

  var clearBtn = document.getElementById("grammar-search-clear");
  var countEl = document.getElementById("grammar-ready-count");
  var emptyEl = document.getElementById("grammar-empty");
  var cats = Array.prototype.slice.call(menu.querySelectorAll(".grammar-cat"));
  var wasSearching = false;

  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  }

  /* Marca cada tema y guarda su texto de busqueda */
  var allTopics = Array.prototype.slice.call(menu.querySelectorAll(".grammar-topic"));
  allTopics.forEach(function (t) {
    var ready = t.classList.contains("has-content");
    t.classList.add(ready ? "is-ready" : "is-soon");
    if (!ready) t.setAttribute("aria-disabled", "true");
    t.dataset.search = norm(t.textContent);
  });

  function applyFilters() {
    var query = norm(input.value);
    var tokens = query ? query.split(" ") : [];
    var searching = tokens.length > 0;
    var shown = 0;

    clearBtn.hidden = !input.value;

    cats.forEach(function (cat) {
      var catTitle = norm(cat.querySelector(".grammar-cat-title").textContent);
      var catVisible = 0;
      var pending = [];
      var seenBlock = false;

      Array.prototype.slice.call(cat.children).forEach(function (el) {
        if (el.classList.contains("grammar-subgroup")) {
          seenBlock = true;
          pending = [el];
        } else if (el.classList.contains("grammar-cat-desc") && seenBlock) {
          pending.push(el);
        } else if (el.classList.contains("grammar-topics")) {
          var subTitle = pending.length ? norm(pending[0].textContent) : "";
          var blockVisible = 0;
          Array.prototype.slice.call(el.querySelectorAll(".grammar-topic")).forEach(function (t) {
            var hay = t.dataset.search + " " + catTitle + " " + subTitle;
            var match = tokens.every(function (tok) { return hay.indexOf(tok) !== -1; });
            var show = match && t.classList.contains("is-ready");
            t.hidden = !show;
            if (show) blockVisible++;
          });
          el.hidden = blockVisible === 0;
          pending.forEach(function (p) { p.hidden = blockVisible === 0; });
          catVisible += blockVisible;
          pending = [];
        }
      });

      cat.hidden = searching ? catVisible === 0 : false;
      shown += catVisible;

      if (searching && catVisible > 0) {
        if (!wasSearching) cat.dataset.wasOpen = cat.open ? "1" : "0";
        cat.open = true;
      } else if (!searching && wasSearching && cat.dataset.wasOpen !== undefined) {
        cat.open = cat.dataset.wasOpen === "1";
        delete cat.dataset.wasOpen;
      }
    });
    wasSearching = searching;

    /* El contador solo aparece mientras se busca */
    countEl.hidden = !searching;
    countEl.textContent = searching ? shown + (shown === 1 ? " topic found" : " topics found") : "";

    emptyEl.hidden = !(searching && shown === 0);
    if (!emptyEl.hidden) {
      emptyEl.textContent = "No topics match \u201c" + input.value.trim() + "\u201d. Try another word, like \u201cperfect\u201d, \u201cadverbs\u201d or \u201cpast\u201d.";
    }
  }

  input.addEventListener("input", applyFilters);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && input.value) { input.value = ""; applyFilters(); }
  });
  clearBtn.addEventListener("click", function () { input.value = ""; applyFilters(); input.focus(); });

  applyFilters();
})();
