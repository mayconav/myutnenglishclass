"use strict";
/* Panel del profesor para controlar el Bingo en vivo. Vive dentro del
   admin-shell, en la pestana "Bingo". El profesor elige UN grupo,
   abre la sala, y desde ahi controla el cantador (reproducir/pausar,
   velocidad, cantar siguiente) mientras ve en tiempo real quien se ha
   unido (avatares) y quien va ganando la ronda. Puede haber una
   sala por grupo al mismo tiempo (bingoSessions/{id del grupo}); el panel muestra una
   pestana por sala abierta y cada sala tiene su propio cantador. */

  function bt$(id) { return document.getElementById(id); }

  var BT_CALL_INTERVALS = { slow: 7000, normal: 5000, fast: 3000 };
  var btRooms = {};       // id de sala -> { id, session, players, timer, deck, index, unsubPlayers }
  var btActiveId = null;  // sala que se ve en el panel
  var btNewMode = false;  // true cuando el profesor eligio "+ New room"
  var btWantId = null;    // sala recien abierta que debe quedar seleccionada
  var btGroups = [];      // grupos existentes (para el selector)
  var btUnsubSessions = null;
  var btSession = null;   // sala activa (se sincroniza en renderHostPanel)
  var btPlayers = {};     // jugadores de la sala activa: uid -> jugador
  // Estado visual (solo animaciones)
  var btLastCallShown = null;
  var btLastHistoryTop = null;
  var btKnownPlayers = null;
  function btMotionOk() {
    return !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function btRoom() { return btRooms[btActiveId] || null; }
  function btSessionRef(id) { return db.collection("bingoSessions").doc(id); }
  function btPlayersRef(id) { return btSessionRef(id).collection("players"); }

  /* ============ PESTANAS DEL PANEL DE ADMIN ============ */
  function initAdminTabs() {
    var tabs = {
      students: { btn: bt$("admin-tab-students"), view: bt$("admin-view-students") },
      bingo:    { btn: bt$("admin-tab-bingo"),    view: bt$("admin-view-bingo") },
      insights: { btn: bt$("admin-tab-insights"), view: bt$("admin-view-insights") }
    };
    var names = Object.keys(tabs);
    for (var i = 0; i < names.length; i++) if (!tabs[names[i]].btn || !tabs[names[i]].view) return;
    if (tabs.students.btn.dataset.bound === "1") return; // evita duplicar listeners si el panel se reinicia
    function activate(which) {
      names.forEach(function (n) {
        tabs[n].btn.classList.toggle("active", n === which);
        tabs[n].view.hidden = n !== which;
      });
    }
    names.forEach(function (n) {
      tabs[n].btn.dataset.bound = "1";
      tabs[n].btn.addEventListener("click", function () { activate(n); });
    });
    var refresh = bt$("insights-refresh");
    if (refresh) refresh.addEventListener("click", function () {
      if (typeof window.__UTN_ADMIN_REFRESH__ === "function") window.__UTN_ADMIN_REFRESH__();
    });
  }

  /* ============ SELECTOR DE GRUPO ============ */
  /* Solo ofrece los grupos que todavia no tienen una sala abierta. */
  function btFillGroupSelect() {
    var sel = bt$("bingo-host-group-select");
    if (!sel) return;
    var busy = {};
    Object.keys(btRooms).forEach(function (id) { busy[btRooms[id].session.grupo] = true; });
    var free = btGroups.filter(function (g) { return !busy[g]; });
    var current = sel.value;
    sel.innerHTML = free.length
      ? free.map(function (g) { return '<option value="' + escapeHtmlBt(g) + '">' + escapeHtmlBt(g) + "</option>"; }).join("")
      : '<option value="">' + (btGroups.length ? "All groups already have an open room" : "No groups created yet") + "</option>";
    if (free.indexOf(current) !== -1) sel.value = current;
  }

  function loadGroupOptions() {
    if (!bt$("bingo-host-group-select")) return;
    db.collection("students").get().then(function (snap) {
      var set = {};
      snap.forEach(function (doc) {
        var g = (doc.data().grupo || "").trim();
        if (g) set[g] = true;
      });
      btGroups = Object.keys(set).sort();
      btFillGroupSelect();
    }).catch(function () {});
  }

  /* ============ ABRIR / CERRAR SALA ============ */
  function openRoomForGroup(grupo, modo) {
    if (!grupo) return;
    var id = bingoRoomIdForGroup(grupo);
    modo = (typeof bingoNormalizeMode === "function") ? bingoNormalizeMode(modo) : "mixed";
    var old = btRooms[id];
    if (old) { clearTimeout(old.timer); old.deck = []; old.index = -1; } // la baraja depende del tipo de partida
    btNewMode = false; btWantId = id; // al llegar la sala, queda seleccionada
    btSessionRef(id).set({
      grupo: grupo,
      modo: modo,
      status: "lobby",
      speed: "normal",
      sessionKey: String(Date.now()) + "-" + Math.random().toString(36).slice(2, 8),
      round: 1,
      currentCall: null,
      calledOrder: [],
      hostEmail: (auth.currentUser && auth.currentUser.email) || "",
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }).then(function () {
      return btPlayersRef(id).get();
    }).then(function (snap) {
      var batch = db.batch();
      snap.forEach(function (doc) { batch.delete(doc.ref); });
      return batch.commit();
    }).catch(function () {
      btWantId = null;
      setBtHint("Could not open the room. Check your connection.");
    });
  }

  /* Las acciones siguientes trabajan sobre la sala activa (o la que se les pase). */
  function closeRoom(room) {
    room = room || btRoom();
    if (!room) return;
    clearTimeout(room.timer);
    btSessionRef(room.id).update({
      status: "ended",
      currentCall: null,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }).catch(function () {});
  }

  function newRound(room) {
    room = room || btRoom();
    if (!room || !room.session) return;
    clearTimeout(room.timer);
    btSessionRef(room.id).update({
      status: "lobby",
      round: (room.session.round || 1) + 1,
      currentCall: null,
      calledOrder: [],
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }).catch(function () {});
  }

  /* ============ CANTADOR (corre en el navegador del profesor, uno por sala) ============ */
  function bingoPoolForHost(room) {
    var modo = (room && room.session && room.session.modo) || "mixed";
    return (typeof bingoEntryPool === "function") ? bingoEntryPool(modo) : [];
  }

  function ensureCallDeck(room) {
    if (room.deck.length && room.index < room.deck.length - 1) return;
    room.deck = shuffleArray(bingoPoolForHost(room).slice());
    room.index = -1;
  }

  function callNext(room) {
    room = room || btRoom();
    if (!room || !room.session || room.session.status === "ended") return;
    ensureCallDeck(room);
    room.index++;
    var entry = room.deck[room.index];
    if (!entry) return;
    var calledOrder = (room.session.calledOrder || []).concat([entry.key]);
    btSessionRef(room.id).update({
      currentCall: entry.key,
      calledOrder: calledOrder,
      status: "playing",
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }).catch(function () {});
  }

  function scheduleNextCall(room) {
    room = room || btRoom();
    if (!room) return;
    clearTimeout(room.timer);
    if (!room.session || room.session.status !== "playing") return;
    var speed = room.session.speed || "normal";
    room.timer = setTimeout(function () {
      callNext(room);
      scheduleNextCall(room);
    }, BT_CALL_INTERVALS[speed] || BT_CALL_INTERVALS.normal);
  }

  function setPlaying(playing, room) {
    room = room || btRoom();
    if (!room || !room.session) return;
    if (playing) {
      btSessionRef(room.id).update({ status: "playing", updatedAt: firebase.firestore.FieldValue.serverTimestamp() })
        .then(function () { callNext(room); scheduleNextCall(room); });
    } else {
      clearTimeout(room.timer);
      btSessionRef(room.id).update({ status: "paused", updatedAt: firebase.firestore.FieldValue.serverTimestamp() }).catch(function () {});
    }
  }

  function changeSpeed(speed, room) {
    room = room || btRoom();
    if (!room || !room.session) return;
    btSessionRef(room.id).update({ speed: speed, updatedAt: firebase.firestore.FieldValue.serverTimestamp() })
      .then(function () { if (room.session && room.session.status === "playing") scheduleNextCall(room); })
      .catch(function () {});
  }

  function setBtHint(msg) {
    var el = bt$("bingo-host-hint");
    if (el) el.textContent = msg || "";
  }

  /* ============ RENDER ============ */
  function escapeHtmlBt(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  function btRoundWinner() {
    var winner = null;
    Object.keys(btPlayers).forEach(function (uid) {
      var p = btPlayers[uid];
      if (p.wonAt && (!winner || p.wonAt < winner.wonAt)) winner = p;
    });
    return winner;
  }

  /* Pestanas: una por sala abierta, mas "+ New room". */
  function renderRoomTabs() {
    var wrap = bt$("bingo-host-rooms");
    if (!wrap) return;
    var ids = Object.keys(btRooms).sort(function (a, b) {
      return (btRooms[a].session.grupo || "").localeCompare(btRooms[b].session.grupo || "");
    });
    if (!ids.length) { wrap.hidden = true; wrap.innerHTML = ""; return; }
    var labels = { lobby: "Waiting", playing: "Calling", paused: "Paused" };
    wrap.hidden = false;
    wrap.innerHTML = ids.map(function (id) {
      var s = btRooms[id].session;
      return '<button type="button" class="bingo-room-tab' + (id === btActiveId ? " active" : "") + '" data-room="' + escapeHtmlBt(id) + '">' +
        '<span class="bingo-room-dot status-' + escapeHtmlBt(s.status) + '"></span>' + escapeHtmlBt(s.grupo) +
        " <small>" + escapeHtmlBt(labels[s.status] || s.status) + "</small></button>";
    }).join("") + '<button type="button" class="bingo-room-tab bingo-room-new' + (btActiveId === null ? " active" : "") + '" data-room="__new__">+ New room</button>';
  }

  function renderHostPanel() {
    var openCard = bt$("bingo-host-open-card");
    var liveCard = bt$("bingo-host-live-card");
    if (!openCard || !liveCard) return;

    var room = btRoom();
    btSession = room ? room.session : null;
    btPlayers = room ? room.players : {};
    renderRoomTabs();
    var hasOpenRoom = !!room;

    if (!hasOpenRoom) {
      btLastCallShown = null; btLastHistoryTop = null; btKnownPlayers = null;
      openCard.hidden = false;
      liveCard.hidden = true;
      var openBtn = bt$("bingo-host-open-btn");
      if (openBtn) openBtn.textContent = "Open Bingo Room";
      return;
    }

    openCard.hidden = true;
    liveCard.hidden = false;

    bt$("bingo-host-group-label").textContent = btSession.grupo +
      ((typeof bingoModeLabel === "function") ? " · " + bingoModeLabel(btSession.modo) : "");
    var statusLabels = { lobby: "Waiting", playing: "Calling", paused: "Paused" };
    bt$("bingo-host-status-badge").textContent = statusLabels[btSession.status] || btSession.status;
    bt$("bingo-host-status-badge").className = "bingo-host-status-badge status-" + btSession.status;

    var playPauseBtn = bt$("bingo-host-playpause-btn");
    if (playPauseBtn) {
      var playing = btSession.status === "playing";
      playPauseBtn.innerHTML = UTNIcons.svg(playing ? "pause" : "play") + (playing ? " Pause" : " Resume");
    }

    var speedSel = bt$("bingo-host-speed-select");
    if (speedSel && speedSel.value !== btSession.speed) speedSel.value = btSession.speed || "normal";

    liveCard.dataset.status = btSession.status || "";
    var callEl = bt$("bingo-host-current-call");
    callEl.textContent = btSession.currentCall ? bingoCallLabel(btSession.currentCall) : "—";
    if (btSession.currentCall !== btLastCallShown) {
      if (btLastCallShown !== null && btSession.currentCall && btMotionOk()) {
        callEl.classList.remove("bingo-call-pop");
        void callEl.offsetWidth;
        callEl.classList.add("bingo-call-pop");
        var panel = callEl.closest(".bingo-caller-panel");
        if (panel) {
          panel.classList.remove("bingo-call-flash");
          void panel.offsetWidth;
          panel.classList.add("bingo-call-flash");
          setTimeout(function () { panel.classList.remove("bingo-call-flash"); }, 1000);
        }
      }
      btLastCallShown = btSession.currentCall;
    }
    var history = (btSession.calledOrder || []).slice(-10).reverse();
    bt$("bingo-host-history").innerHTML = history.map(function (key, i) {
      var fresh = i === 0 && btLastHistoryTop !== null && key !== btLastHistoryTop && btMotionOk();
      return '<span class="bingo-chip' + (i === 0 ? " current" : "") + (fresh ? " fresh" : "") + '">' + escapeHtmlBt(bingoCallLabel(key)) + "</span>";
    }).join("");
    btLastHistoryTop = history.length ? history[0] : "";

    var winner = btRoundWinner();
    var bannerEl = bt$("bingo-host-winner-banner");
    if (winner) {
      bannerEl.hidden = false;
      bannerEl.innerHTML = UTNIcons.svg("trophy") + " <strong>" + escapeHtmlBt(winner.nombre || "Someone") + "</strong> completed a line";
    } else {
      bannerEl.hidden = true;
      bannerEl.innerHTML = "";
    }

    var list = Object.keys(btPlayers).map(function (uid) { return btPlayers[uid]; });
    list.sort(function (a, b) { return (a.nombre || "").localeCompare(b.nombre || ""); });
    var rosterEl = bt$("bingo-host-roster");
    var btSeen = btKnownPlayers || {};
    var btFirst = btKnownPlayers === null;
    rosterEl.innerHTML = list.length
      ? list.map(function (p) {
          var tBoard = p.board || [];
          var count = (p.marked || []).filter(function (m, i) { return m && tBoard[i] !== null; }).length;
          var total = tBoard.filter(function (k) { return k !== null; }).length || 25;
          var isNew = !btFirst && !btSeen[p.uid] && btMotionOk();
          return (
            '<div class="bingo-roster-row' + (p.wonAt ? " won" : "") + (isNew ? " joined" : "") + '">' +
            (UTNIcons.photo(p.photo)
              ? '<span class="bingo-avatar-badge has-photo">' + UTNIcons.photo(p.photo) + '</span>'
              : '<span class="bingo-avatar-badge" style="background:' + (p.avatarColor || "#0C4EB8") + '">' + UTNIcons.initials(p.nombre, p.avatarColor || "#0C4EB8") + '</span>') +
            '<span class="bingo-roster-main"><span class="bingo-roster-name">' + escapeHtmlBt(p.nombre || "Student") + '</span>' +
            '<i class="bingo-prog" aria-hidden="true"><b style="--r:' + Math.min(1, count / (total || 1)).toFixed(2) + '"></b></i></span>' +
            '<span class="bingo-chip-count">' + count + '/' + total + '</span>' +
            (p.wonAt ? '<span class="bingo-crown">' + UTNIcons.svg("trophy") + '</span>' : "") +
            '</div>'
          );
        }).join("")
      : '<p class="bingo-roster-empty">No students have joined yet.</p>';
    var btKnown = {};
    list.forEach(function (p) { btKnown[p.uid] = true; });
    btKnownPlayers = btKnown;
  }

  /* ============ SUSCRIPCIONES ============ */
  function btAddRoom(id) {
    var room = { id: id, session: null, players: {}, timer: null, deck: [], index: -1, unsubPlayers: null };
    room.unsubPlayers = btPlayersRef(id).onSnapshot(function (snap) {
      var next = {};
      snap.forEach(function (d) { var v = d.data(); v.uid = d.id; next[d.id] = v; });
      room.players = next;
      if (btActiveId === id) renderHostPanel();
    }, function () {});
    btRooms[id] = room;
    return room;
  }

  function btDropRoom(id) {
    var room = btRooms[id];
    if (!room) return;
    clearTimeout(room.timer);
    if (room.unsubPlayers) room.unsubPlayers();
    delete btRooms[id];
  }

  function teardownHostListeners() {
    if (btUnsubSessions) { btUnsubSessions(); btUnsubSessions = null; }
    Object.keys(btRooms).forEach(function (id) { btDropRoom(id); });
    btActiveId = null; btNewMode = false; btWantId = null;
  }

  function setupHostListeners() {
    teardownHostListeners();
    btUnsubSessions = db.collection("bingoSessions").onSnapshot(function (snap) {
      var live = {};
      snap.forEach(function (doc) {
        if (doc.id === "current") return; // sala unica de la version anterior: se ignora
        var data = doc.data();
        var isLive = (typeof bingoSessionIsLive === "function") ? bingoSessionIsLive(data) : data.status !== "ended";
        if (isLive) live[doc.id] = data;
      });
      Object.keys(btRooms).forEach(function (id) { if (!live[id]) btDropRoom(id); }); // cerradas
      Object.keys(live).forEach(function (id) {
        var room = btRooms[id] || btAddRoom(id);
        room.session = live[id];
      });
      if (btWantId && btRooms[btWantId]) { btActiveId = btWantId; btWantId = null; btNewMode = false; }
      if (!btRooms[btActiveId]) {
        var ids = Object.keys(btRooms);
        btActiveId = (!btNewMode && ids.length) ? ids[0] : null;
      }
      btFillGroupSelect();
      renderHostPanel();
    }, function () {});
  }

  /* ============ INIT (llamado por auth.js al iniciar sesion el profesor) ============ */
  function initBingoHostPanel() {
    initAdminTabs();
    loadGroupOptions();
    setupHostListeners();
  }
  window.__UTN_BINGO_HOST_INIT__ = initBingoHostPanel;

  /* ============ LISTENERS DE UI ============ */
  var openBtnEl = bt$("bingo-host-open-btn");
  if (openBtnEl) openBtnEl.addEventListener("click", function () {
    var sel = bt$("bingo-host-group-select");
    var grupo = sel && sel.value;
    if (!grupo) { setBtHint("First create or assign a group from the Students tab."); return; }
    var modeSel = bt$("bingo-host-mode-select");
    openRoomForGroup(grupo, modeSel ? modeSel.value : "mixed");
  });

  var refreshGroupsBtn = bt$("bingo-host-refresh-groups-btn");
  if (refreshGroupsBtn) refreshGroupsBtn.addEventListener("click", loadGroupOptions);

  var playPauseBtnEl = bt$("bingo-host-playpause-btn");
  if (playPauseBtnEl) playPauseBtnEl.addEventListener("click", function () {
    setPlaying(!(btSession && btSession.status === "playing"));
  });

  var callNowBtnEl = bt$("bingo-host-callnow-btn");
  if (callNowBtnEl) callNowBtnEl.addEventListener("click", function () {
    callNext();
    if (btSession && btSession.status === "playing") scheduleNextCall();
  });

  var speedSelEl = bt$("bingo-host-speed-select");
  if (speedSelEl) speedSelEl.addEventListener("change", function () { changeSpeed(speedSelEl.value); });

  var newRoundBtnEl = bt$("bingo-host-newround-btn");
  if (newRoundBtnEl) newRoundBtnEl.addEventListener("click", function () {
    if (confirm("Start a new round? Marked cards will be cleared, but students keep their avatars.")) newRound();
  });

  var closeRoomBtnEl = bt$("bingo-host-close-btn");
  if (closeRoomBtnEl) closeRoomBtnEl.addEventListener("click", function () {
    if (confirm("Close the Bingo room? Students will return to the waiting screen.")) closeRoom();
  });

  /* Pestanas de sala: cambiar de sala o abrir una nueva */
  var roomsWrapEl = bt$("bingo-host-rooms");
  if (roomsWrapEl) roomsWrapEl.addEventListener("click", function (e) {
    var btn = e.target.closest(".bingo-room-tab");
    if (!btn) return;
    var id = btn.dataset.room;
    btLastCallShown = null; btLastHistoryTop = null; btKnownPlayers = null; // reinicia las animaciones
    if (id === "__new__") { btNewMode = true; btActiveId = null; }
    else if (btRooms[id]) { btNewMode = false; btActiveId = id; }
    renderHostPanel();
  });
