"use strict";
/* Sello en el pasaporte: un sello de goma que cae en el centro de la pantalla al terminar una
   leccion nueva, despejar una puerta (nivel) o entregar una tarea. Dura ~2 s, no bloquea toques
   (pointer-events: none) y se encola si llegan varios (leccion + tarea juntas).
   Uso: stampMoment({ kind: "lesson" | "homework" | "gate", icon, top, bottom, sub })
   Con movimiento reducido el sello solo aparece y se desvanece, sin caida ni vibracion. */
  var stampQueue = [];
  var stampBusy = false;
  var stampEl = null;

  function stampReduced() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function getStampEl() {
    if (stampEl && stampEl.parentNode) return stampEl;
    stampEl = document.createElement("div");
    stampEl.className = "stamp-moment";
    stampEl.hidden = true;
    stampEl.setAttribute("role", "status");
    stampEl.setAttribute("aria-live", "polite");
    stampEl.innerHTML =
      '<div class="sm-stamp"><span class="sm-icon" aria-hidden="true"></span>' +
      '<b class="sm-top"></b><b class="sm-bottom"></b></div><p class="sm-sub"></p>';
    document.body.appendChild(stampEl);
    return stampEl;
  }

  function stampMoment(s) {
    if (!s) return;
    stampQueue.push(s);
    if (!stampBusy) nextStamp();
  }

  function nextStamp() {
    var s = stampQueue.shift();
    if (!s) { stampBusy = false; return; }
    stampBusy = true;
    var el = getStampEl();
    el.className = "stamp-moment kind-" + (s.kind || "lesson");
    el.querySelector(".sm-icon").innerHTML = window.UTNIcons ? UTNIcons.svg(s.icon || "check-circle") : "";
    el.querySelector(".sm-top").textContent = s.top || "";
    el.querySelector(".sm-bottom").textContent = s.bottom || "";
    el.querySelector(".sm-sub").textContent = s.sub || "";
    el.hidden = false;
    void el.offsetWidth; // reinicia la animacion entre sellos seguidos
    el.classList.add("show");
    if (!stampReduced() && navigator.vibrate) { try { navigator.vibrate(18); } catch (e) {} }
    setTimeout(function () {
      el.classList.remove("show");
      el.hidden = true;
      setTimeout(nextStamp, 120);
    }, stampReduced() ? 1500 : 2100);
  }
