(function () {
  "use strict";

  /* ============ HELPERS ============ */
  function $(id) { return document.getElementById(id); }
  function show(el) { el.hidden = false; }
  function hide(el) { el.hidden = true; }

  function defaultProgress(name) {
    return {
      currentLevelIndex: 0,
      completedLessons: [],
      stamps: [],
      profile: { name: name || "UTN Student", avatar: "owl" },
      congratsShown: false,
      tour: "pending" /* cuenta nueva: Skye le da el recorrido de bienvenida la primera vez */
    };
  }

  function normalizeEmail(v) { return (v || "").trim().toLowerCase(); }

  function emailDomainOk(email) {
    if (!ALLOWED_EMAIL_DOMAIN) return true;
    var domain = ALLOWED_EMAIL_DOMAIN.toLowerCase().replace(/^@/, "");
    var parts = normalizeEmail(email).split("@");
    return parts.length === 2 && parts[0].length > 0 && parts[1] === domain;
  }

  /* Matricula: exactamente 9 digitos (ej. 222241009). Debe coincidir con firestore.rules. */
  function studentIdOk(v) { return /^[0-9]{9}$/.test(v); }

  var registering = false;       // mientras se crea la cuenta, el listener de sesion no interviene
  var verifyMailSent = {};       // evita reenviar el correo de verificacion en cada intento

  /* ============ AUTH-GATE UI ============ */
  var gate = $("auth-gate");
  var gateError = $("auth-error");
  var gateConfigWarning = $("auth-config-warning");
  var loginForm = $("login-form");
  var registerForm = $("register-form");
  var tabLogin = $("auth-tab-login");
  var tabRegister = $("auth-tab-register");
  var isAuthedStudent = false;
  var suppressNextNullReset = false;

  if (!window.__UTN_FIREBASE_READY__) {
    show(gateConfigWarning);
  }

  function setGateError(msg) {
    if (!msg) { hide(gateError); gateError.textContent = ""; return; }
    gateError.textContent = msg;
    show(gateError);
  }

  function switchTab(which) {
    setGateError("");
    var isLogin = which === "login";
    tabLogin.classList.toggle("active", isLogin);
    tabRegister.classList.toggle("active", !isLogin);
    loginForm.hidden = !isLogin;
    registerForm.hidden = isLogin;
  }
  tabLogin.addEventListener("click", function () { switchTab("login"); });
  tabRegister.addEventListener("click", function () { switchTab("register"); });

  function openGate(tab) {
    switchTab(tab || "login");
    show(gate);
  }
  window.__UTN_OPEN_GATE__ = function (tab) { openGate(tab || "login"); };
  $("auth-open-btn").addEventListener("click", function () { openGate("login"); });
  $("auth-close").addEventListener("click", function () { hide(gate); });
  gate.addEventListener("click", function (e) { if (e.target === gate) hide(gate); });

  /* ============ ALL SECTIONS ARE PUBLIC ============
     Anyone can browse and view Home, Levels, Lesson, Skills,
     Progress, Support Material, and Grammar without logging in or registering.
     js/app.js is always loaded and controls full navigation (for
     guests it uses localStorage under the "local" key; for students,
     under their UID). The only thing that still requires an account is SOLVING
     or SUBMITTING an activity (quiz, skill exercise, certificate):
     see the "ACTIVITY GATE" block below. */

  /* ============ ACTIVITY GATE (solve/submit) ============
     Intercepts in the capture phase -before app.js's own handlers
     run- any click on a control that "solves" an
     activity. If there is no student session, it cancels the click and opens
     login/register instead of processing the answer. Navigation between
     sections is NOT affected: only the solving action is blocked. */
  var ACTIVITY_SELECTORS = [
    ".quiz-option",          // multiple-choice option (lesson and reading)
    ".fill-check",           // check fill-in-the-blank answer
    ".match-item",           // matching exercise
    "#quiz-next-btn",        // stamp progress and continue
    "#builder-check",        // check sentence (writing)
    ".speak-btn.record",     // practice pronunciation (speaking)
    "#speaking-finish",      // stamp speaking skill
    "#letter-check",         // check letter
    "#certificate-btn"       // download certificate
  ].join(", ");

  document.addEventListener("click", function (e) {
    if (isAuthedStudent) return;
    var target = e.target.closest(ACTIVITY_SELECTORS);
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();
    if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
    openGate("login");
    setGateError("Log in or sign up to complete this activity.");
  }, true);

  function friendlyAuthError(err) {
    var code = err && err.code;
    var map = {
      "auth/invalid-email": "The email format is not valid.",
      "auth/user-not-found": "No account exists with that email.",
      "auth/wrong-password": "Incorrect password.",
      "auth/invalid-credential": "Incorrect email or password.",
      "auth/email-already-in-use": "An account with that email already exists.",
      "auth/weak-password": "The password must be at least 6 characters long.",
      "auth/too-many-requests": "Too many attempts. Wait a moment and try again."
    };
    return (map[code]) || "An error occurred. Please try again.";
  }

  /* ============ SHOW/HIDE PASSWORD ============ */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".password-toggle");
    if (!btn) return;
    var input = $(btn.dataset.target);
    if (!input) return;
    var showing = input.type === "text";
    input.type = showing ? "password" : "text";
    btn.innerHTML = UTNIcons.svg(showing ? "eye" : "eye-off");
    btn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
  });

  /* ============ LOGIN ============ */
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    setGateError("");
    if (!window.__UTN_FIREBASE_READY__) { show(gateConfigWarning); return; }
    var email = normalizeEmail($("login-email").value);
    var pass = $("login-password").value;
    if (!email || !pass) { setGateError("Fill in email and password."); return; }

    var btn = $("login-submit");
    btn.disabled = true; btn.textContent = "Logging in…";

    auth.signInWithEmailAndPassword(email, pass)
      .catch(function (err) {
        setGateError(friendlyAuthError(err));
      })
      .finally(function () {
        btn.disabled = false; btn.textContent = "Log In";
      });
  });

  $("forgot-password").addEventListener("click", function (e) {
    e.preventDefault();
    var email = normalizeEmail($("login-email").value);
    if (!email) { setGateError("Enter your email above and press 'Forgot my password' again."); return; }
    auth.sendPasswordResetEmail(email)
      .then(function () { setGateError("We sent you an email to reset your password."); })
      .catch(function (err) { setGateError(friendlyAuthError(err)); });
  });

  /* ============ REGISTRATION (students only) ============ */
  registerForm.addEventListener("submit", function (e) {
    e.preventDefault();
    setGateError("");
    if (!window.__UTN_FIREBASE_READY__) { show(gateConfigWarning); return; }
    var name = $("reg-nombre").value.trim();
    var email = normalizeEmail($("reg-email").value);
    var studentId = $("reg-boleta").value.trim();
    var pass = $("reg-password").value;
    var pass2 = $("reg-password2").value;

    if (!name || !email || !studentId || !pass) { setGateError("Fill in all fields."); return; }
    if (pass.length < 6) { setGateError("The password must be at least 6 characters long."); return; }
    if (pass !== pass2) { setGateError("Passwords do not match."); return; }
    if (normalizeEmail(email) === normalizeEmail(ADMIN_EMAIL)) { setGateError("That email is reserved for the administrator."); return; }
    if (!emailDomainOk(email)) { setGateError("Use your institutional email (@" + ALLOWED_EMAIL_DOMAIN + ")."); return; }
    if (!studentIdOk(studentId)) { setGateError("Student ID must be exactly 9 digits, for example 222241009."); return; }

    var btn = $("register-submit");
    btn.disabled = true; btn.textContent = "Creating account…";

    var createdUser = null;
    registering = true;
    auth.createUserWithEmailAndPassword(email, pass)
      .then(function (cred) {
        createdUser = cred.user;
        return db.collection("students").doc(cred.user.uid).set({
          nombre: name,
          correo: email,
          boleta: studentId,
          grupo: "",
          disabled: false,
          createdAt: firebase.firestore.FieldValue.serverTimestamp(),
          updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
          progress: defaultProgress(name)
        });
      })
      .then(function () {
        return createdUser.sendEmailVerification();
      })
      .then(function () {
        verifyMailSent[createdUser.uid] = true;
        suppressNextNullReset = true;
        return auth.signOut();
      })
      .then(function () {
        switchTab("login");
        $("login-email").value = email;
        setGateError("Account created. We sent a verification link to " + email + ". Open it (check your spam folder too) and then log in.");
      })
      .catch(function (err) {
        suppressNextNullReset = false;
        if (createdUser) { createdUser.delete().catch(function () {}); } // para que pueda intentarlo de nuevo
        setGateError(friendlyAuthError(err));
      })
      .finally(function () {
        registering = false;
        btn.disabled = false; btn.textContent = "Create Account";
      });
  });

  /* ============ LOGOUT ============ */
  function wireLogout(id) {
    var btn = $(id);
    if (btn) btn.addEventListener("click", function () {
      auth.signOut().finally(function () { location.reload(); });
    });
  }
  wireLogout("logout-btn");
  wireLogout("admin-logout-btn");

  /* ============ PROGRESS SYNC (student) ============ */
  var syncTimer = null;
  function makeSync(uid) {
    return function (progress) {
      clearTimeout(syncTimer);
      syncTimer = setTimeout(function () {
        db.collection("students").doc(uid).update({
          progress: progress,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }).catch(function () { /* will retry on the next change */ });
      }, 800);
    };
  }

  /* Nombre corto para el encabezado: primer nombre + primer apellido. El registro guarda un solo campo, asi que se
     supone el orden comun en Mexico: 2 palabras = nombre y apellido; 3 = un nombre y dos apellidos; 4 o mas = dos
     nombres y dos apellidos. Las particulas (de, del, la, los, san...) se pegan a la palabra que sigue. */
  function shortName(full) {
    var raw = String(full || "").replace(/\s+/g, " ").trim();
    if (!raw) return "";
    var parts = raw.split(" "), words = [], carry = "";
    for (var i = 0; i < parts.length; i++) {
      var w = parts[i];
      if (/^(de|del|la|las|los|y|san|santa|van|von)$/i.test(w) && i < parts.length - 1) { carry += w + " "; continue; }
      words.push(carry + w); carry = "";
    }
    if (words.length <= 2) return words.join(" ");
    return words[0] + " " + (words.length === 3 ? words[1] : words[2]);
  }

  function startStudentSession(uid, data) {
    isAuthedStudent = true;
    hide(gate);
    hide($("admin-shell"));
    show($("app-header"));
    show($("main"));
    show($("header-authed-actions"));
    hide($("auth-open-btn"));
    var navName = $("nav-student-name");
    navName.textContent = shortName(data.nombre) || "UTN Student";
    navName.title = data.nombre || "";   /* el nombre completo se ve al pasar el cursor */

    if (typeof window.__UTN_BINGO_SET_STUDENT__ === "function") window.__UTN_BINGO_SET_STUDENT__(uid, data);
    /* Tareas del profesor: se guarda el contexto por si assignments.js aun no termino de cargar */
    window.__UTN_STUDENT_CTX__ = { uid: uid, data: data };
    if (typeof window.__UTN_ASSIGN_SET_STUDENT__ === "function") window.__UTN_ASSIGN_SET_STUDENT__(uid, data);

    if (window.__UTN_UID__ === uid) return; // this student's state was already loaded

    window.__UTN_UID__ = uid;
    window.__UTN_SYNC__ = makeSync(uid);
    try {
      localStorage.setItem("myutn_progress_v2_" + uid, JSON.stringify(data.progress || defaultProgress(data.nombre)));
    } catch (e) {}
    /* app.js is already loaded (it served the content as a guest). We ask it
       to reread progress, now under the real student's key. */
    if (typeof window.__UTN_APP_RELOAD__ === "function") window.__UTN_APP_RELOAD__();
  }

  function resetToGuestUI() {
    isAuthedStudent = false;
    hide($("header-authed-actions"));
    show($("auth-open-btn"));
    hide($("admin-shell"));
    show($("app-header"));
    show($("main"));
    if (typeof window.__UTN_BINGO_SET_STUDENT__ === "function") window.__UTN_BINGO_SET_STUDENT__(null, null);
    window.__UTN_STUDENT_CTX__ = null;
    if (typeof window.__UTN_ASSIGN_SET_STUDENT__ === "function") window.__UTN_ASSIGN_SET_STUDENT__(null, null);
  }

  /* ============ SESSION ============ */
  auth.onAuthStateChanged(function (user) {
    if (registering) return;
    if (suppressNextNullReset && !user) { suppressNextNullReset = false; return; }

    if (!user) {
      resetToGuestUI();
      return;
    }

    if (normalizeEmail(user.email) === normalizeEmail(ADMIN_EMAIL)) {
      isAuthedStudent = false;
      hide(gate);
      hide($("header-authed-actions"));
      show($("auth-open-btn"));
      hide($("app-header"));
      hide($("main"));
      show($("admin-shell"));
      $("admin-name").textContent = user.email;
      initAdminPanel();
      if (typeof window.__UTN_BINGO_HOST_INIT__ === "function") window.__UTN_BINGO_HOST_INIT__();
      return;
    }

    /* Un alumno solo entra con el correo verificado (demuestra que el correo institucional es suyo). */
    if (!user.emailVerified) {
      var needsMail = !verifyMailSent[user.uid];
      verifyMailSent[user.uid] = true;
      var notice = "Verify your email first. " + (needsMail ? "We sent a verification link to " + user.email + ". " : "Use the link we sent to " + user.email + ". ") + "Check your spam folder, open the link, and then log in again.";
      var sendMail = needsMail ? user.sendEmailVerification().catch(function () {}) : Promise.resolve();
      sendMail.then(function () {
        switchTab("login");
        setGateError(notice);
        show(gate);
        suppressNextNullReset = true;
        auth.signOut();
      });
      return;
    }

    db.collection("students").doc(user.uid).get().then(function (doc) {
      if (!doc.exists) {
        setGateError("We could not find your student record. Contact your teacher.");
        show(gate);
        suppressNextNullReset = true;
        auth.signOut();
        return;
      }
      var data = doc.data();
      if (data.disabled) {
        setGateError("Your account was disabled by the teacher. Contact your teacher.");
        show(gate);
        suppressNextNullReset = true;
        auth.signOut();
        return;
      }
      startStudentSession(user.uid, data);
    }).catch(function () {
      setGateError("We could not verify your account. Check your connection and try again.");
      show(gate);
      suppressNextNullReset = true;
      auth.signOut();
    });
  });

  /* ============ ADMIN PANEL ============ */
  var LEVEL_CODES = ["A1", "A2", "B1", "B2", "C1", "C2"];
  var allStudents = [];

  function fmtDate(ts) {
    if (!ts || !ts.toDate) return "—";
    return ts.toDate().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  }

  /* ---- Ultima actividad del alumno ----
     Se toma la fecha mas reciente entre updatedAt (se escribe cuando el alumno guarda su
     progreso; los cambios del profesor, como asignar grupo, no lo modifican) y lastActiveDay. */
  var DAY_MS = 86400000, INACTIVE_DAYS = 7;
  function lastActivityMs(d) {
    var best = (d.updatedAt && d.updatedAt.toMillis) ? d.updatedAt.toMillis() : 0;
    var day = d.progress && d.progress.lastActiveDay;
    if (typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day)) {
      var p = day.split("-");
      var t = new Date(+p[0], +p[1] - 1, +p[2]).getTime();
      if (t > best) best = t;
    }
    return best;
  }
  function lastActiveLabel(ms) {
    if (!ms) return "—";
    var days = Math.floor((Date.now() - ms) / DAY_MS);
    if (days <= 0) return "Today";
    if (days === 1) return "Yesterday";
    return days + " days ago";
  }
  function isInactive(d) {
    var ms = lastActivityMs(d);
    return !ms || (Date.now() - ms) > INACTIVE_DAYS * DAY_MS;
  }

  function stampPips(n) {
    var h = "";
    for (var i = 0; i < 6; i++) h += i < n ? '<i class="on"></i>' : "<i></i>";
    return h;
  }
  function activityClass(d) {
    var ms = lastActivityMs(d);
    if (!ms || (Date.now() - ms) > INACTIVE_DAYS * DAY_MS) return "off";
    return (Date.now() - ms) > 2 * DAY_MS ? "mid" : "ok";
  }

  var ROW_ICONS = {
    view: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    off: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5.6 5.6l12.8 12.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    on: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 12.5l3 3 5-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  function rowBtn(action, label, icon, extra) {
    return '<button type="button" class="btn-mini ico-btn' + (extra || "") + '" data-action="' + action + '" title="' + label + '" aria-label="' + label + '">' + icon + "<span>" + label + "</span></button>";
  }
  function studentRowHtml(id, d) {
    var progress = d.progress || {};
    var level = LEVEL_CODES[progress.currentLevelIndex || 0] || "A1";
    var stamps = (progress.stamps || []).length;
    var act = activityClass(d);
    var who = escapeHtml(d.nombre || "the student");
    return (
      '<tr data-id="' + id + '" class="st-' + act + (d.disabled ? " is-disabled" : "") + '">' +
      '<td data-label="Student"><div class="st-cell"><span class="st-avatar" aria-hidden="true">' + studentAvatarHtml(d) + "</span>" +
        '<div class="st-who"><b class="st-name">' + (d.disabled ? '<span class="admin-badge disabled">Disabled</span> ' : "") + escapeHtml(d.nombre || "") + "</b>" +
        '<span class="st-mail">' + escapeHtml(d.correo || "") + "</span>" +
        (d.boleta ? '<span class="st-id">ID ' + escapeHtml(d.boleta) + "</span>" : "") + "</div></div></td>" +
      '<td data-label="Group"><select class="group-select" data-id="' + id + '" aria-label="Group for ' + who + '">' + groupOptionsHtml(d.grupo || "") + "</select></td>" +
      '<td data-label="Level"><span class="lvl-chip" data-lv="' + level + '">' + level + "</span></td>" +
      '<td data-label="Progress"><span class="stamp-count">' + stamps + '/6</span><span class="stamp-pips" aria-hidden="true">' + stampPips(stamps) + '</span><small class="admin-sub">' +
        ((progress.completedLessons || []).length) + " lessons · " + (progress.skillsXP || 0) + " XP</small></td>" +
      '<td data-label="Last active" title="Registered ' + escapeHtml(fmtDate(d.createdAt)) + '"><span class="la-dot ' + act + '" aria-hidden="true"></span>' + lastActiveLabel(lastActivityMs(d)) + "</td>" +
      '<td class="admin-actions">' +
        rowBtn("view", "View", ROW_ICONS.view) + rowBtn("edit", "Group", ROW_ICONS.edit) +
        rowBtn("toggle", d.disabled ? "Enable" : "Disable", d.disabled ? ROW_ICONS.on : ROW_ICONS.off, d.disabled ? "" : " btn-mini-danger") +
      "</td></tr>"
    );
  }

  function collectGroups() {
    var set = {};
    allStudents.forEach(function (s) {
      var g = (s.data.grupo || "").trim();
      if (g) set[g] = true;
    });
    return Object.keys(set).sort();
  }

  function groupOptionsHtml(selected) {
    var groups = collectGroups();
    var html = '<option value=""' + (selected ? "" : " selected") + '>Unassigned</option>';
    groups.forEach(function (g) {
      html += '<option value="' + escapeHtml(g) + '"' + (g === selected ? " selected" : "") + '>' + escapeHtml(g) + "</option>";
    });
    html += '<option value="__new__">+ New group…</option>';
    return html;
  }

  function refreshGroupFilterOptions() {
    var sel = $("admin-group-filter");
    if (!sel) return;
    var current = sel.value;
    var groups = collectGroups();
    var html = '<option value="">All groups</option><option value="__none__">Unassigned</option>';
    groups.forEach(function (g) {
      html += '<option value="' + escapeHtml(g) + '">' + escapeHtml(g) + "</option>";
    });
    sel.innerHTML = html;
    var stillExists = false;
    for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === current) stillExists = true;
    sel.value = stillExists ? current : "";
  }

  function renderAdminStats(list) {
    var wrap = $("admin-stats");
    if (!wrap) return;
    var total = list.length;
    var activos = list.filter(function (s) { return !s.data.disabled; }).length;
    var inactivos = list.filter(function (s) { return !s.data.disabled && isInactive(s.data); }).length;
    var grupos = collectGroups().length;
    function card(icon, n, label, ratio, note) {
      return '<div class="admin-stat-card"><span class="asc-ico" aria-hidden="true">' + icon + '</span><span class="admin-stat-num">' + n + '</span><span class="admin-stat-label">' + label + '</span>' +
        '<span class="asc-note">' + note + '</span>' +
        '<i class="asc-meter" aria-hidden="true"><b style="--r:' + ratio.toFixed(2) + '"></b></i></div>';
    }
    function pct(n) { return Math.round((n / (total || 1)) * 100) + "% of the class"; }
    var base = total || 1;
    wrap.innerHTML =
      card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/></svg>', total, "Students", total ? 1 : 0, "Registered in total") +
      card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>', activos, "Active", activos / base, pct(activos)) +
      card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>', inactivos, "Inactive (7+ days)", inactivos / base, inactivos ? "Worth a nudge" : "Everyone is flying") +
      card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/></svg>', grupos, "Groups Assigned", grupos ? 1 : 0, grupos === 1 ? "1 morning shift" : grupos + " morning shifts");
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  function renderStudentTable(list) {
    var tbody = $("admin-table-body");
    var count = $("admin-count");
    if (count) count.textContent = allStudents.length ? "Showing " + list.length + " of " + allStudents.length + " student" + (allStudents.length === 1 ? "" : "s") : "";
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="admin-empty">' + (allStudents.length ? "No students match these filters." : "No students registered yet.") + "</td></tr>";
      return;
    }
    tbody.innerHTML = list.map(function (s) { return studentRowHtml(s.id, s.data); }).join("");
  }

  function refreshStudents() {
    var tbody = $("admin-table-body");
    tbody.innerHTML = '<tr><td colspan="6" class="admin-empty">Loading…</td></tr>';
    db.collection("students").orderBy("nombre").get().then(function (snap) {
      allStudents = [];
      snap.forEach(function (doc) { allStudents.push({ id: doc.id, data: doc.data() }); });
      renderAdminStats(allStudents);
      refreshGroupFilterOptions();
      applyFilter();
      if (window.__UTN_INSIGHTS__) window.__UTN_INSIGHTS__.setStudents(allStudents, { lastActivityMs: lastActivityMs });
    }).catch(function () {
      tbody.innerHTML = '<tr><td colspan="6" class="admin-empty">Could not load the list. Check your Firestore rules.</td></tr>';
    });
  }

  function getFilteredStudents() {
    var q = normalizeEmail($("admin-search").value);
    var groupFilterEl = $("admin-group-filter");
    var groupFilter = groupFilterEl ? groupFilterEl.value : "";
    var activityEl = $("admin-activity-filter");
    var activityFilter = activityEl ? activityEl.value : "";
    return allStudents.filter(function (s) {
      var d = s.data;
      var matchesQuery = !q || (
        (d.nombre || "").toLowerCase().indexOf(q) !== -1 ||
        (d.correo || "").toLowerCase().indexOf(q) !== -1 ||
        (d.boleta || "").toLowerCase().indexOf(q) !== -1
      );
      var matchesGroup = true;
      if (groupFilter === "__none__") matchesGroup = !((d.grupo || "").trim());
      else if (groupFilter) matchesGroup = (d.grupo || "") === groupFilter;
      var matchesActivity = true;
      if (activityFilter === "inactive") matchesActivity = !d.disabled && isInactive(d);
      else if (activityFilter === "recent") matchesActivity = !isInactive(d);
      return matchesQuery && matchesGroup && matchesActivity;
    });
  }

  function applyFilter() {
    renderStudentTable(getFilteredStudents());
  }

  /* ---- Exportar la lista (la que se ve con los filtros actuales) a CSV ---- */
  function csvCell(v) {
    var s = String(v == null ? "" : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // evita que Excel interprete texto como formula
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function isoDay(ms) {
    if (!ms) return "";
    var dt = new Date(ms), m = dt.getMonth() + 1, dd = dt.getDate();
    return dt.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (dd < 10 ? "0" : "") + dd;
  }
  function exportStudentsCsv() {
    var rows = getFilteredStudents();
    if (!rows.length) { alert("There are no students to export."); return; }
    var lines = [["Name", "Email", "Student ID", "Group", "Level", "Stamps (of 6)", "Lessons completed",
      "Skills XP", "Streak (days)", "Registered", "Last active", "Status"]];
    rows.forEach(function (s) {
      var d = s.data, p = d.progress || {};
      lines.push([
        d.nombre || "", d.correo || "", d.boleta || "", d.grupo || "",
        LEVEL_CODES[p.currentLevelIndex || 0] || "A1", (p.stamps || []).length, (p.completedLessons || []).length,
        p.skillsXP || 0, p.skillsStreak || 0,
        isoDay(d.createdAt && d.createdAt.toMillis ? d.createdAt.toMillis() : 0), isoDay(lastActivityMs(d)),
        d.disabled ? "Disabled" : (isInactive(d) ? "Inactive" : "Active")
      ]);
    });
    var csv = "\uFEFF" + lines.map(function (r) { return r.map(csvCell).join(","); }).join("\r\n");
    var url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    var a = document.createElement("a");
    a.href = url; a.download = "students-" + isoDay(Date.now()) + ".csv";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  var searchInput = $("admin-search");
  if (searchInput) searchInput.addEventListener("input", applyFilter);
  var groupFilterSelect = $("admin-group-filter");
  if (groupFilterSelect) groupFilterSelect.addEventListener("change", applyFilter);
  var activityFilterSelect = $("admin-activity-filter");
  if (activityFilterSelect) activityFilterSelect.addEventListener("change", applyFilter);
  var exportCsvBtn = $("admin-export-csv");
  if (exportCsvBtn) exportCsvBtn.addEventListener("click", exportStudentsCsv);

  function findStudent(id) {
    for (var i = 0; i < allStudents.length; i++) if (allStudents[i].id === id) return allStudents[i];
    return null;
  }

  /* --- Ventanas de ver y editar alumno (estilo del panel del maestro; estilos en admin-pro.css) --- */
  /* Foto de perfil del alumno (progress.profile.photo) o, si no la tiene, sus iniciales. */
  function studentAvatarHtml(d) {
    var pr = (d.progress && d.progress.profile) || {};
    if (window.UTNIcons) {
      var ph = UTNIcons.photo(pr.photo);
      return ph || UTNIcons.initials(d.nombre);
    }
    return escapeHtml(String(d.nombre || "?").charAt(0).toUpperCase());
  }
  function metricHtml(label, value, extra) {
    return '<div class="am-metric"><span class="am-metric-label">' + label + '</span><b class="am-metric-val">' + value + "</b>" + (extra || "") + "</div>";
  }
  function studentViewHtml(d) {
    var p = d.progress || {};
    var level = LEVEL_CODES[p.currentLevelIndex || 0] || "A1";
    var stamps = p.stamps || [];
    var cert = stamps.length === 6;
    var act = activityClass(d);
    var actText = { ok: "Active", mid: "Slowing down", off: "Inactive" }[act];
    var chips =
      '<span class="lvl-chip" data-lv="' + level + '">' + level + "</span>" +
      '<span class="am-chip">' + escapeHtml(d.grupo || "Unassigned") + "</span>" +
      (d.disabled ? '<span class="admin-badge disabled">Disabled</span>' : '<span class="am-chip"><i class="la-dot ' + (act === "off" ? "" : act) + '"></i>' + actText + "</span>");
    return (
      '<div class="am-chips">' + chips + "</div>" +
      '<div class="am-grid">' +
        metricHtml("Stamps", stamps.length + " <small>of 6</small>", '<span class="stamp-pips">' + stampPips(stamps.length) + "</span>") +
        metricHtml("Lessons completed", (p.completedLessons || []).length) +
        metricHtml("Skills XP", p.skillsXP || 0) +
        metricHtml("Streak", (p.skillsStreak || 0) + " <small>days</small>") +
      "</div>" +
      '<dl class="am-list">' +
        "<div><dt>Student ID</dt><dd>" + escapeHtml(d.boleta || "—") + "</dd></div>" +
        "<div><dt>Last active</dt><dd>" + lastActiveLabel(lastActivityMs(d)) + "</dd></div>" +
        "<div><dt>Registered</dt><dd>" + fmtDate(d.createdAt) + "</dd></div>" +
        "<div><dt>Stamps earned</dt><dd>" + escapeHtml(stamps.join(", ") || "none") + "</dd></div>" +
      "</dl>" +
      '<div class="am-cert' + (cert ? " on" : "") + '"><span aria-hidden="true">' + (cert ? "🎓" : "✈️") + "</span>" +
        "<span>" + (cert ? "<b>Certificate available</b> · all 6 stamps collected" : "<b>Certificate not yet</b> · " + (6 - stamps.length) + " stamp" + (6 - stamps.length === 1 ? "" : "s") + " to go") + "</span></div>"
    );
  }

  /* --- View progress --- */
  var viewModal = $("admin-view-modal");
  function closeViewModal() { hide(viewModal); }
  function openViewModal(id) {
    var s = findStudent(id);
    if (!s) return;
    var d = s.data;
    $("admin-view-title").textContent = d.nombre || "Student";
    $("admin-view-avatar").innerHTML = studentAvatarHtml(d);
    $("admin-view-sub").textContent = d.correo || "";
    $("admin-view-body").innerHTML = studentViewHtml(d);
    show(viewModal);
    $("admin-view-close").focus();
  }
  $("admin-view-close").addEventListener("click", closeViewModal);
  $("admin-view-x").addEventListener("click", closeViewModal);
  viewModal.addEventListener("click", function (e) { if (e.target === viewModal) closeViewModal(); });

  /* --- Edit --- */
  var editModal = $("admin-edit-modal");
  var editingId = null;
  function closeEditModal() { hide(editModal); }
  function openEditModal(id) {
    var s = findStudent(id);
    if (!s) return;
    editingId = id;
    $("admin-edit-title").textContent = s.data.nombre || "Student";
    $("edit-avatar").innerHTML = studentAvatarHtml(s.data);
    $("edit-nombre").value = s.data.nombre || "";
    $("edit-boleta").value = s.data.boleta || "";
    $("edit-grupo").value = s.data.grupo || "";
    $("edit-correo-display").textContent = s.data.correo || "";
    $("edit-grupo-list").innerHTML = collectGroups().map(function (g) { return '<option value="' + escapeHtml(g) + '"></option>'; }).join("");
    show(editModal);
    $("edit-grupo").focus();
  }
  $("admin-edit-cancel").addEventListener("click", closeEditModal);
  $("admin-edit-x").addEventListener("click", closeEditModal);
  editModal.addEventListener("click", function (e) { if (e.target === editModal) { closeEditModal(); } });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!viewModal.hidden) closeViewModal();
    else if (!editModal.hidden) closeEditModal();
  });
  /* El nombre, la matricula y el correo son datos del registro: desde aqui solo se cambia el grupo. */
  $("admin-edit-save").addEventListener("click", function () {
    if (!editingId) return;
    var btn = $("admin-edit-save");
    btn.disabled = true; btn.textContent = "Saving…";
    db.collection("students").doc(editingId).update({ grupo: $("edit-grupo").value.trim() }).then(function () {
      btn.textContent = "Save group"; btn.disabled = false;
      closeEditModal();
      refreshStudents();
    }, function () {
      btn.textContent = "Save group"; btn.disabled = false;
      alert("Couldn't save the group. Check your connection and try again.");
    });
  });

  /* --- Disable --- */
  /* Student accounts are never deleted, either from this panel or from
     anywhere else. The only action available to restrict a student's
     access is disabling their account (see toggleDisabled). */
  function toggleDisabled(id) {
    var s = findStudent(id);
    if (!s) return;
    db.collection("students").doc(id).update({ disabled: !s.data.disabled }).then(refreshStudents);
  }

  $("admin-table-body").addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-action]");
    if (!btn) return;
    var id = btn.closest("tr").dataset.id;
    var action = btn.dataset.action;
    if (action === "view") openViewModal(id);
    else if (action === "edit") openEditModal(id);
    else if (action === "toggle") toggleDisabled(id);
  });

  $("admin-table-body").addEventListener("change", function (e) {
    var sel = e.target.closest("select.group-select");
    if (!sel) return;
    var id = sel.dataset.id;
    var s = findStudent(id);
    var val = sel.value;
    if (val === "__new__") {
      var nuevo = prompt("Enter the new group's name (e.g. IDS-501):");
      if (!nuevo || !nuevo.trim()) { sel.value = (s && s.data.grupo) || ""; return; }
      val = nuevo.trim();
    }
    db.collection("students").doc(id).update({ grupo: val }).then(refreshStudents);
  });

  function initAdminPanel() {
    window.__UTN_ADMIN_REFRESH__ = refreshStudents; // lo usa el boton "Refresh data" de Insights
    refreshStudents();
  }
})();
