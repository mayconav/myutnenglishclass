"use strict";
/* Perfil del estudiante (foto o iniciales) (app.js original: L388-L435) */
  /* ============ PROFILE ============ */
  /* ---- Foto de perfil ----
     pendingPhoto: undefined = sin cambios, null = quitar foto, string = foto nueva (data URL JPEG 192x192). */
  var pendingPhoto;
  var PHOTO_SIZE = 192;
  function currentPhoto() {
    if (pendingPhoto === null) return "";
    var v = pendingPhoto !== undefined ? pendingPhoto : state.profile.photo;
    return UTNIcons.photoOk(v) ? v : "";
  }
  function renderPhotoPreview() {
    var v = currentPhoto();
    var box = document.getElementById("photo-preview");
    box.innerHTML = v ? UTNIcons.photo(v) : UTNIcons.initials(document.getElementById("profile-name-input").value || state.profile.name);
    document.getElementById("photo-remove").hidden = !v;
    document.getElementById("photo-choose").textContent = v ? "Change photo" : "Choose photo";
  }
  function photoToDataUrl(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type)) { reject(new Error("type")); return; }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("read")); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error("decode")); };
        img.onload = function () {
          var side = Math.min(img.naturalWidth, img.naturalHeight);
          if (!side) { reject(new Error("decode")); return; }
          var sx = (img.naturalWidth - side) / 2, sy = (img.naturalHeight - side) / 2;
          var canvas = document.createElement("canvas");
          canvas.width = PHOTO_SIZE; canvas.height = PHOTO_SIZE;
          var ctx = canvas.getContext("2d");
          ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE);
          ctx.drawImage(img, sx, sy, side, side, 0, 0, PHOTO_SIZE, PHOTO_SIZE);
          var out = canvas.toDataURL("image/jpeg", 0.82);
          if (!UTNIcons.photoOk(out)) { reject(new Error("size")); return; }
          resolve(out);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  document.getElementById("photo-choose").addEventListener("click", function () {
    document.getElementById("photo-input").click();
  });
  document.getElementById("photo-input").addEventListener("change", function (e) {
    var file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    photoToDataUrl(file).then(function (url) {
      pendingPhoto = url;
      renderPhotoPreview();
    }).catch(function () {
      if (typeof showGenericToast === "function") showGenericToast("Could not use that image. Try a JPG or PNG photo.");
    });
  });
  document.getElementById("photo-remove").addEventListener("click", function () {
    pendingPhoto = null;
    renderPhotoPreview();
  });

  /* Solo la foto que elige el alumno; si aun no tiene, sus iniciales */
  function profileAvatarHtml() {
    return UTNIcons.photo(state.profile.photo) || UTNIcons.initials(state.profile.name);
  }
  document.getElementById("profile-name-input").addEventListener("input", function () {
    if (!currentPhoto()) renderPhotoPreview();
  });

  function paintProfileHero() {
    function text(sel) { var n = document.querySelector(sel); return n ? n.textContent : ""; }
    document.getElementById("pf-name").textContent = document.getElementById("profile-name-input").value || "UTN Student";
    document.getElementById("pf-rank").textContent = text("#xp-strip .rk-name") + " · " + text("#xp-strip .rk-lv");
    document.getElementById("pf-streak").textContent = text("#xps-streak") || "0";
    var out = document.getElementById("pf-xp"), end = parseInt(text("#xp-strip .rk-xp").replace(/\D/g, ""), 10) || 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { out.textContent = end; return; }
    var t0 = null;
    out.textContent = "0";
    requestAnimationFrame(function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min((t - t0) / 800, 1);
      out.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    });
  }
  document.getElementById("profile-name-input").addEventListener("input", function () {
    document.getElementById("pf-name").textContent = this.value || "UTN Student";
  });

  function openProfileModal() {
    document.getElementById("profile-name-input").value = state.profile.name;
    pendingPhoto = undefined;
    renderPhotoPreview();
    paintProfileHero();
    document.getElementById("profile-modal").hidden = false;
  }
  function closeProfileModal() { document.getElementById("profile-modal").hidden = true; }

  document.getElementById("profile-open").addEventListener("click", openProfileModal);
  document.getElementById("profile-cancel").addEventListener("click", closeProfileModal);
  document.getElementById("profile-save").addEventListener("click", function () {
    var name = document.getElementById("profile-name-input").value.trim();
    state.profile.name = name || "UTN Student";
    if (pendingPhoto === null) delete state.profile.photo;
    else if (pendingPhoto) state.profile.photo = pendingPhoto;
    pendingPhoto = undefined;
    saveProgress(state);
    if (typeof window.__UTN_BINGO_SET_PHOTO__ === "function") window.__UTN_BINGO_SET_PHOTO__();
    updateProfileUI();
    closeProfileModal();
  });
  document.getElementById("profile-modal").addEventListener("click", function (e) {
    if (e.target.id === "profile-modal") closeProfileModal();
  });

  function updateProfileUI() {
    document.getElementById("profile-chip-avatar").innerHTML = profileAvatarHtml();
    document.getElementById("bp-name").textContent = state.profile.name;
    document.getElementById("bp-avatar").innerHTML = profileAvatarHtml();
  }

