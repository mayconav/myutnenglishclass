/* Copiloto 3D del asistente.
   Personaje hecho con formas basicas de three.js (js/vendor/three-lite.min.js), sombreado estilo caricatura.
   chat.js lo carga solo cuando se abre el chat por primera vez y lo monta con UTNCopilot3D.mount(contenedor).
   Interaccion: arrastra para girarlo, toca para ver trucos, y sus ojos siguen el cursor.
   Estados (los mismos que el avatar 2D): idle, thinking, happy, wink, reading, spin, wave. */
(function(){
  "use strict";
  var T = window.THREE;
  if(!T) return;

  var NAVY = 0x061B45, BLUE = 0x0C4EB8, LBLUE = 0x3B74D6, GOLD = 0xE8B93A, FACE = 0xF4F7FF, PINK = 0xF2585D, TAU = Math.PI * 2;
  var clamp = function(v, a, b){ return Math.max(a, Math.min(b, v)); };
  var ease = function(p){ return 1 - Math.pow(1 - clamp(p, 0, 1), 3); };
  var TRICKS = [["wave", 1.8], ["happy", 0.9], ["spin", 1.0], ["wink", 1.0]];

  function mount(host, onFail){
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    var renderer;
    try{
      renderer = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: "low-power" });
      if(!renderer.getContext()) return null;
    }catch(e){ return null; }
    renderer.setClearColor(0x000000, 0);
    host.appendChild(canvas);
    canvas.addEventListener("webglcontextlost", function(e){ e.preventDefault(); stop(); if(onFail) onFail(); });

    var hint = document.createElement("span");
    hint.className = "chat-stage-hint"; hint.textContent = "Drag me · Tap me";
    host.appendChild(hint);

    /* ---------- escena ---------- */
    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(35, 2, 0.1, 50);
    camera.position.set(0, 0.55, 8.4); camera.lookAt(0, 0.3, 0);
    scene.add(new T.AmbientLight(0xffffff, 2.2));
    var sun = new T.DirectionalLight(0xffffff, 2.4); sun.position.set(2.5, 4, 5); scene.add(sun);

    var grad = new T.DataTexture(new Uint8Array([120, 190, 255]), 3, 1, T.RedFormat);
    grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true;
    var toon = function(c){ return new T.MeshToonMaterial({ color: c, gradientMap: grad }); };
    var flat = function(c, o){ return new T.MeshBasicMaterial(Object.assign({ color: c }, o || {})); };
    var inkMat = new T.MeshBasicMaterial({ color: NAVY, side: T.BackSide });
    function ink(mesh, s){ var o = new T.Mesh(mesh.geometry, inkMat); o.scale.setScalar(s || 1.05); mesh.add(o); return mesh; }
    function put(parent, mesh, x, y, z){ mesh.position.set(x || 0, y || 0, z || 0); parent.add(mesh); return mesh; }

    var rig = new T.Group(); scene.add(rig);

    /* cuerpo */
    var body = new T.Mesh(new T.SphereGeometry(0.72, 28, 20), toon(BLUE));
    body.scale.set(1.05, 1.15, 0.85); ink(body, 1.06); put(rig, body, 0, -0.9, 0);
    var belt = new T.Mesh(new T.TorusGeometry(0.71, 0.05, 8, 36), toon(GOLD)); belt.rotation.x = Math.PI / 2; put(body, belt, 0, -0.12, 0);

    /* brazos */
    function arm(side){
      var pivot = new T.Group(); pivot.position.set(side * 0.82, -0.58, 0); rig.add(pivot);
      var sleeve = new T.Mesh(new T.CapsuleGeometry(0.17, 0.4, 6, 12), toon(BLUE)); ink(sleeve, 1.1); put(pivot, sleeve, 0, -0.3, 0);
      var cuff = new T.Mesh(new T.TorusGeometry(0.17, 0.035, 8, 16), toon(GOLD)); cuff.rotation.x = Math.PI / 2; put(pivot, cuff, 0, -0.55, 0);
      var glove = new T.Mesh(new T.SphereGeometry(0.2, 16, 12), toon(FACE)); ink(glove, 1.12); put(pivot, glove, 0, -0.72, 0);
      pivot.rotation.z = side * 0.22; return pivot;
    }
    var armR = arm(1), armL = arm(-1);

    /* cabeza */
    var head = new T.Group(); head.position.set(0, 0.78, 0); rig.add(head);
    var skull = new T.Mesh(new T.SphereGeometry(1, 40, 28), toon(FACE)); skull.scale.set(1.04, 0.98, 1); ink(skull, 1.035); head.add(skull);

    var eyes = new T.Group(); head.add(eyes);
    function eye(x){
      var g = new T.Group(); g.position.set(x, -0.02, 0.9);
      var ball = new T.Mesh(new T.SphereGeometry(0.135, 16, 12), flat(NAVY)); ball.scale.set(1, 1.25, 0.45); g.add(ball);
      var shine = new T.Mesh(new T.SphereGeometry(0.038, 8, 8), flat(0xffffff)); shine.position.set(0.04, 0.07, 0.07); g.add(shine);
      eyes.add(g); return g;
    }
    var eyeL = eye(-0.38), eyeR = eye(0.38);
    function joy(x){ var m = new T.Mesh(new T.TorusGeometry(0.1, 0.03, 8, 16, Math.PI), flat(NAVY)); put(head, m, x, 0.0, 0.93); m.visible = false; return m; }
    var joyL = joy(-0.38), joyR = joy(0.38);
    function cheek(side){ var m = new T.Mesh(new T.CircleGeometry(0.16, 20), flat(PINK, { transparent: true, opacity: 0.5, depthWrite: false })); put(head, m, side * 0.66, -0.22, 0.75); m.rotation.set(0.22, side * 0.69, 0); return m; }
    cheek(-1); cheek(1);
    var smile = new T.Mesh(new T.TorusGeometry(0.16, 0.032, 8, 24, Math.PI), flat(NAVY)); smile.rotation.z = Math.PI; put(head, smile, 0, -0.24, 0.945);
    var hmm = new T.Mesh(new T.CapsuleGeometry(0.03, 0.15, 4, 8), flat(NAVY)); hmm.rotation.z = Math.PI / 2; put(head, hmm, 0, -0.32, 0.95); hmm.visible = false;

    /* gorra de piloto */
    var cap = new T.Group(); cap.rotation.x = 0.06; head.add(cap);
    var crown = new T.Mesh(new T.SphereGeometry(1.07, 36, 20, 0, TAU, 0, 1.0), toon(BLUE)); ink(crown, 1.045); cap.add(crown);
    var band = new T.Mesh(new T.TorusGeometry(0.9, 0.07, 10, 40), toon(GOLD)); band.rotation.x = Math.PI / 2; put(cap, band, 0, 0.575, 0);
    var visor = new T.Mesh(new T.SphereGeometry(0.62, 24, 12), toon(0x083A8A)); visor.scale.set(1.15, 0.14, 0.95); visor.rotation.x = 0.18; ink(visor, 1.08); put(cap, visor, 0, 0.55, 0.78);
    put(cap, new T.Mesh(new T.SphereGeometry(0.09, 12, 10), toon(GOLD)), 0, 1.07, 0);
    var badge = new T.Mesh(new T.SphereGeometry(0.14, 16, 12), toon(GOLD)); badge.scale.z = 0.5; badge.rotation.x = -0.85; put(cap, badge, 0, 0.8, 0.71);
    function wing(side){
      var p = new T.Group(); p.position.set(side * 0.15, 0.8, 0.71); p.rotation.set(-0.85, 0, -side * 1.35);
      var c = new T.Mesh(new T.ConeGeometry(0.07, 0.36, 8), toon(GOLD)); c.scale.z = 0.4; c.position.y = 0.18; p.add(c); cap.add(p); return p;
    }
    var wingL = wing(-1), wingR = wing(1);

    /* orbita con satelite (no gira con el personaje: asi se luce al arrastrarlo) */
    var roll = new T.Group(); roll.position.y = -0.3; scene.add(roll);
    var ringG = new T.Group(); ringG.rotation.x = -1.28; roll.add(ringG);
    ringG.add(new T.Mesh(new T.TorusGeometry(1.8, 0.03, 8, 72), flat(LBLUE, { transparent: true, opacity: 0.85 })));
    var satPivot = new T.Group(); ringG.add(satPivot);
    var sat = new T.Mesh(new T.SphereGeometry(0.1, 12, 10), flat(GOLD)); sat.position.x = 1.8; satPivot.add(sat);

    /* puntos de "pensando" */
    var dots = [];
    for(var i = 0; i < 3; i++){
      var d = new T.Mesh(new T.SphereGeometry(0.09, 12, 10), flat(0xffffff)); d.add(new T.Mesh(d.geometry, inkMat)); d.children[0].scale.setScalar(1.3);
      d.position.set((i - 1) * 0.36, 2.55, 0.3); d.visible = false; scene.add(d); dots.push(d);
    }

    /* sombra suave */
    var sc = document.createElement("canvas"); sc.width = sc.height = 64;
    var sx = sc.getContext("2d"), rg = sx.createRadialGradient(32, 32, 2, 32, 32, 30);
    rg.addColorStop(0, "rgba(6,27,69,.35)"); rg.addColorStop(1, "rgba(6,27,69,0)"); sx.fillStyle = rg; sx.fillRect(0, 0, 64, 64);
    var shadow = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -2.15; scene.add(shadow);

    /* ---------- estado ---------- */
    var S = { mode: "idle", modeT: 0, modeDur: 0, readX: 0.5, t: 0, lx: 0, ly: 0, ptr: null, ptrAt: -99,
              yaw: 0, vel: 0, drag: null, blinkAt: 2, blinkT: -1, trick: 0, tilt: 0, rA: 0, lA: 0, orbitSpd: 0.6 };
    var active = false, inView = true, raf = 0, last = 0;

    function setMode(m, dur){ S.mode = m; S.modeT = 0; S.modeDur = dur || 0; }
    function react(name){ for(var i = 0; i < TRICKS.length; i++) if(TRICKS[i][0] === name){ setMode(name, TRICKS[i][1]); return; } }
    function setMood(m){
      if(m === "idle"){ if(!S.modeDur && S.mode !== "idle") setMode("idle"); return; }
      for(var i = 0; i < TRICKS.length; i++) if(TRICKS[i][0] === m){ react(m); return; }
      if(m !== S.mode) setMode(m, 0);
    }

    function update(dt){
      S.t += dt; S.modeT += dt;
      if(S.modeDur && S.modeT > S.modeDur) setMode("idle");
      var m = S.mode, t = S.t, p = S.modeDur ? S.modeT / S.modeDur : 0;

      /* hacia donde mira */
      var lx, ly;
      if(m === "thinking"){ lx = 0.75; ly = -0.8; }
      else if(m === "reading"){ lx = (S.readX * 2 - 1) * 0.7; ly = 0.9; }
      else if(S.ptr && t - S.ptrAt < 4){ lx = S.ptr.x; ly = S.ptr.y; }
      else { lx = Math.sin(t * 0.45) * 0.35; ly = Math.sin(t * 0.31 + 1) * 0.15; }
      var k = 1 - Math.exp(-6 * dt);
      S.lx += (lx - S.lx) * k; S.ly += (ly - S.ly) * k;
      var tiltT = m === "thinking" ? 0.16 : m === "wink" ? 0.12 : m === "happy" ? -0.1 : Math.sin(t * 0.8) * 0.025;
      S.tilt += (tiltT - S.tilt) * k;
      head.rotation.set(S.ly * 0.28, S.lx * 0.5, S.tilt);
      eyes.position.set(S.lx * 0.05, -S.ly * 0.04, 0);

      /* parpadeo */
      if(t > S.blinkAt){ S.blinkT = t; S.blinkAt = t + 2.5 + Math.random() * 3; }
      var b = S.blinkT >= 0 && t - S.blinkT < 0.16 ? 1 - Math.sin(Math.PI * (t - S.blinkT) / 0.16) * 0.92 : 1;
      eyeL.scale.y = b;
      eyeR.scale.y += ((m === "wink" ? 0.1 : b) - eyeR.scale.y) * (1 - Math.exp(-30 * dt));

      /* cara segun estado */
      var happy = m === "happy";
      eyes.visible = !happy; joyL.visible = joyR.visible = happy;
      smile.visible = m !== "thinking"; hmm.visible = m === "thinking";
      smile.scale.setScalar(happy ? 1.3 : 1);

      /* cuerpo: flota, salta, gira */
      var jump = 0, spin = 0, squash = 0;
      if(m === "happy"){ var s = Math.sin(Math.PI * clamp(p, 0, 1)); jump = s * 0.8; squash = s; }
      if(m === "spin"){ spin = TAU * ease(p); jump = Math.sin(Math.PI * clamp(p, 0, 1)) * 0.3; }
      var bob = Math.sin(t * 2.2) * 0.07;
      rig.position.y = bob + jump;
      rig.scale.set(1 - squash * 0.04, 1 + squash * 0.06, 1 - squash * 0.04);
      shadow.scale.setScalar(clamp(1 - (bob + jump) * 0.35, 0.5, 1.2));
      shadow.material.opacity = clamp(1 - jump * 0.5, 0.4, 1);

      /* arrastre / inercia */
      if(!S.drag){
        S.vel *= Math.exp(-2.5 * dt); S.yaw += S.vel * dt;
        var snap = Math.round(S.yaw / TAU) * TAU;
        S.yaw += (snap - S.yaw) * (1 - Math.exp(-3 * dt));
      }
      rig.rotation.y = S.yaw + spin;

      /* brazos */
      var rT = 0.22 + Math.sin(t * 1.7) * 0.04, lT = -0.22 - Math.sin(t * 1.7 + 1) * 0.04;
      if(m === "wave"){ rT = 2.45 + Math.sin(S.modeT * 14) * 0.3; }
      else if(m === "happy"){ rT = 2.3 + Math.sin(S.modeT * 12) * 0.12; lT = -2.3 - Math.sin(S.modeT * 12) * 0.12; }
      else if(m === "spin"){ rT = 1.35; lT = -1.35; }
      var ka = 1 - Math.exp(-10 * dt);
      S.rA += (rT - S.rA) * ka; S.lA += (lT - S.lA) * ka;
      armR.rotation.z = S.rA; armL.rotation.z = S.lA;

      /* alas de la gorra */
      var flap = m === "thinking" || m === "happy" ? Math.sin(t * 18) * 0.4 : Math.sin(t * 2) * 0.05;
      wingL.rotation.z = 1.35 + flap; wingR.rotation.z = -1.35 - flap;

      /* orbita */
      S.orbitSpd += ((m === "thinking" ? 4 : 0.6) - S.orbitSpd) * k;
      satPivot.rotation.z += S.orbitSpd * dt;
      roll.rotation.z = -0.3 + Math.sin(t * 0.5) * 0.05;

      /* puntos de pensar */
      for(var i = 0; i < 3; i++){
        dots[i].visible = m === "thinking";
        dots[i].scale.setScalar(1 + 0.45 * Math.max(0, Math.sin(t * 5 - i * 0.9)));
      }
    }

    function frame(now){
      raf = 0; if(!(active && inView && !document.hidden)) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      update(dt); renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    }
    function sync(){
      var on = active && inView && !document.hidden;
      if(on && !raf){ last = performance.now(); raf = requestAnimationFrame(frame); }
      else if(!on && raf){ cancelAnimationFrame(raf); raf = 0; }
    }
    function stop(){ active = false; sync(); }

    function resize(){
      var w = host.clientWidth, h = host.clientHeight; if(!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.position.z = 8.4 * Math.max(1, 1.5 / (w / h)); camera.updateProjectionMatrix();
      if(!raf) renderer.render(scene, camera);
    }
    if(window.ResizeObserver) new ResizeObserver(resize).observe(host); else window.addEventListener("resize", resize);
    if(window.IntersectionObserver) new IntersectionObserver(function(en){ inView = en[0].isIntersecting; sync(); }).observe(host);
    document.addEventListener("visibilitychange", sync);

    /* ---------- interaccion ---------- */
    function seen(){ hint.classList.add("is-gone"); }
    window.addEventListener("pointermove", function(e){
      if(!active || e.pointerType === "touch" || S.drag) return;
      var r = canvas.getBoundingClientRect(); if(!r.width) return;
      S.ptr = { x: clamp((e.clientX - (r.left + r.width / 2)) / (r.width * 0.55), -1, 1), y: clamp((e.clientY - (r.top + r.height / 2)) / (r.height * 1.1), -1, 1) };
      S.ptrAt = S.t;
    }, { passive: true });
    canvas.addEventListener("pointerdown", function(e){
      S.drag = { last: e.clientX, at: performance.now(), moved: 0 }; S.vel = 0;
      try{ canvas.setPointerCapture(e.pointerId); }catch(_){}
      canvas.classList.add("is-grabbing"); seen();
    });
    canvas.addEventListener("pointermove", function(e){
      var d = S.drag; if(!d) return;
      var dx = e.clientX - d.last, now = performance.now(), dtms = Math.max(8, now - d.at);
      d.last = e.clientX; d.at = now; d.moved += Math.abs(dx);
      S.yaw += dx * 0.012; S.vel = clamp(dx * 0.012 / (dtms / 1000), -14, 14);
    });
    function release(){
      var d = S.drag; if(!d) return; S.drag = null; canvas.classList.remove("is-grabbing");
      if(d.moved < 5){ var t = TRICKS[S.trick++ % TRICKS.length]; react(t[0]); }
    }
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", function(){ S.drag = null; canvas.classList.remove("is-grabbing"); });

    resize(); react("wave");
    return {
      setMood: setMood,
      react: react,
      reading: function(v){ S.readX = clamp(v, 0, 1); },
      setActive: function(on){ active = !!on; sync(); }
    };
  }

  window.UTNCopilot3D = { mount: mount };
})();
