/* Service worker de MyUTN English Class.
   - La red manda: si hay internet, siempre carga lo último que publiques.
   - Si no hay internet (o responde muy lento), usa la copia guardada.
   - Al instalarse guarda toda la app (HTML, CSS, JS, lecciones, parciales,
     fuentes e imágenes) para que abra sin conexión desde la primera visita.
   - La lista de archivos y el nombre del caché los genera `npm run build`
     (scripts/build.js); no hace falta subir la versión a mano.
   - Firestore y el resto de dominios externos no se tocan. */

/* BUILD:START (generado por scripts/build.js; no editar a mano) */
const CACHE = 'myutn-a8e69dbf';
const CORE = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/css/app.bundle.min.css",
  "/partials/aprender.html",
  "/partials/inicio.html",
  "/partials/juegos.html",
  "/partials/progreso.html",
  "/partials/recursos.html",
  "/partials/testing-ti.html"
];
const EXTRA = [
  "/js/admin-homework.js",
  "/js/admin-insights.js",
  "/js/app/admin-mobile.js",
  "/js/app/alive.js",
  "/js/app/assignments.js",
  "/js/app/bingo-teacher.js",
  "/js/app/bingo.js",
  "/js/app/boarding-gates.js",
  "/js/app/boarding-pass.js",
  "/js/app/certificate.js",
  "/js/app/chat.js",
  "/js/app/copilot3d.js",
  "/js/app/daily-mission.js",
  "/js/app/english-it.js",
  "/js/app/footer-board.js",
  "/js/app/footer-plus.js",
  "/js/app/gates.js",
  "/js/app/grammar-menu.js",
  "/js/app/grammar-render.js",
  "/js/app/group-goal.js",
  "/js/app/header-deck.js",
  "/js/app/header-plus.js",
  "/js/app/hero-flight.js",
  "/js/app/home-dashboard.js",
  "/js/app/home-mobile.js",
  "/js/app/init.js",
  "/js/app/lazy.js",
  "/js/app/learning-path.js",
  "/js/app/lesson-cabin.js",
  "/js/app/lesson-player.js",
  "/js/app/level-review.js",
  "/js/app/levels-deck.js",
  "/js/app/lite-mode.js",
  "/js/app/material-audio.js",
  "/js/app/material-nav.js",
  "/js/app/memory.js",
  "/js/app/mistakes-review.js",
  "/js/app/mobile-shell.js",
  "/js/app/modern.js",
  "/js/app/motivation.js",
  "/js/app/native-haptics.js",
  "/js/app/navigation.js",
  "/js/app/path-plus.js",
  "/js/app/profile.js",
  "/js/app/progress.js",
  "/js/app/puzzles.js",
  "/js/app/reminders.js",
  "/js/app/responsive-tables.js",
  "/js/app/rewards.js",
  "/js/app/sheets-mobile.js",
  "/js/app/skills-desk.js",
  "/js/app/skills-exercises.js",
  "/js/app/skills-hub.js",
  "/js/app/skye-coach.js",
  "/js/app/skye-party.js",
  "/js/app/skye-scenarios.js",
  "/js/app/stamp-moment.js",
  "/js/app/state-reload.js",
  "/js/app/state.js",
  "/js/app/student-mobile.js",
  "/js/app/teacher-crew.js",
  "/js/app/teacher-plus.js",
  "/js/app/teacher-tower.js",
  "/js/app/tilt-motion.js",
  "/js/app/toast.js",
  "/js/app/tour.js",
  "/js/app/verb-review.js",
  "/js/app/verb-stats.js",
  "/js/app/vivid.js",
  "/js/app/voice-input.js",
  "/js/auth.js",
  "/js/data/english-it.js",
  "/js/data/grammar-adverbs-content.js",
  "/js/data/grammar-auxiliary-verbs-content.js",
  "/js/data/grammar-be-going-to-content.js",
  "/js/data/grammar-common-mistakes-content.js",
  "/js/data/grammar-conditionals-content.js",
  "/js/data/grammar-content.js",
  "/js/data/grammar-future-continuous-content.js",
  "/js/data/grammar-future-perfect-content.js",
  "/js/data/grammar-future-perfect-continuous-content.js",
  "/js/data/grammar-future-will-content.js",
  "/js/data/grammar-gerund-infinitive-content.js",
  "/js/data/grammar-gerunds-content.js",
  "/js/data/grammar-indirect-questions-content.js",
  "/js/data/grammar-infinitives-content.js",
  "/js/data/grammar-interjections-content.js",
  "/js/data/grammar-main-verbs-content.js",
  "/js/data/grammar-modals-content.js",
  "/js/data/grammar-participles-content.js",
  "/js/data/grammar-passive-voice-content.js",
  "/js/data/grammar-past-continuous-content.js",
  "/js/data/grammar-past-perfect-content.js",
  "/js/data/grammar-past-perfect-continuous-content.js",
  "/js/data/grammar-past-simple-content.js",
  "/js/data/grammar-phrasal-verbs-content.js",
  "/js/data/grammar-prepositions-content.js",
  "/js/data/grammar-present-continuous-content.js",
  "/js/data/grammar-present-perfect-content.js",
  "/js/data/grammar-present-perfect-continuous-content.js",
  "/js/data/grammar-present-simple-content.js",
  "/js/data/grammar-reported-speech-content.js",
  "/js/data/grammar-sentence-elements-content.js",
  "/js/data/grammar-sentence-structure-content.js",
  "/js/data/grammar-tag-questions-content.js",
  "/js/data/grammar-verbs-content.js",
  "/js/data/grammar-wh-questions-content.js",
  "/js/data/grammar-word-order-content.js",
  "/js/data/grammar-yes-no-questions-content.js",
  "/js/data/level-activities.js",
  "/js/data/levels-lessons.js",
  "/js/data/skills-content.js",
  "/js/data/verb-art.js",
  "/js/data/verb-puzzles-content.js",
  "/js/data/verbs-content.js",
  "/js/firebase-config.js",
  "/js/icons.js",
  "/js/install-app.js",
  "/js/intro.js",
  "/js/theme.js",
  "/js/vendor/three-lite.min.js",
  "/fonts/fraunces-latin-ext-wght-normal.woff2",
  "/fonts/fraunces-latin-wght-normal.woff2",
  "/fonts/ibm-plex-mono-latin-400-normal.woff2",
  "/fonts/ibm-plex-mono-latin-500-normal.woff2",
  "/fonts/public-sans-latin-ext-wght-normal.woff2",
  "/fonts/public-sans-latin-wght-normal.woff2",
  "/favicon.ico",
  "/img/apple-touch-icon.png",
  "/img/icon-192.png",
  "/img/logo-128.webp",
  "/img/logo-192.png",
  "/img/teacher-miguel-angel.webp",
  "/img/verbs/answer.webp",
  "/img/verbs/arise.webp",
  "/img/verbs/arrive.webp",
  "/img/verbs/ask.webp",
  "/img/verbs/awake.webp",
  "/img/verbs/be.webp",
  "/img/verbs/bear.webp",
  "/img/verbs/beat.webp",
  "/img/verbs/become.webp",
  "/img/verbs/begin.webp",
  "/img/verbs/bend.webp",
  "/img/verbs/bet.webp",
  "/img/verbs/bind.webp",
  "/img/verbs/bite.webp",
  "/img/verbs/bleed.webp",
  "/img/verbs/blow.webp",
  "/img/verbs/break.webp",
  "/img/verbs/breed.webp",
  "/img/verbs/bring.webp",
  "/img/verbs/broadcast.webp",
  "/img/verbs/build.webp",
  "/img/verbs/burst.webp",
  "/img/verbs/buy.webp",
  "/img/verbs/call.webp",
  "/img/verbs/carry.webp",
  "/img/verbs/cast.webp",
  "/img/verbs/catch.webp",
  "/img/verbs/change.webp",
  "/img/verbs/chat.webp",
  "/img/verbs/choose.webp",
  "/img/verbs/clean.webp",
  "/img/verbs/climb.webp",
  "/img/verbs/cling.webp",
  "/img/verbs/close.webp",
  "/img/verbs/come.webp",
  "/img/verbs/cook.webp",
  "/img/verbs/cost.webp",
  "/img/verbs/creep.webp",
  "/img/verbs/cry.webp",
  "/img/verbs/cut.webp",
  "/img/verbs/dance.webp",
  "/img/verbs/deal.webp",
  "/img/verbs/decide.webp",
  "/img/verbs/dig.webp",
  "/img/verbs/do.webp",
  "/img/verbs/draw.webp",
  "/img/verbs/drink.webp",
  "/img/verbs/drive.webp",
  "/img/verbs/eat.webp",
  "/img/verbs/enjoy.webp",
  "/img/verbs/fall.webp",
  "/img/verbs/feed.webp",
  "/img/verbs/feel.webp",
  "/img/verbs/fight.webp",
  "/img/verbs/find.webp",
  "/img/verbs/finish.webp",
  "/img/verbs/fix.webp",
  "/img/verbs/flee.webp",
  "/img/verbs/fling.webp",
  "/img/verbs/fly.webp",
  "/img/verbs/forbid.webp",
  "/img/verbs/forget.webp",
  "/img/verbs/forgive.webp",
  "/img/verbs/freeze.webp",
  "/img/verbs/get.webp",
  "/img/verbs/give.webp",
  "/img/verbs/go.webp",
  "/img/verbs/grind.webp",
  "/img/verbs/grow.webp",
  "/img/verbs/hang.webp",
  "/img/verbs/have.webp",
  "/img/verbs/hear.webp",
  "/img/verbs/help.webp",
  "/img/verbs/hide.webp",
  "/img/verbs/hit.webp",
  "/img/verbs/hold.webp",
  "/img/verbs/hurt.webp",
  "/img/verbs/invite.webp",
  "/img/verbs/join.webp",
  "/img/verbs/keep.webp",
  "/img/verbs/kneel.webp",
  "/img/verbs/know.webp",
  "/img/verbs/laugh.webp",
  "/img/verbs/lay.webp",
  "/img/verbs/lead.webp",
  "/img/verbs/learn.webp",
  "/img/verbs/leave.webp",
  "/img/verbs/lend.webp",
  "/img/verbs/let.webp",
  "/img/verbs/lie.webp",
  "/img/verbs/light.webp",
  "/img/verbs/like.webp",
  "/img/verbs/listen.webp",
  "/img/verbs/live.webp",
  "/img/verbs/lose.webp",
  "/img/verbs/love.webp",
  "/img/verbs/make.webp",
  "/img/verbs/mean.webp",
  "/img/verbs/meet.webp",
  "/img/verbs/mistake.webp",
  "/img/verbs/move.webp",
  "/img/verbs/open.webp",
  "/img/verbs/overcome.webp",
  "/img/verbs/overtake.webp",
  "/img/verbs/paint.webp",
  "/img/verbs/park.webp",
  "/img/verbs/pay.webp",
  "/img/verbs/plan.webp",
  "/img/verbs/play.webp",
  "/img/verbs/pull.webp",
  "/img/verbs/push.webp",
  "/img/verbs/put.webp",
  "/img/verbs/quit.webp",
  "/img/verbs/rain.webp",
  "/img/verbs/read.webp",
  "/img/verbs/remember.webp",
  "/img/verbs/return.webp",
  "/img/verbs/ride.webp",
  "/img/verbs/ring.webp",
  "/img/verbs/rise.webp",
  "/img/verbs/run.webp",
  "/img/verbs/save.webp",
  "/img/verbs/say.webp",
  "/img/verbs/see.webp",
  "/img/verbs/seek.webp",
  "/img/verbs/sell.webp",
  "/img/verbs/send.webp",
  "/img/verbs/set.webp",
  "/img/verbs/sew.webp",
  "/img/verbs/shake.webp",
  "/img/verbs/shed.webp",
  "/img/verbs/shine.webp",
  "/img/verbs/shoot.webp",
  "/img/verbs/shop.webp",
  "/img/verbs/shout.webp",
  "/img/verbs/show.webp",
  "/img/verbs/shrink.webp",
  "/img/verbs/shut.webp",
  "/img/verbs/sing.webp",
  "/img/verbs/sink.webp",
  "/img/verbs/sit.webp",
  "/img/verbs/sleep.webp",
  "/img/verbs/slide.webp",
  "/img/verbs/smile.webp",
  "/img/verbs/speak.webp",
  "/img/verbs/speed.webp",
  "/img/verbs/spend.webp",
  "/img/verbs/spin.webp",
  "/img/verbs/spit.webp",
  "/img/verbs/split.webp",
  "/img/verbs/spread.webp",
  "/img/verbs/spring.webp",
  "/img/verbs/stand.webp",
  "/img/verbs/start.webp",
  "/img/verbs/steal.webp",
  "/img/verbs/stick.webp",
  "/img/verbs/sting.webp",
  "/img/verbs/stink.webp",
  "/img/verbs/stop.webp",
  "/img/verbs/strike.webp",
  "/img/verbs/study.webp",
  "/img/verbs/swear.webp",
  "/img/verbs/sweep.webp",
  "/img/verbs/swim.webp",
  "/img/verbs/swing.webp",
  "/img/verbs/take.webp",
  "/img/verbs/talk.webp",
  "/img/verbs/teach.webp",
  "/img/verbs/tear.webp",
  "/img/verbs/tell.webp",
  "/img/verbs/think.webp",
  "/img/verbs/throw.webp",
  "/img/verbs/travel.webp",
  "/img/verbs/try.webp",
  "/img/verbs/turn.webp",
  "/img/verbs/understand.webp",
  "/img/verbs/undo.webp",
  "/img/verbs/upset.webp",
  "/img/verbs/use.webp",
  "/img/verbs/visit.webp",
  "/img/verbs/wait.webp",
  "/img/verbs/wake.webp",
  "/img/verbs/walk.webp",
  "/img/verbs/want.webp",
  "/img/verbs/wash.webp",
  "/img/verbs/watch.webp",
  "/img/verbs/wear.webp",
  "/img/verbs/weave.webp",
  "/img/verbs/weep.webp",
  "/img/verbs/win.webp",
  "/img/verbs/wind.webp",
  "/img/verbs/withdraw.webp",
  "/img/verbs/work.webp",
  "/img/verbs/worry.webp",
  "/img/verbs/write.webp",
  "/img/world-dots-night.svg",
  "/img/world-dots.svg"
];
/* BUILD:END */

const EXT_CACHE = 'myutn-ext-v1';   // SDK de Firebase (gstatic.com), versionado por URL
const NET_TIMEOUT = 5000;           // ms antes de preferir la copia guardada con datos lentos

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // CORE es obligatorio: si falla, no se instala y el SW anterior sigue funcionando.
    await c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })));
    // EXTRA es de mejor esfuerzo: un archivo caído no tumba el resto.
    await Promise.allSettled(EXTRA.map(u => c.add(new Request(u, { cache: 'reload' }))));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keep = [CACHE, EXT_CACHE, 'utn-voice-v1'];
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => !keep.includes(k)).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // SDK de Firebase: es un archivo versionado (/firebasejs/10.12.2/...), se guarda una vez.
  if (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) {
    e.respondWith(firebaseSdk(req));
    return;
  }

  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/download/')) return; // el APK no se cachea
  if (url.pathname === '/sw.js') return;

  // Fuentes e imágenes: salen del caché al instante y se refrescan por detrás.
  if (/\.(?:woff2?|png|jpe?g|webp|svg|ico)$/i.test(url.pathname)) {
    e.respondWith(staleWhileRevalidate(e, req));
    return;
  }
  // HTML, CSS, JS, parciales y manifest: red primero.
  e.respondWith(networkFirst(e, req));
});

function fallback(req) {
  return caches.match(req).then(hit =>
    hit || (req.mode === 'navigate' ? caches.match('/index.html') : undefined)
  );
}

function networkFirst(e, req) {
  const net = fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  });
  e.waitUntil(net.catch(() => {})); // deja terminar la actualización del caché aunque ya se haya respondido
  return new Promise((resolve, reject) => {
    let done = false;
    const timer = setTimeout(() => {
      fallback(req).then(hit => { if (hit && !done) { done = true; resolve(hit); } });
    }, NET_TIMEOUT);
    net.then(res => {
      clearTimeout(timer);
      if (!done) { done = true; resolve(res); }
    }, err => {
      clearTimeout(timer);
      if (done) return;
      fallback(req).then(hit => { done = true; hit ? resolve(hit) : reject(err); });
    });
  });
}

function staleWhileRevalidate(e, req) {
  return caches.open(CACHE).then(c => c.match(req).then(hit => {
    const net = fetch(req).then(res => {
      if (res.ok) c.put(req, res.clone());
      return res;
    });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
}

async function firebaseSdk(req) {
  const c = await caches.open(EXT_CACHE);
  const hit = await c.match(req.url);
  if (hit) return hit;
  let res;
  try { res = await fetch(req.url, { mode: 'cors' }); }   // respuesta normal (no "opaca"): casi no gasta cuota
  catch (err) { return fetch(req); }
  if (res.ok) c.put(req.url, res.clone());
  return res;
}
