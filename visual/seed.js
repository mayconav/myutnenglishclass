"use strict";
/* Deja la app como la veria un alumno con progreso: A1 completo con sello, algo de A2, racha, XP, un test de
   Skill Tests y Testing TI A1 aprobado. Se ejecuta DENTRO de la pagina (page.evaluate) y tambien en jsdom
   (tests/app/visual-seed.test.js), por eso solo usa globales de la app y ningun cierre externo. */
module.exports = function seedStudent(theme) {
  var authed = document.getElementById("header-authed-actions");
  if (authed) authed.hidden = false;                      // auth.js lo hace al iniciar sesion
  if (typeof syncStudentClass === "function") syncStudentClass();   // activa body.is-student sin esperar al observador
  state.profile = { name: "Erick Maycon", avatar: "owl" };
  state.currentLevelIndex = 1;
  state.stamps = ["A1"];
  var done = [];
  LESSONS.A1.forEach(function (_, i) { done.push(lessonId("A1", i)); });
  done.push(lessonId("A2", 0), lessonId("A2", 1));
  state.completedLessons = done;
  state.skillsXP = 225;
  state.skillsStreak = 2;
  state.lastActiveDay = localDayKey();
  state.daily = { day: localDayKey(), done: ["lesson:a", "skill:reading:A1"], bonus: false };
  state.skillProgress = { reading: ["A1"], writing: ["A1"], speaking: [], letter: [] };
  state.tiTests = { A1: 6 };
  saveProgress(state);
  document.documentElement.setAttribute("data-theme", theme);
  if (typeof renderHomeDash === "function") renderHomeDash();
  if (typeof updateSkillsStatusbar === "function") updateSkillsStatusbar();
  if (typeof updateTiNav === "function") updateTiNav();
};
