"use strict";
/* Imagenes 3D de los verbos (Fluent Emoji, Microsoft, licencia MIT: ver img/verbs/LICENSE-FLUENT-EMOJI.txt).
   Un archivo WebP de 128 px por verbo en img/verbs/<infinitivo>.webp. Reemplazan al emoji de VERB_EMOJI
   en el Bingo, el Memorama, los crucigramas y el repaso de verbos.
   - verbArtSvg(base): devuelve el <img> del verbo (se conserva el nombre para no tocar a quien ya lo llama);
     devuelve "" si el verbo no tiene imagen y entonces cada juego muestra su emoji como respaldo.
   - verbIsConcrete(base): false para los verbos abstractos (be, have, get...). Esos llevan imagen, pero el
     Memorama en modo "Picture" no los usa, porque la imagen sola no da la respuesta.
   Para agregar un verbo: pon su .webp en img/verbs/ y anade su nombre a VERB_IMG_SET. */
var VERB_IMG_SET = "play watch walk talk listen clean cook wash help work study travel dance smile close open stop plan shop chat cry try carry worry love like live move arrive decide finish ask answer call change climb enjoy fix invite join laugh learn paint park pull push rain remember return save shout start turn use visit wait want go have do say get make know think see come take give find tell become leave feel put bring begin keep hold write stand hear let mean set meet run pay sit speak eat read grow lose send build understand draw break spend cut drive buy wear choose fall catch teach sell sing fly swim win throw be arise awake bear beat bend bet bind bite bleed blow breed broadcast burst cast cling cost creep deal dig drink feed fight flee fling forbid forget forgive freeze grind hang hide hit hurt kneel lay lead lend lie light mistake overcome overtake quit ride ring rise seek sew shake shed shine shoot show shrink shut sink sleep slide speed spin spit split spread spring steal stick sting stink strike swear sweep swing tear undo upset wake weave weep wind withdraw".split(" ");
var VERB_IMG_ABSTRACT = "be have do get let mean set put keep become begin bear bend bind cost deal lay lead mistake overcome spin split spread stick strike swear tear undo wind arise shed grind fling hang seek upset make take come tell".split(" ");
(function () {
  var s = {}, a = {};
  VERB_IMG_SET.forEach(function (b) { s[b] = 1; });
  VERB_IMG_ABSTRACT.forEach(function (b) { a[b] = 1; });
  VERB_IMG_SET = s; VERB_IMG_ABSTRACT = a;
})();

function verbArtSvg(base) {
  return VERB_IMG_SET[base]
    ? '<img class="verb-img" src="img/verbs/' + base + '.webp" alt="" width="128" height="128" decoding="async" draggable="false">'
    : "";
}

function verbIsConcrete(base) {
  return !VERB_IMG_ABSTRACT[base];
}
