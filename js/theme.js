(function () {
  "use strict";
  var THEME_KEY = "myutn_theme";

  function applyTheme(theme, animate) {
    document.documentElement.setAttribute("data-theme", theme);
    /* la barra del navegador sigue al tema */
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0B1220" : "#0C4EB8");
    document.querySelectorAll(".theme-toggle-icon").forEach(function (icon) {
      icon.innerHTML = UTNIcons.svg(theme === "dark" ? "sun" : "moon");
      if (!animate) return; /* al cargar no se anima: evita un reflow forzado por icono */
      icon.classList.remove("spin");
      void icon.offsetWidth; /* fuerza reflow para reiniciar la animación */
      icon.classList.add("spin");
    });
  }

  function loadTheme() {
    var t = "light";
    try { t = localStorage.getItem(THEME_KEY) || "light"; } catch (e) {}
    applyTheme(t);
    return t;
  }

  function saveTheme(t) {
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
  }

  var currentTheme = loadTheme();

  document.querySelectorAll(".theme-toggle-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      currentTheme = currentTheme === "dark" ? "light" : "dark";
      applyTheme(currentTheme, true);
      saveTheme(currentTheme);
    });
  });
})();
