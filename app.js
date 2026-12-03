'use strict';

/* Compatibilidad: Safari/iOS anteriores a la 14 no tienen replaceChildren */
if (!Element.prototype.replaceChildren) {
  Element.prototype.replaceChildren = function () {
    while (this.firstChild) this.removeChild(this.firstChild);
    this.append.apply(this, arguments);
  };
}

/* =========================================================
   Cuidamos nuestro cuerpo · WebQuest (prototipo)
   Todo en JS puro, sin dependencias ni conexión a internet.
   Orden del archivo: utilidades → progreso → juegos → páginas → arranque
   ========================================================= */

/* ---------- Utilidades ---------- */
function $(sel, root) { return (root || document).querySelector(sel); }

function h(tag, attrs) {
  const el = document.createElement(tag);
  const a = attrs || {};
  Object.keys(a).forEach(function (k) {
    const v = a[k];
    if (v === false || v === null || v === undefined) return;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  });
  const kids = Array.prototype.slice.call(arguments, 2);
  kids.forEach(function add(kid) {
    if (Array.isArray(kid)) { kid.forEach(add); return; }
    if (kid === null || kid === undefined || kid === false) return;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  });
  return el;
}

function shuffle(arr) {
  const b = arr.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = b[i]; b[i] = b[j]; b[j] = t;
  }
  return b;
}

function shake(el) {
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

function starsText(n) {
  return '★'.repeat(n) + '☆'.repeat(3 - n);
}

function starsFromRatio(score, max) {
  const r = max ? score / max : 0;
  if (r >= 0.9) return 3;
  if (r >= 0.6) return 2;
  return 1;
}

/* ---------- Progreso (localStorage con protección) ---------- */
const STORAGE_KEY = 'cuerpoWQ.v2';
let progress = { stars: {} };

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && p.stars && typeof p.stars === 'object') progress = p;
    }
  } catch (e) { /* sin almacenamiento: el juego funciona igualmente */ }
}

function saveProgress() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch (e) { /* nada */ }
}

function totalStars() {
  return Object.keys(progress.stars).reduce(function (s, k) { return s + (progress.stars[k] || 0); }, 0);
}

function updateScore() {
  const el = $('#score');
  if (el) el.textContent = '⭐ ' + totalStars() + '/' + MAX_STARS;
}

/* ---------- Emojis → dibujos 3D (Fluent Emoji, MIT). El mapa está en emoji-map.js ---------- */
const EMOJI_RE = (function () {
  const keys = Object.keys(EMOJI_IMG)
    .sort(function (x, y) { return y.length - x.length; })
    .map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
  return new RegExp('(' + keys.join('|') + ')\\uFE0F?', 'g');
})();

function emojiImages(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  const nodes = [];
  let n;
  while ((n = walker.nextNode())) {
    const tag = n.parentNode && n.parentNode.nodeName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TITLE') continue;
    EMOJI_RE.lastIndex = 0;
    if (EMOJI_RE.test(n.nodeValue)) nodes.push(n);
  }
  nodes.forEach(function (node) {
    const text = node.nodeValue;
    const frag = document.createDocumentFragment();
    let last = 0;
    EMOJI_RE.lastIndex = 0;
    let m;
    while ((m = EMOJI_RE.exec(text))) {
      if (m.index > last) frag.append(document.createTextNode(text.slice(last, m.index)));
      const img = document.createElement('img');
      img.className = 'emo';
      img.src = 'img/' + EMOJI_IMG[m[1]];
      img.alt = '';
      img.decoding = 'async';
      frag.append(img);
      last = m.index + m[0].length;
    }
    if (last < text.length) frag.append(document.createTextNode(text.slice(last)));
    node.parentNode.replaceChild(frag, node);
  });
}

let emojiObserver = null;
function startEmojiImages() {
  emojiImages(document.body);
  emojiObserver = new MutationObserver(function () {
    emojiObserver.disconnect();
    emojiImages(document.body);
    emojiObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
  });
  emojiObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
}

/* ---------- Ajustes: tamaño de letra, menos movimiento, pantalla completa ---------- */
const SETTINGS_KEY = 'cuerpoWQ.ajustes.v1';
const settings = { size: 'normal', motion: false, sound: true };

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return;
    const p = JSON.parse(raw);
    if (p && ['normal', 'big', 'xl'].indexOf(p.size) >= 0) settings.size = p.size;
    settings.motion = !!(p && p.motion);
    settings.sound = !(p && p.sound === false);
  } catch (e) { /* sin almacenamiento */ }
}

function saveSettings() {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) { /* nada */ }
}

function applySettings() {
  document.documentElement.dataset.size = settings.size;
  document.documentElement.dataset.motion = settings.motion ? 'reduce' : 'full';
}

function reducedMotion() {
  return settings.motion || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

/* Cuadro de confirmación propio (Promesa con true/false) */
function askConfirm(title, text, okLabel) {
  return new Promise(function (resolve) {
    const dlg = $('#dlg-confirm');
    if (!dlg || typeof dlg.showModal !== 'function') {      // navegadores sin <dialog>: cuadro nativo
      resolve(window.confirm(title + ' ' + text));
      return;
    }
    $('#cf-title').textContent = title;
    $('#cf-text').textContent = text;
    $('#cf-ok').textContent = okLabel;
    dlg.returnValue = '';
    function onClose() {
      dlg.removeEventListener('close', onClose);
      resolve(dlg.returnValue === 'ok');
    }
    dlg.addEventListener('close', onClose);
    dlg.showModal();
  });
}

function resetProgress() {
  return askConfirm('¿Borrar tu progreso?', 'Se borrarán todas tus estrellas y tendrás que volver a conseguirlas. Esta acción no se puede deshacer.', 'Sí, borrar')
    .then(function (ok) {
      if (!ok) return;
      progress = { stars: {} };
      saveProgress();
      updateScore();
      route();
    });
}

function initSettingsUI() {
  const dlg = $('#dlg-ajustes');
  const openBtn = $('#btn-ajustes');
  if (!dlg || !openBtn || typeof dlg.showModal !== 'function') { if (openBtn) openBtn.hidden = true; return; }
  const motion = $('#aj-motion');
  const sound = $('#aj-sound');
  const full = $('#aj-full');

  function sync() {
    document.querySelectorAll('input[name="size"]').forEach(function (r) { r.checked = r.value === settings.size; });
    motion.checked = settings.motion;
    sound.checked = settings.sound;
  }

  openBtn.addEventListener('click', function () { sync(); dlg.showModal(); });
  document.querySelectorAll('input[name="size"]').forEach(function (r) {
    r.addEventListener('change', function () { if (r.checked) { settings.size = r.value; applySettings(); saveSettings(); } });
  });
  motion.addEventListener('change', function () { settings.motion = motion.checked; applySettings(); saveSettings(); });
  sound.addEventListener('change', function () { settings.sound = sound.checked; saveSettings(); if (sound.checked) sfx('good'); });

  if (document.fullscreenEnabled) {
    full.addEventListener('click', function () {
      if (document.fullscreenElement) { document.exitFullscreen(); }
      else { document.documentElement.requestFullscreen().catch(function () { /* el navegador no lo permite */ }); }
    });
  } else {
    full.hidden = true;
  }

  $('#aj-reset').addEventListener('click', function () {
    dlg.close();
    resetProgress();
  });
  // cerrar al pulsar fuera del cuadro
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
}

/* ---------- Sonidos suaves (se pueden quitar en Ajustes) ---------- */
let audioCtx = null;
function sfx(kind) {
  if (!settings.sound) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = audioCtx || new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const t0 = audioCtx.currentTime;
    const notes = {
      good: [[659, 0], [880, 0.09]],
      bad: [[220, 0], [174, 0.12]],
      win: [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.3]]
    }[kind] || [];
    notes.forEach(function (n) {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = kind === 'bad' ? 'triangle' : 'sine';
      o.frequency.value = n[0];
      g.gain.setValueAtTime(0.0001, t0 + n[1]);
      g.gain.exponentialRampToValueAtTime(0.16, t0 + n[1] + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + n[1] + 0.24);
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start(t0 + n[1]);
      o.stop(t0 + n[1] + 0.26);
    });
  } catch (e) { /* sin audio: el juego funciona igual */ }
}

/* Alabanzas variadas y racha de aciertos seguidos */
let streak = 0;
const PRAISE = ['¡Muy bien! ', '¡Genial! ', '¡Eso es! ', '¡Súper! ', '¡Bien visto, detective! ', '¡Perfecto! '];
function feedbackLead(ok) {
  if (!ok) { streak = 0; return 'Casi. '; }
  streak++;
  const p = PRAISE[Math.floor(Math.random() * PRAISE.length)];
  return streak >= 3 ? p + '🔥 ¡Racha de ' + streak + '! ' : p;
}

/* ---------- Confeti (se omite si la persona prefiere menos movimiento) ---------- */
function confetti() {
  if (reducedMotion()) return;
  const colors = ['#ff5a5f', '#ffd23f', '#3ecf6e', '#3aa0ff', '#7b5cff', '#ff6fa5', '#18c3a8'];
  const box = h('div', { class: 'confetti', 'aria-hidden': 'true' });
  for (let i = 0; i < 46; i++) {
    const c = h('span', {});
    c.style.left = Math.round(Math.random() * 100) + '%';
    c.style.background = colors[i % colors.length];
    c.style.animationDelay = (Math.random() * 0.6).toFixed(2) + 's';
    c.style.animationDuration = (2 + Math.random() * 1.6).toFixed(2) + 's';
    c.style.transform = 'rotate(' + Math.round(Math.random() * 360) + 'deg)';
    box.append(c);
  }
  document.body.append(box);
  setTimeout(function () { box.remove(); }, 4200);
}

function doctoraImg() {
  return '<img class="doctora-img" src="img/woman-health-worker.png" width="256" height="256" alt="La Doctora Juguetes, una doctora sonriente con bata blanca y estetoscopio">';
}

/* ---------- Bloques reutilizables de juego ---------- */

/* Una pregunta con opciones. Devuelve una promesa con true/false. */
function choice(stage, q) {
  return new Promise(function (resolve) {
    let selected = -1;
    let checked = false;
    let lastOk = false;
    const fb = h('div', { class: 'fb', role: 'status', 'aria-live': 'polite' });
    const buttons = [];
    const list = h('div', { class: 'opts ' + (q.layout || ''), role: 'group', 'aria-label': 'Opciones' });
    const checkBtn = h('button', { class: 'btn green', type: 'button', disabled: true }, 'Comprobar ✔');
    const clearBtn = h('button', { class: 'btn alt small', type: 'button', disabled: true }, 'Quitar selección');
    const actions = h('div', { class: 'row actions' }, checkBtn, clearBtn);
    const nextBtn = h('button', { class: 'btn', type: 'button' }, q.last ? 'Ver resultado ✔' : 'Siguiente →');

    function paint() {
      buttons.forEach(function (x, k) {
        x.classList.toggle('sel', k === selected);
        x.setAttribute('aria-pressed', k === selected ? 'true' : 'false');
      });
      checkBtn.disabled = selected < 0;
      clearBtn.disabled = selected < 0;
    }

    function select(i) {
      if (checked) return;
      selected = (selected === i) ? -1 : i;      // pulsar otra vez la misma opción la deselecciona
      paint();
    }

    function clearSelection() {
      if (checked) return;
      selected = -1;
      paint();
    }

    function check() {
      if (checked || selected < 0) return;
      checked = true;
      const o = q.options[selected];
      const b = buttons[selected];
      buttons.forEach(function (x) { x.disabled = true; x.classList.remove('sel'); });
      lastOk = !!o.ok;
      q.picked = o;
      sfx(o.ok ? 'good' : 'bad');
      b.classList.add(o.ok ? 'right' : 'wrong');
      if (!o.ok) {
        q.options.forEach(function (z, k) { if (z.ok) buttons[k].classList.add('right'); });
        shake(b);
      }
      actions.hidden = true;
      fb.className = 'fb ' + (o.ok ? 'good' : 'bad');
      fb.replaceChildren(
        h('img', { class: 'fb-doc', src: 'img/woman-health-worker.png', alt: '', width: '64', height: '64' }),
        h('div', { class: 'fb-txt' },
          h('strong', {}, feedbackLead(o.ok)),
          o.why || q.why || '',
          h('div', {}, nextBtn))
      );
      nextBtn.focus();
    }

    function finish() {
      document.removeEventListener('keydown', onKey);
      resolve(lastOk);
    }

    function onKey(e) {
      if (!document.body.contains(list)) { document.removeEventListener('keydown', onKey); return; }
      if (e.target && e.target.closest && e.target.closest('dialog')) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (!checked && /^[1-9]$/.test(e.key)) {
        const i = Number(e.key) - 1;
        if (i < buttons.length) { select(i); e.preventDefault(); }
      } else if (e.key === 'Escape' && !checked) {
        clearSelection();
      } else if (e.key === 'Enter' && !(e.target && e.target.tagName === 'BUTTON')) {
        if (checked) finish(); else check();
        e.preventDefault();
      }
    }

    q.options.forEach(function (o, i) {
      const b = h('button', { class: 'opt ' + (o.cls || ''), type: 'button', 'aria-pressed': 'false' },
        o.icon ? h('span', { class: 'opt-ico', 'aria-hidden': 'true' }, o.icon) : null,
        h('span', {}, o.label));
      b.addEventListener('click', function () { select(i); });
      buttons.push(b);
      list.append(b);
    });

    checkBtn.addEventListener('click', check);
    clearBtn.addEventListener('click', clearSelection);
    nextBtn.addEventListener('click', finish);
    document.addEventListener('keydown', onKey);

    stage.replaceChildren(
      h('div', { class: 'card' },
        h('div', { class: 'q-kicker' }, q.kicker || ''),
        q.emoji ? h('div', { class: 'q-emoji', 'aria-hidden': 'true' }, q.emoji) : null,
        h('div', { class: 'q-title' }, q.title),
        q.body ? h('div', { class: 'q-body' }, q.body) : null,
        list,
        actions,
        fb,
        h('p', { class: 'hint' }, 'Consejo: puedes elegir con las teclas 1, 2 y 3 y confirmar con Intro.')
      )
    );
  });
}

/* Ejecuta una lista de preguntas seguidas y puntúa los aciertos. */
async function runChoices(stage, api, qs) {
  let score = 0;
  for (let i = 0; i < qs.length; i++) {
    api.setProgress(i, qs.length);
    const q = Object.assign({}, qs[i], {
      kicker: 'Pregunta ' + (i + 1) + ' de ' + qs.length,
      last: i === qs.length - 1
    });
    const ok = await choice(stage, q);
    if (ok) score++;
  }
  api.finish(score, qs.length);
}

/* ---------- Datos y juegos ---------- */

/* ---------- Motores reutilizables ---------- */

/* Clasificar tarjetas en zonas. Se puede arrastrar (ratón o pantallas grandes)
   o tocar la tarjeta y después la zona. Tocar una tarjeta colocada la devuelve. */
function sorter(stage, api, cfg) {
  const items = cfg.items.map(function (it, i) { return Object.assign({ i: i, where: null }, it); });
  let selected = null;
  let checked = false;
  const pool = h('div', { class: 'pool', 'data-zone': 'pool', role: 'group', 'aria-label': 'Tarjetas por clasificar' });
  const zonesEl = h('div', { class: 'zones' });
  const info = h('div', { class: 'q-kicker', 'aria-live': 'polite' });
  const fb = h('div', { class: 'fb', role: 'status', 'aria-live': 'polite' });
  const checkBtn = h('button', { class: 'btn green', type: 'button', disabled: true }, 'Comprobar ✔');
  const resetBtn = h('button', { class: 'btn alt small', type: 'button' }, 'Devolver todas las tarjetas');
  const nextBtn = h('button', { class: 'btn', type: 'button' }, 'Seguir ▶');
  const actions = h('div', { class: 'row actions' }, checkBtn, resetBtn);
  const zoneEls = {};
  const zoneLabel = {};

  function update() {
    const left = items.filter(function (x) { return x.where === null; }).length;
    info.textContent = left ? 'Tarjetas sin colocar: ' + left : '¡Todas colocadas! Pulsa «Comprobar».';
    checkBtn.disabled = left > 0 || checked;
    api.setProgress(items.length - left, items.length);
  }

  function clearSel() {
    if (selected) selected.el.classList.remove('sel');
    if (selected) selected.el.setAttribute('aria-pressed', 'false');
    selected = null;
  }

  function place(it, zoneId) {
    if (checked) return;
    clearSel();
    if (zoneId === 'pool') {
      it.where = null;
      pool.append(it.el);
    } else {
      it.where = zoneId;
      zoneEls[zoneId].append(it.el);
    }
    update();
  }

  function clickCard(it) {
    if (checked) return;
    if (it.where !== null) { place(it, 'pool'); return; }     // tocar una tarjeta colocada la devuelve
    const same = selected === it;
    clearSel();
    if (!same) {
      selected = it;
      it.el.classList.add('sel');
      it.el.setAttribute('aria-pressed', 'true');
    }
  }

  function zoneAt(x, y) {
    const t = document.elementFromPoint(x, y);
    return t && t.closest ? t.closest('[data-zone]') : null;
  }

  function attachDrag(it) {
    const el = it.el;
    el.addEventListener('pointerdown', function (e) {
      if (checked || e.button > 0) return;
      if (e.pointerType === 'touch' && window.innerWidth < 600) return;   // en móviles pequeños: tocar tarjeta y zona
      const sx = e.clientX, sy = e.clientY;
      let ghost = null, over = null;
      function move(ev) {
        if (!ghost) {
          if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
          ghost = el.cloneNode(true);
          ghost.classList.add('ghost');
          ghost.removeAttribute('aria-pressed');
          document.body.append(ghost);
          el.classList.add('dragging');
        }
        ghost.style.left = ev.clientX + 'px';
        ghost.style.top = ev.clientY + 'px';
        const z = zoneAt(ev.clientX, ev.clientY);
        if (over && over !== z) over.classList.remove('over');
        if (z) z.classList.add('over');
        over = z;
        ev.preventDefault();
      }
      function end(ev) {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', end);
        document.removeEventListener('pointercancel', end);
        if (over) over.classList.remove('over');
        if (ghost) {
          ghost.remove();
          el.classList.remove('dragging');
          el._dragged = true;
          setTimeout(function () { el._dragged = false; }, 0);
          const z = ev.type === 'pointerup' ? zoneAt(ev.clientX, ev.clientY) : null;
          if (z) place(it, z.getAttribute('data-zone'));
        }
      }
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', end);
      document.addEventListener('pointercancel', end);
    });
  }

  cfg.zones.forEach(function (zn) {
    zoneLabel[zn.id] = zn.label;
    const list = h('div', { class: 'zone-list' });
    zoneEls[zn.id] = list;
    const put = h('button', { class: 'btn small zone-put', type: 'button' }, 'Poner aquí');
    put.addEventListener('click', function (e) { e.stopPropagation(); if (selected) place(selected, zn.id); });
    const z = h('div', { class: 'zone ' + (zn.cls || ''), 'data-zone': zn.id },
      h('div', { class: 'zone-head' }, h('span', { class: 'zone-ico', 'aria-hidden': 'true' }, zn.icon), h('strong', {}, zn.label)),
      list, put);
    z.addEventListener('click', function (e) { if (e.target.closest('.scard')) return; if (selected) place(selected, zn.id); });
    zonesEl.append(z);
  });

  shuffle(items).forEach(function (it) {
    it.el = h('button', { class: 'scard', type: 'button', 'aria-pressed': 'false' },
      h('span', { class: 'scard-ico', 'aria-hidden': 'true' }, it.e),
      h('span', { class: 'scard-txt' }, it.t));
    it.el.addEventListener('click', function () { if (it.el._dragged) return; clickCard(it); });
    attachDrag(it);
    pool.append(it.el);
  });

  resetBtn.addEventListener('click', function () {
    if (checked) return;
    items.forEach(function (it) { if (it.where !== null) { it.where = null; pool.append(it.el); } });
    clearSel();
    update();
  });

  checkBtn.addEventListener('click', function () {
    if (checked) return;
    checked = true;
    clearSel();
    let score = 0;
    const wrong = [];
    items.forEach(function (it) {
      const ok = it.where === it.zone;
      it.el.disabled = true;
      it.el.classList.add(ok ? 'right' : 'wrong');
      if (ok) score++; else wrong.push(it);
    });
    actions.hidden = true;
    sfx(wrong.length > items.length * 0.3 ? 'bad' : 'good');
    fb.className = 'fb ' + (wrong.length ? 'bad' : 'good');
    fb.replaceChildren(
      h('img', { class: 'fb-doc', src: 'img/woman-health-worker.png', alt: '', width: '64', height: '64' }),
      h('div', { class: 'fb-txt' },
        h('strong', {}, wrong.length ? 'Casi lo tienes. ' : '¡Todo correcto! '),
        'Has acertado ' + score + ' de ' + items.length + '.',
        wrong.length ? h('ul', { class: 'whys' }, wrong.map(function (it) {
          return h('li', {}, h('strong', {}, it.t + ': '), 'va en «' + zoneLabel[it.zone] + '». ' + (it.why || ''));
        })) : null,
        h('p', {}, cfg.endText || ''),
        h('div', {}, nextBtn))
    );
    nextBtn.focus();
    nextBtn.addEventListener('click', function () { api.finish(score, items.length); });
  });

  stage.replaceChildren(h('div', { class: 'card' },
    h('div', { class: 'q-kicker' }, cfg.kicker || ''),
    h('div', { class: 'q-title' }, cfg.title),
    pool, zonesEl, info, actions, fb,
    h('p', { class: 'hint' }, 'Puedes arrastrar las tarjetas, o tocar una tarjeta y después la zona donde va. Si te equivocas, toca la tarjeta colocada para devolverla.')
  ));
  update();
}

/* Ordenar pasos tocándolos. Cada paso puede tener un «rank»: los pasos con el mismo rank
   se pueden hacer en cualquier orden entre ellos. Devuelve los aciertos a la primera. */
/* Marcar varias opciones: hay varias respuestas correctas y cada persona puede marcar en el orden que quiera.
   Devuelve una promesa con los aciertos { right, n } (cada opción cuenta como una decisión). */
function pickMany(stage, cfg) {
  return new Promise(function (resolve) {
    const sel = cfg.options.map(function () { return false; });
    const buttons = [];
    let checked = false;
    let rightCount = 0;
    const fb = h('div', { class: 'fb', role: 'status', 'aria-live': 'polite' });
    const list = h('div', { class: 'opts ' + (cfg.layout || 'two'), role: 'group', 'aria-label': 'Opciones' });
    const info = h('div', { class: 'q-kicker', 'aria-live': 'polite' }, 'Marcadas: 0');
    const checkBtn = h('button', { class: 'btn green', type: 'button', disabled: true }, 'Comprobar ✔');
    const nextBtn = h('button', { class: 'btn', type: 'button' }, cfg.last ? 'Ver resultado ✔' : 'Siguiente →');
    const actions = h('div', { class: 'row actions' }, checkBtn);

    function paint() {
      const n = sel.filter(Boolean).length;
      info.textContent = 'Marcadas: ' + n;
      checkBtn.disabled = n === 0;
      buttons.forEach(function (b, i) {
        b.classList.toggle('sel', sel[i]);
        b.setAttribute('aria-pressed', sel[i] ? 'true' : 'false');
      });
    }

    cfg.options.forEach(function (o, i) {
      const b = h('button', { class: 'opt', type: 'button', 'aria-pressed': 'false' },
        o.icon ? h('span', { class: 'opt-ico', 'aria-hidden': 'true' }, o.icon) : null,
        h('span', {}, o.label));
      b.addEventListener('click', function () { if (checked) return; sel[i] = !sel[i]; paint(); });
      buttons.push(b);
      list.append(b);
    });

    checkBtn.addEventListener('click', function () {
      if (checked) return;
      checked = true;
      const faltan = [];
      const sobran = [];
      cfg.options.forEach(function (o, i) {
        const b = buttons[i];
        b.disabled = true;
        b.classList.remove('sel');
        if (sel[i] && o.ok) { rightCount++; b.classList.add('right'); }
        else if (sel[i] && !o.ok) { b.classList.add('wrong'); sobran.push(o); }
        else if (!sel[i] && o.ok) { b.classList.add('missed'); faltan.push(o); }
        else { rightCount++; }
      });
      const all = faltan.length === 0 && sobran.length === 0;
      sfx(all ? 'good' : 'bad');
      actions.hidden = true;
      fb.className = 'fb ' + (all ? 'good' : 'bad');
      fb.replaceChildren(
        h('img', { class: 'fb-doc', src: 'img/woman-health-worker.png', alt: '', width: '64', height: '64' }),
        h('div', { class: 'fb-txt' },
          h('strong', {}, feedbackLead(all)),
          all ? '¡Las has encontrado todas! ' : 'Has acertado ' + rightCount + ' de ' + cfg.options.length + '. ',
          cfg.why || '',
          sobran.length ? h('p', {}, (cfg.wrongText || 'No eran correctas') + ': ' + sobran.map(function (x) { return x.label; }).join('; ') + '.') : null,
          faltan.length ? h('p', {}, (cfg.missText || 'Te faltaba marcar') + ': ' + faltan.map(function (x) { return x.label; }).join('; ') + '.') : null,
          h('div', {}, nextBtn))
      );
      nextBtn.focus();
    });
    nextBtn.addEventListener('click', function () { resolve({ right: rightCount, n: cfg.options.length }); });

    stage.replaceChildren(h('div', { class: 'card' },
      h('div', { class: 'q-kicker' }, cfg.kicker || ''),
      cfg.emoji ? h('div', { class: 'q-emoji', 'aria-hidden': 'true' }, cfg.emoji) : null,
      h('div', { class: 'q-title' }, cfg.title),
      cfg.body ? h('div', { class: 'q-body' }, cfg.body) : null,
      h('p', { class: 'hint' }, 'Marca todas las que creas correctas. Pulsa otra vez para quitar una marca.'),
      list, info, actions, fb));
  });
}

/* Dos preguntas seguidas por cada caso (p. ej. «qué ha pasado» y «qué hago») */
async function runCases(stage, api, qs, extraSteps) {
  let score = 0;
  const total = qs.length;
  for (let i = 0; i < total; i++) {
    api.setProgress(i, total + (extraSteps || 0));
    const q = Object.assign({}, qs[i], {
      kicker: (qs[i].kicker || 'Pregunta') + ' · ' + (i + 1) + ' de ' + total,
      last: i === total - 1 && !extraSteps
    });
    if (await choice(stage, q)) score++;
  }
  return score;
}

/* ---------- Misiones (las 8 de la guía didáctica) ---------- */

/* 1 · Detectives de la salud: clasificar hábitos (todos claros) */
function gameDetectives(stage, api) {
  sorter(stage, api, {
    kicker: 'Clasifica las tarjetas',
    title: '¿Es un hábito saludable o poco saludable?',
    zones: [
      { id: 'a', label: 'Saludable', icon: '👍', cls: 'verde' },
      { id: 'b', label: 'Poco saludable', icon: '👎', cls: 'rojo' }
    ],
    items: [
      { e: '🧼', t: 'Lavarse las manos antes de comer', zone: 'a', why: 'Así quitamos los gérmenes que podrían entrar en el cuerpo.' },
      { e: '🍎', t: 'Merendar fruta', zone: 'a', why: 'La fruta aporta vitaminas y energía.' },
      { e: '💧', t: 'Beber agua a lo largo del día', zone: 'a', why: 'El cuerpo necesita agua para funcionar bien.' },
      { e: '😴', t: 'Dormir entre 9 y 11 horas', zone: 'a', why: 'Dormir lo necesario nos ayuda a crecer y a aprender.' },
      { e: '⚽', t: 'Salir a correr y a jugar en el recreo', zone: 'a', why: 'Moverse fortalece el cuerpo y alegra el ánimo.' },
      { e: '🪥', t: 'Cepillarse los dientes después de comer', zone: 'a', why: 'Así evitamos las caries.' },
      { e: '🥤', t: 'Beber refrescos en todas las comidas', zone: 'b', why: 'Llevan mucho azúcar. Para beber, lo mejor es el agua.' },
      { e: '🌙', t: 'Acostarse a las doce de la noche entre semana', zone: 'b', why: 'Dormir pocas horas nos deja cansados y de mal humor.' },
      { e: '🍭', t: 'Comer caramelos todos los días', zone: 'b', why: 'Tanto azúcar daña los dientes y no alimenta.' },
      { e: '🕹️', t: 'Pasar la tarde entera con la consola sin salir', zone: 'b', why: 'Necesitamos movernos y estar con otras personas.' },
      { e: '🍩', t: 'Desayunar bollos industriales cada mañana', zone: 'b', why: 'Tienen mucho azúcar y grasa y poco que alimente.' },
      { e: '🍟', t: 'Cenar patatas fritas de bolsa casi todas las noches', zone: 'b', why: 'Llevan mucha grasa y sal.' }
    ],
    endText: 'Cuidar la salud es hacer cada día cosas que ayudan al cuerpo: comer bien, moverse, dormir bien y asearse. Todo el mundo puede mejorar sus hábitos poco a poco.'
  });
}

/* 2 · El plato equilibrado: la compra de hoy (en cada pasillo hay varias opciones buenas) */
async function gamePlato(stage, api) {
  const rounds = [
    { p: 'las verduras', e: '🥗', why: 'Las verduras aportan vitaminas y fibra. ¡Hay muchas buenas para elegir!',
      options: [
        { label: 'Brócoli', icon: '🥦', ok: true }, { label: 'Zanahorias', icon: '🥕', ok: true }, { label: 'Ensalada', icon: '🥗', ok: true },
        { label: 'Patatas fritas de bolsa', icon: '🍟', ok: false, why: 'Llevan mucha grasa y sal. No cuentan como verdura.' },
        { label: 'Caramelos', icon: '🍭', ok: false, why: 'Solo tienen azúcar. No alimentan.' }] },
    { p: 'las proteínas', e: '🐟', why: 'Todas esas opciones tienen proteínas, que ayudan a crecer y a tener músculos fuertes.',
      options: [
        { label: 'Pescado', icon: '🐟', ok: true }, { label: 'Huevos', icon: '🥚', ok: true }, { label: 'Legumbres', icon: '🍲', ok: true },
        { label: 'Bollo industrial', icon: '🍩', ok: false, why: 'Es muy dulce y está muy procesado. No es una proteína.' },
        { label: 'Galletas rellenas', icon: '🍪', ok: false, why: 'Llevan mucho azúcar. No son una proteína.' }] },
    { p: 'los cereales', e: '🍞', why: 'Los cereales dan energía para jugar y aprender. Cualquiera de ellos está bien.',
      options: [
        { label: 'Pan', icon: '🍞', ok: true }, { label: 'Arroz', icon: '🍚', ok: true }, { label: 'Pasta', icon: '🍝', ok: true },
        { label: 'Galletas rellenas', icon: '🍪', ok: false, why: 'Son ultraprocesadas: muy procesadas y con mucho azúcar.' },
        { label: 'Caramelos', icon: '🍭', ok: false, why: 'No son un cereal, solo azúcar.' }] },
    { p: 'la fruta', e: '🍎', why: 'La fruta fresca es el mejor postre. ¡Elige la que más te guste!',
      options: [
        { label: 'Manzana', icon: '🍎', ok: true }, { label: 'Plátano', icon: '🍌', ok: true }, { label: 'Mandarinas', icon: '🍊', ok: true },
        { label: 'Refresco', icon: '🥤', ok: false, why: 'Tiene mucho azúcar y no es fruta.' },
        { label: 'Caramelos', icon: '🍭', ok: false, why: 'No son fruta, solo azúcar.' }] },
    { p: 'las bebidas', e: '💧', why: 'El agua y la leche son buenas bebidas para el día a día.',
      options: [
        { label: 'Agua', icon: '💧', ok: true }, { label: 'Leche', icon: '🥛', ok: true },
        { label: 'Refresco', icon: '🥤', ok: false, why: 'Tiene mucho azúcar. Mejor solo de vez en cuando.' }] }
  ];
  const picks = [];
  let score = 0;
  for (let i = 0; i < rounds.length; i++) {
    const r = rounds[i];
    api.setProgress(i, rounds.length);
    const q = {
      kicker: 'Pasillo ' + (i + 1) + ' de ' + rounds.length, emoji: r.e, layout: 'three', last: i === rounds.length - 1,
      title: 'Estás en el pasillo de ' + r.p + '. ¿Qué metes en la cesta?',
      why: r.why, options: shuffle(r.options)
    };
    if (await choice(stage, q)) score++;
    picks.push(q.picked);
  }
  const cesta = h('p', { class: 'basket' }, h('strong', {}, '🛒 Tu cesta de hoy: '),
    picks.map(function (o) { return o.icon + ' ' + o.label; }).join('  ·  '));
  api.finish(score, rounds.length, undefined, cesta);
}

/* 3 · ¡Activa tu cuerpo!: actividad de movimiento (sin pantalla) con valoración por estación */
async function gameActiva(stage, api) {
  const stations = [
    { e: '🦘', n: '¡A saltar!', t: 'Colocad aros en el suelo. Salta con los pies juntos de aro en aro sin pisar los bordes. Después, salta con un solo pie.' },
    { e: '🏃', n: 'En movimiento', t: 'Colocad conos en zigzag. Recorre el camino corriendo despacio sin tocar ningún cono y vuelve caminando.' },
    { e: '🧘', n: 'Demuestra tu equilibrio', t: 'Camina por una línea marcada en el suelo poniendo un pie justo delante del otro. Después aguanta 10 segundos sobre un pie y cambia de pie.' },
    { e: '🏐', n: '¡A por todas!', t: 'Con una pareja, lanzaos una pelota y recibidla con las dos manos. Cada vez que acertéis, dad un paso hacia atrás.' }
  ];
  const ratings = [];
  const goBtn = h('button', { class: 'btn green', type: 'button', disabled: true }, 'Ya he valorado todas ▶');
  const info = h('div', { class: 'q-kicker', 'aria-live': 'polite' });
  const TOTAL_Q = 4;

  function refresh() {
    const n = ratings.filter(function (r) { return r.get() !== null; }).length;
    info.textContent = 'Estaciones valoradas: ' + n + ' de ' + stations.length;
    goBtn.disabled = n < stations.length;
    api.setProgress(n, stations.length + TOTAL_Q);
  }

  const cards = stations.map(function (s, i) {
    const r = ratingGroup('¿Lo he conseguido? Estación ' + (i + 1), refresh);
    ratings.push(r);
    return h('article', { class: 'station-card' },
      h('div', { class: 'e', 'aria-hidden': 'true' }, s.e),
      h('div', { class: 'station-body' }, h('h3', {}, 'Estación ' + (i + 1) + ': ' + s.n), h('p', {}, s.t),
        h('div', { class: 'rate-q' }, '¿Lo he conseguido?'), r.node));
  });

  stage.replaceChildren(h('div', { class: 'card' },
    h('div', { class: 'q-kicker' }, 'Actividad de movimiento · sin pantalla · en grupos de 4 o 5'),
    h('div', { class: 'q-title' }, 'Haz el circuito y valora cómo te ha ido'),
    h('p', {}, h('strong', {}, 'Material: '), 'aros, conos, cinta o tiza para marcar una línea y pelotas.'),
    h('p', {}, h('strong', {}, 'Antes de empezar: '), 'calienta tres minutos moviendo cuello, brazos y piernas, y ten agua cerca.'),
    h('p', {}, h('strong', {}, 'Al terminar: '), 'camina despacio, estira y bebe agua.'),
    h('p', {}, h('strong', {}, 'Para todos y todas: '), 'cada persona puede hacer cada estación a su ritmo. Si algo es difícil, se puede adaptar (saltar más bajo, ir andando...).'),
    h('div', { class: 'stations-list' }, cards),
    info,
    h('div', { class: 'row actions' }, goBtn)
  ));
  refresh();

  await new Promise(function (resolve) { goBtn.addEventListener('click', resolve); });
  const qs = [
    { kicker: 'Pregunta 1 de 4', emoji: '❤️', layout: 'three',
      title: 'Después de moverte, ¿qué notas en tu cuerpo?',
      why: 'Al hacer ejercicio el corazón late más rápido y respiras más hondo. Con el tiempo, el cuerpo se hace más fuerte y resistente.',
      options: shuffle([
        { label: 'El corazón late más rápido y respiro más fuerte', ok: true },
        { label: 'El corazón se para un momento', ok: false },
        { label: 'No noto nada, el cuerpo es igual que antes', ok: false }
      ]) },
    { kicker: 'Pregunta 2 de 4', emoji: '🧘', layout: 'three',
      title: 'Has terminado el circuito y estás muy cansado. ¿Qué es mejor?',
      why: 'La vuelta a la calma baja poco a poco el ritmo del corazón y evita mareos y tirones.',
      options: shuffle([
        { label: 'Caminar despacio, estirar y beber agua', ok: true },
        { label: 'Sentarme de golpe y no beber nada', ok: false },
        { label: 'Seguir corriendo hasta no poder más', ok: false }
      ]) },
    { kicker: 'Pregunta 3 de 4', emoji: '🎒', layout: 'three',
      title: 'Vas al gimnasio con la mochila. ¿Cómo es mejor llevarla?',
      why: 'Con las dos tiras ajustadas el peso se reparte y la espalda no se carga de un solo lado.',
      options: shuffle([
        { label: 'Con las dos tiras bien ajustadas', ok: true },
        { label: 'Colgada de un solo hombro para ir más cómodo', ok: false },
        { label: 'Con las tiras muy largas, colgando por debajo de la cintura', ok: false }
      ]) },
    { kicker: 'Pregunta 4 de 4', emoji: '🙂', layout: 'three', last: true,
      title: 'En el circuito, un compañero salta menos alto que tú. ¿Qué haces?',
      why: 'Cada cuerpo es distinto. Hacer deporte juntos y animarnos es lo que hace que todos queramos movernos.',
      options: shuffle([
        { label: 'Le animo y hago la estación a su ritmo', ok: true },
        { label: 'Salto más alto para que vea que soy mejor', ok: false },
        { label: 'Le digo que mire desde fuera', ok: false }
      ]) }
  ];
  let right = 0;
  for (let k = 0; k < qs.length; k++) {
    api.setProgress(stations.length + k, stations.length + TOTAL_Q);
    if (await choice(stage, qs[k])) right++;
  }
  const resumen = h('div', { class: 'practice' },
    h('p', {}, h('strong', {}, 'Cómo te ha ido en cada estación:')),
    h('ul', {}, stations.map(function (s, i) { return h('li', {}, s.n + ': ' + nivelTexto(ratings[i].get())); })));
  api.finish(stations.length + right, stations.length + TOTAL_Q, undefined, resumen);
}



/* 4 · El misterio del sueño perdido */
async function gameSueno(stage, api) {
  const body = h('div', { class: 'duo' },
    h('article', { class: 'person' }, h('div', { class: 'e', 'aria-hidden': 'true' }, '👧'), h('h3', {}, 'Lucía'),
      h('p', {}, 'Cena a las 8.'), h('p', {}, 'Apaga las pantallas una hora antes de dormir.'), h('p', {}, 'Se cepilla los dientes y se acuesta a las 9 y media.')),
    h('article', { class: 'person' }, h('div', { class: 'e', 'aria-hidden': 'true' }, '👦'), h('h3', {}, 'Mateo'),
      h('p', {}, 'Juega con la tablet en la cama hasta las 11.'), h('p', {}, 'Se acuesta a las 12.'), h('p', {}, 'Por la mañana está muy cansado.')));
  const ok1 = await choice(stage, {
    kicker: 'Parte 1 de 3', title: 'Dos amigos duermen de forma muy distinta. ¿Quién sigue mejores hábitos?',
    body: body, layout: 'three', why: 'Lucía descansa mejor porque tiene una rutina fija y deja las pantallas antes de dormir.',
    options: shuffle([
      { label: 'Lucía', icon: '👧', ok: true },
      { label: 'Mateo', icon: '👦', ok: false },
      { label: 'Los dos igual', icon: '🙂', ok: false }
    ])
  });
  api.setProgress(1, 3);
  const ok2 = await choice(stage, {
    kicker: 'Parte 2 de 3', emoji: '👦', layout: 'three',
    title: 'Mateo está agotado por la mañana. ¿Por qué crees que es?',
    why: 'Duerme pocas horas y la luz de la pantalla le quita el sueño. Por eso su cuerpo no descansa bien.',
    options: shuffle([
      { label: 'Duerme pocas horas y usa la tablet en la cama', ok: true },
      { label: 'Desayuna demasiado', ok: false },
      { label: 'Hace demasiado deporte por la tarde', ok: false }
    ])
  });
  api.setProgress(2, 3);
  const r3 = await pickMany(stage, {
    kicker: 'Parte 3 de 3', emoji: '🌙', layout: 'two', last: true,
    title: 'Ayuda a Mateo: ¿qué ayuda a dormir bien?',
    why: 'Una buena rutina nos ayuda a descansar.',
    wrongText: 'No ayudan a dormir', missText: 'También ayudaban',
    options: shuffle([
      { label: 'Cenar pronto y algo ligero', icon: '🍽️', ok: true },
      { label: 'Apagar las pantallas una hora antes', icon: '📱', ok: true },
      { label: 'Cepillarme los dientes', icon: '🪥', ok: true },
      { label: 'Leer un cuento tranquilo', icon: '📚', ok: true },
      { label: 'Acostarme más o menos a la misma hora', icon: '🛏️', ok: true },
      { label: 'Jugar con la tablet en la cama', icon: '🎮', ok: false },
      { label: 'Beber un refresco antes de acostarme', icon: '🥤', ok: false },
      { label: 'Ver una película de miedo antes de dormir', icon: '😰', ok: false }
    ])
  });
  api.finish((ok1 ? 1 : 0) + (ok2 ? 1 : 0) + r3.right, 2 + r3.n);
}

/* 5 · ¡Alerta gérmenes!: preguntas, experimento en clase e investigación */
async function gameGermenes(stage, api) {
  const items = [
    { e: '🦠', t: 'Los gérmenes son seres vivos muy, muy pequeños. ¿Cómo podemos verlos?', ok: 'Solo con un microscopio', ko: ['Con una lupa de juguete', 'A simple vista, si miramos bien'], why: 'Son tan pequeños que necesitamos un microscopio para verlos.' },
    { e: '🤧', t: 'Un compañero estornuda sin taparse. ¿Qué pasa con los gérmenes?', ok: 'Salen en pequeñas gotas y pueden llegar a otras personas', ko: ['Se quedan dentro de su nariz', 'Caen al suelo y mueren enseguida'], why: 'Al estornudar salen gotitas con gérmenes. Por eso hay que taparse.' },
    { e: '😷', t: '¿Cómo conviene toser o estornudar?', ok: 'Tapándome con el codo doblado', ko: ['Tapándome con la mano y seguir jugando', 'Girando la cabeza hacia mis amigos'], why: 'Con el codo no ensuciamos las manos, que tocan muchas cosas.' },
    { e: '🧼', t: 'Vas a comer. ¿Qué es lo mejor para tener las manos limpias?', ok: 'Lavármelas con agua y jabón', ko: ['Pasármelas por la ropa', 'Lavarlas solo con agua, muy rápido'], why: 'El jabón arrastra los gérmenes que el agua sola no quita.' },
    { e: '🧼', t: '¿Cuánto tiempo hay que frotarse las manos con jabón?', ok: 'Unos 20 segundos', ko: ['Dos o tres segundos', 'Cinco minutos seguidos'], why: 'Con 20 segundos se limpian bien los dedos y las uñas.' },
    { e: '🪥', t: 'Para cuidar los dientes, ¿qué hacemos?', ok: 'Cepillarlos dos o tres veces al día, durante dos minutos', ko: ['Cepillarlos muy fuerte una vez al día', 'Enjuagarlos solo con agua'], why: 'Así quitamos las bacterias que producen caries.' },
    { e: '🤒', t: 'Tu amigo tiene catarro. ¿Qué haces para no contagiarte?', ok: 'No comparto vasos ni cubiertos y me lavo las manos', ko: ['Comparto mi botella, pero solo un sorbito', 'Me siento muy pegado a él'], why: 'Los vasos y cubiertos pueden pasar los gérmenes de una persona a otra.' },
    { e: '🚿', t: '¿Cuándo es importante lavarse las manos?', ok: 'Antes de comer y después de ir al baño', ko: ['Solo cuando se ven muy sucias', 'Solo al llegar a casa'], why: 'Son los momentos en los que más gérmenes pasan al cuerpo, aunque las manos parezcan limpias.' },
    { e: '🛏️', t: 'Tienes fiebre y te duele la cabeza. ¿Qué es lo mejor?', ok: 'Quedarme en casa, descansar y avisar a un adulto', ko: ['Ir al colegio para no perder clase', 'Hacer deporte para sudar la fiebre'], why: 'El cuerpo necesita descansar para curarse, y así no contagiamos a los demás.' },
    { e: '🍎', t: '¿Por qué conviene lavar la fruta antes de comerla?', ok: 'Para quitar la tierra y los gérmenes', ko: ['Para que sepa más dulce', 'Para que dure más tiempo'], why: 'La fruta ha pasado por muchas manos y por el campo.' }
  ];
  const qs = shuffle(items).map(function (it) {
    return {
      emoji: it.e, title: it.t, layout: 'three', why: it.why,
      options: shuffle([{ label: it.ok, ok: true }].concat(it.ko.map(function (k) { return { label: k, ok: false }; })))
    };
  });
  const score = await runCases(stage, api, qs, 2);
  const steps = qs.length + 2;

  /* Experimento en clase (sin pantalla) */
  api.setProgress(qs.length, steps);
  const exp = h('div', { class: 'card' },
    h('div', { class: 'q-kicker' }, 'Experimento en clase · sin pantalla'),
    h('div', { class: 'q-emoji', 'aria-hidden': 'true' }, '🧪'),
    h('div', { class: 'q-title' }, 'Los gérmenes de purpurina'),
    h('p', {}, h('strong', {}, 'Material: '), 'un poco de purpurina, agua y jabón. Usad poca purpurina y no os la acerquéis a los ojos.'),
    h('ol', { class: 'pasos' },
      h('li', {}, 'Tu profesor o profesora echa un poquito de purpurina en las manos de un compañero. La purpurina son los «gérmenes».'),
      h('li', {}, 'Esa persona da la mano a otras y toca un objeto, como un lápiz o un pomo.'),
      h('li', {}, 'Mirad cuánta purpurina hay en otras manos y en el objeto. ¡Así viajan los gérmenes!'),
      h('li', {}, 'Probad a limpiarla solo con agua y después con agua y jabón. ¿Con qué sale mejor?')),
    h('div', { class: 'row actions' }));
  const expDone = h('button', { class: 'btn green', type: 'button' }, 'Hemos hecho el experimento ▶');
  const expSkip = h('button', { class: 'btn alt small', type: 'button' }, 'Saltar este paso');
  exp.querySelector('.actions').append(expDone, expSkip);
  stage.replaceChildren(exp);
  const didExp = await new Promise(function (resolve) {
    expDone.addEventListener('click', function () { resolve(true); });
    expSkip.addEventListener('click', function () { resolve(false); });
  });

  /* Investigación: buscar y contrastar información con ayuda de un adulto */
  api.setProgress(qs.length + 1, steps);
  const f = {};
  function campo(id, label, ph) {
    f[id] = h('input', { type: 'text', maxlength: '140', placeholder: ph });
    return h('label', { class: 'campo' }, h('span', {}, label), f[id]);
  }
  const coinciden = [
    h('label', { class: 'choice' }, h('input', { type: 'radio', name: 'coin', value: 'sí' }), h('span', {}, 'Sí, dicen lo mismo')),
    h('label', { class: 'choice' }, h('input', { type: 'radio', name: 'coin', value: 'no' }), h('span', {}, 'No, dicen cosas distintas'))
  ];
  const resBtn = h('button', { class: 'btn green', type: 'button' }, 'Guardar y terminar ▶');
  const resSkip = h('button', { class: 'btn alt small', type: 'button' }, 'Saltar este paso');
  stage.replaceChildren(h('div', { class: 'card' },
    h('div', { class: 'q-kicker' }, 'Investigación · con ayuda de un adulto'),
    h('div', { class: 'q-emoji', 'aria-hidden': 'true' }, '🔎'),
    h('div', { class: 'q-title' }, 'Investiga y compara: ¿cuánto tiempo hay que lavarse las manos con jabón?'),
    h('ol', { class: 'pasos' },
      h('li', {}, 'Busca la respuesta en dos fuentes distintas (un libro, una página web de un hospital o del Ministerio de Sanidad, o tu profesor o profesora).'),
      h('li', {}, 'Apunta cuál es cada fuente y qué dice.'),
      h('li', {}, 'Compara: ¿dicen lo mismo? ¿Coincide con lo que contestaste en el juego?')),
    h('p', { class: 'hint' }, 'Una fuente es fiable cuando sabemos quién la ha hecho (por ejemplo, un hospital, un ministerio o un colegio) y no quiere venderte nada.'),
    campo('f1', 'Fuente 1: ¿cuál es?', 'Por ejemplo: libro de Naturales'),
    campo('d1', '¿Qué dice?', 'Escribe aquí lo que dice la fuente 1'),
    campo('f2', 'Fuente 2: ¿cuál es?', 'Por ejemplo: web de un hospital'),
    campo('d2', '¿Qué dice?', 'Escribe aquí lo que dice la fuente 2'),
    h('fieldset', {}, h('legend', {}, '¿Las dos fuentes coinciden?'), coinciden),
    h('div', { class: 'row actions' }, resBtn, resSkip)));
  const inv = await new Promise(function (resolve) {
    resBtn.addEventListener('click', function () {
      const c = document.querySelector('input[name="coin"]:checked');
      resolve({ f1: f.f1.value.trim(), d1: f.d1.value.trim(), f2: f.f2.value.trim(), d2: f.d2.value.trim(), coin: c ? c.value : '' });
    });
    resSkip.addEventListener('click', function () { resolve(null); });
  });

  const extra = h('div', { class: 'extra' },
    h('p', {}, didExp ? '🧪 Habéis hecho el experimento de los gérmenes de purpurina.' : '🧪 El experimento de los gérmenes de purpurina se puede hacer en clase con tu profesor o profesora.'),
    inv && (inv.d1 || inv.d2) ? h('p', {}, h('strong', {}, '🔎 Tu investigación: '), (inv.f1 || 'Fuente 1') + ': ' + (inv.d1 || '—') + ' · ' + (inv.f2 || 'Fuente 2') + ': ' + (inv.d2 || '—') + (inv.coin ? ' · ¿Coinciden? ' + inv.coin : '')) : null);
  api.finish(score, qs.length, undefined, extra);
}

/* 6 · Laboratorio de las emociones: en cada situación hay varias respuestas posibles */
async function gameLaboratorio(stage, api) {
  const cases = [
    { e: '😢', s: 'Tu equipo ha perdido el partido del recreo.',
      emo: [['Triste', true], ['Enfadado', true], ['Decepcionado', true], ['Muy contento', false], ['Con ganas de bailar', false], ['Sin ninguna emoción', false]],
      ideas: [['Respirar hondo y calmarme', true], ['Felicitar al otro equipo', true], ['Contar cómo me siento a un amigo', true], ['Decir que el otro equipo ha hecho trampas', false], ['Tirar el balón enfadado', false], ['No hablar con nadie en una semana', false]],
      w1: 'Perder puede hacernos sentir de varias formas a la vez, y todas son normales.', w2: 'Calmarnos y hablar de lo que sentimos nos ayuda a sentirnos mejor.' },
    { e: '😰', s: 'Mañana tienes un examen de Naturales.',
      emo: [['Nervioso', true], ['Preocupado', true], ['Con un poco de miedo a equivocarme', true], ['Muy enfadado con el profesor', false], ['Aburrido de todo', false], ['Orgulloso de haber ganado', false]],
      ideas: [['Estudiar con tiempo', true], ['Respirar despacio antes del examen', true], ['Dormir bien la noche anterior', true], ['Estudiar toda la noche sin dormir', false], ['Pensar que no pasa nada y no estudiar', false], ['Decir que estoy malo', false]],
      w1: 'Es normal sentir nervios antes de un examen.', w2: 'Prepararnos y descansar reduce los nervios.' },
    { e: '😔', s: 'Un compañero nuevo está solo en el patio.',
      emo: [['Se siente solo', true], ['Tiene vergüenza', true], ['Está un poco triste', true], ['Está muy contento', false], ['Está enfadado con el patio', false], ['Se siente el más importante', false]],
      ideas: [['Invitarle a jugar con nosotros', true], ['Preguntarle cómo se llama', true], ['Enseñarle los juegos del patio', true], ['Reírme de su ropa', false], ['Esperar a que venga a pedírnoslo', false], ['Decirle que busque a otros amigos', false]],
      w1: 'Estar solo en un sitio nuevo hace que nos sintamos así.', w2: 'Incluir a los demás ayuda a que se sientan bien y a hacer amigos.' },
    { e: '😠', s: 'Tu hermano ha roto tu dibujo sin querer.',
      emo: [['Enfadado', true], ['Dolido', true], ['Decepcionado', true], ['Contento', false], ['Aburrido', false], ['Con ganas de dormir', false]],
      ideas: [['Respirar y esperar un momento', true], ['Contárselo con calma', true], ['Pedirle que me ayude a arreglarlo', true], ['Romper uno de sus dibujos', false], ['Gritarle muy fuerte', false], ['No decir nada y guardarme el enfado', false]],
      w1: 'Es normal enfadarse cuando se estropea algo nuestro.', w2: 'Con calma podemos explicar cómo nos sentimos sin hacer daño.' }
  ];
  let right = 0;
  let total = 0;
  const list = shuffle(cases);
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    api.setProgress(i * 2, list.length * 2 + 1);
    const r1 = await pickMany(stage, {
      kicker: 'Situación ' + (i + 1) + ' de ' + list.length, emoji: c.e, layout: 'three',
      title: c.s + ' ¿Qué emociones puede sentir?', why: c.w1,
      wrongText: 'No encajan', missText: 'También encajaban',
      options: shuffle(c.emo.map(function (x) { return { label: x[0], ok: x[1] }; }))
    });
    right += r1.right; total += r1.n;
    api.setProgress(i * 2 + 1, list.length * 2 + 1);
    const r2 = await pickMany(stage, {
      kicker: 'Situación ' + (i + 1) + ' de ' + list.length, emoji: c.e, layout: 'three',
      title: '¿Qué ideas le ayudarían a llevarlo bien?', why: c.w2,
      wrongText: 'No ayudan', missText: 'También ayudaban',
      options: shuffle(c.ideas.map(function (x) { return { label: x[0], ok: x[1] }; }))
    });
    right += r2.right; total += r2.n;
  }

  const area = h('textarea', { rows: '3', maxlength: '200', 'aria-label': 'Tu consejo', placeholder: 'Por ejemplo: «Cuando estés enfadado, respira hondo y cuéntaselo a alguien.»' });
  const saveBtn = h('button', { class: 'btn green', type: 'button' }, 'Guardar mi consejo ▶');
  const skipBtn = h('button', { class: 'btn alt small', type: 'button' }, 'Ahora no');
  stage.replaceChildren(h('div', { class: 'card' },
    h('div', { class: 'q-kicker' }, 'Último paso'),
    h('div', { class: 'q-emoji', 'aria-hidden': 'true' }, '🔬'),
    h('div', { class: 'q-title' }, 'Escribe una recomendación para cuidar las emociones'),
    area,
    h('div', { class: 'row actions' }, saveBtn, skipBtn)));
  api.setProgress(list.length * 2, list.length * 2 + 1);
  area.focus();
  const advice = await new Promise(function (resolve) {
    saveBtn.addEventListener('click', function () { resolve(area.value.trim()); });
    skipBtn.addEventListener('click', function () { resolve(''); });
  });
  api.finish(right, total, undefined, advice ? h('p', { class: 'advice' }, 'Tu consejo: «' + advice + '»') : null);
}

/* 7 · ¡Socorro, necesitamos ayuda! */
async function gameSocorro(stage, api) {
  const cases = [
    { e: '🩹', s: 'Pablo resbala en el patio, se cae y le sangra un poco la rodilla.', what: ['Una herida pequeña', 'Una quemadura', 'Un corte muy profundo'],
      act: ['Aviso a un adulto y se limpia con agua y jabón', 'Le pongo una tirita sin limpiar la herida', 'La limpio con mi pañuelo usado'],
      w1: 'Es una herida pequeña: un rasguño.', w2: 'Lavar con agua y jabón evita infecciones. Y siempre avisamos a un adulto.' },
    { e: '🤕', s: 'A Ana le da un pelotazo en la frente y le sale un bulto.', what: ['Un chichón por un golpe', 'Una picadura', 'Un hueso roto'],
      act: ['Aviso a un adulto y pongo frío envuelto en un paño', 'Le froto el bulto con fuerza', 'Le pido que siga jugando para distraerse'],
      w1: 'Es un chichón: la piel se hincha por un golpe.', w2: 'El frío envuelto en un paño ayuda a bajar la hinchazón. Primero, avisar a un adulto.' },
    { e: '🦶', s: 'Luis salta del columpio, cae mal y le duele mucho el tobillo.', what: ['Se ha torcido el tobillo', 'Tiene un calambre', 'Se ha pinchado'],
      act: ['Le digo que no se mueva y aviso al profesor', 'Le ayudo a andar para que se le pase', 'Le quito el zapato y le muevo el pie en círculos'],
      w1: 'Con un golpe así, el tobillo puede estar torcido.', w2: 'No hay que mover la zona que duele y hay que avisar a un adulto.' },
    { e: '🚑', s: 'Sara se ha caído de la bici, no se mueve y no contesta cuando le hablan.', what: ['Una emergencia grave', 'Un susto sin importancia', 'Un juego'],
      act: ['Pido ayuda a gritos y llamo al 112 si no hay adultos cerca', 'Intento levantarla yo solo', 'Le hago beber agua para que reaccione'],
      w1: 'Si alguien no responde, es una emergencia y hay que pedir ayuda enseguida.', w2: 'El teléfono de emergencias es el 112. No la muevas ni le des nada de beber.' },
    { e: '🩸', s: 'A Marta le sangra la nariz.', what: ['Le sangra la nariz', 'Tiene mocos', 'Se ha mordido la lengua'],
      act: ['Se sienta, inclina la cabeza un poco hacia delante y se aprieta la nariz', 'Echa la cabeza hacia atrás', 'Se mete papel hasta el fondo'],
      w1: 'A veces la nariz sangra por un golpe o por sonarse fuerte.', w2: 'Con la cabeza hacia delante, la sangre no se traga. Se aprieta la parte blanda de la nariz.' }
  ];
  const qs = [];
  shuffle(cases).forEach(function (c) {
    qs.push({ emoji: c.e, kicker: '¿Qué ha pasado?', title: c.s + ' ¿Qué le ha ocurrido?', layout: 'three', why: c.w1,
      options: shuffle([{ label: c.what[0], ok: true }, { label: c.what[1], ok: false }, { label: c.what[2], ok: false }]) });
    qs.push({ emoji: c.e, kicker: '¿Cómo actúo?', title: '¿Qué haces tú? Recuerda: Proteger, Avisar, Socorrer.', layout: 'three', why: c.w2,
      options: shuffle([{ label: c.act[0], ok: true }, { label: c.act[1], ok: false }, { label: c.act[2], ok: false }]) });
  });
  const score = await runCases(stage, api, qs, 0);
  const practica = h('div', { class: 'practice' },
    h('p', {}, h('strong', {}, 'Ahora toca practicar en grupo, con tu profesor o profesora, sin pantalla.')),
    h('p', {}, h('a', { class: 'btn alt small', href: '#/juego/13' }, '⛑️ Ir a la práctica de primeros auxilios')));
  api.finish(score, qs.length, undefined, practica);
}

/* 8 · Repaso antes de abrir la consulta (cuestionario individual) */
async function gameRepaso(stage, api) {
  const items = [
    { c: 'Alimentación', e: '💧', t: '¿Qué bebida es mejor para acompañar la comida?', ok: 'Agua', ko: ['Zumo de brik', 'Refresco sin burbujas'], why: 'El agua calma la sed sin añadir azúcar.' },
    { c: 'Alimentación', e: '🍎', t: '¿Cuál es un buen almuerzo para el recreo?', ok: 'Un bocadillo y una fruta', ko: ['Un zumo de brik y unas galletas', 'Un bollo industrial'], why: 'Da energía y aporta vitaminas.' },
    { c: 'Actividad física', e: '⚽', t: '¿Para qué sirve el calentamiento?', ok: 'Para preparar el cuerpo y evitar lesiones', ko: ['Para que el partido dure más', 'Para no sudar después'], why: 'Los músculos calientes se lesionan menos.' },
    { c: 'Actividad física', e: '🎒', t: '¿Cómo es mejor llevar la mochila?', ok: 'Con las dos tiras bien ajustadas', ko: ['Con las tiras largas, muy baja en la espalda', 'Colgada de un solo hombro'], why: 'Repartir el peso y llevarla alta protege la espalda.' },
    { c: 'Descanso', e: '😴', t: '¿Cuántas horas necesita dormir un niño o una niña de tu edad?', ok: 'Entre 9 y 11 horas', ko: ['Entre 6 y 7 horas', 'Más de 13 horas'], why: 'Dormir lo necesario ayuda a crecer y a aprender.' },
    { c: 'Higiene y gérmenes', e: '🧼', t: '¿Cuándo hay que lavarse las manos?', ok: 'Antes de comer y después de ir al baño', ko: ['Solo antes de comer', 'Solo cuando me lo mandan'], why: 'Son los momentos en los que pasan más gérmenes.' },
    { c: 'Higiene y gérmenes', e: '🤧', t: 'Para no contagiar un catarro al toser, ¿qué haces?', ok: 'Me tapo con el codo', ko: ['Me tapo con la mano', 'Giro la cabeza hacia mis amigos'], why: 'Así los gérmenes no se extienden con las manos.' },
    { c: 'Emociones', e: '😠', t: 'Si estás muy enfadado, lo mejor es…', ok: 'Respirar hondo y contarlo con calma', ko: ['Guardármelo para que nadie se entere', 'Irme sin hablar con nadie'], why: 'Con calma podemos explicar lo que sentimos.' },
    { c: 'Emociones', e: '😢', t: 'Una amiga está triste. ¿Qué haces?', ok: 'La escucho y le pregunto cómo puedo ayudarla', ko: ['Le digo que no es para tanto', 'Cuento sus problemas a toda la clase'], why: 'Escuchar y acompañar es ponerse en el lugar de la otra persona.' },
    { c: 'Primeros auxilios', e: '⛑️', t: '¿Qué significan las siglas PAS?', ok: 'Proteger, Avisar y Socorrer', ko: ['Preguntar, Ayudar y Salir', 'Parar, Andar y Salir'], why: 'Son los tres pasos para actuar ante un accidente.' },
    { c: 'Primeros auxilios', e: '🚑', t: '¿A qué número se llama en una emergencia?', ok: 'Al 112', ko: ['Al 100', 'Al 911'], why: 'El 112 es el teléfono de emergencias.' },
    { c: 'Pantallas y seguridad', e: '🚫', t: '¿Qué datos no debes dar nunca a un desconocido en internet?', ok: 'Tu nombre completo, tu dirección y tu colegio', ko: ['Tu animal favorito', 'El nombre de tu juego favorito'], why: 'Los datos personales hay que protegerlos.' }
  ];
  const qs = shuffle(items).map(function (it) {
    return {
      emoji: it.e, kicker: 'Repaso', title: it.t, layout: 'three', why: it.why, cat: it.c,
      options: shuffle([{ label: it.ok, ok: true }].concat(it.ko.map(function (k) { return { label: k, ok: false }; })))
    };
  });
  const byCat = {};
  let score = 0;
  for (let i = 0; i < qs.length; i++) {
    api.setProgress(i, qs.length);
    const q = Object.assign({}, qs[i], { kicker: 'Pregunta ' + (i + 1) + ' de ' + qs.length, last: i === qs.length - 1 });
    const ok = await choice(stage, q);
    if (ok) score++;
    byCat[q.cat] = byCat[q.cat] || { ok: 0, n: 0 };
    byCat[q.cat].n++;
    if (ok) byCat[q.cat].ok++;
  }
  const resumen = h('div', { class: 'practice' },
    h('p', {}, h('strong', {}, 'Así te ha ido en cada tema:')),
    h('ul', {}, Object.keys(byCat).map(function (k) {
      const r = byCat[k];
      return h('li', {}, (r.ok === r.n ? '✅ ' : '🔁 ') + k + ': ' + r.ok + ' de ' + r.n + (r.ok === r.n ? '. ¡Lo tienes!' : '. Conviene repasarlo.'));
    })));
  api.finish(score, qs.length, undefined, resumen);
}

/* ---------- Misiones extra (ideas del grupo) ---------- */

/* 9 · Pantallas: verdadero o falso (todas las frases tienen una respuesta clara) */
function gamePantallas(stage, api) {
  const items = [
    { e: '📱', t: 'Es buena idea apagar las pantallas antes de dormir.', v: true, why: 'La luz de la pantalla nos quita el sueño.' },
    { e: '🚫', t: 'Si un desconocido me pide mi dirección en un juego, se la doy.', v: false, why: 'Nunca des datos personales. Cuéntaselo a un adulto de confianza.' },
    { e: '🍝', t: 'Puedo usar el móvil mientras como con mi familia.', v: false, why: 'Comer sin pantallas nos ayuda a masticar bien y a hablar en familia.' },
    { e: '🕹️', t: 'Pasar toda la tarde con la consola es bueno para mi cuerpo.', v: false, why: 'Necesitamos movernos, jugar al aire libre y estar con otras personas.' },
    { e: '🔎', t: 'Buscar información para un trabajo con ayuda de mi profesora es un buen uso de internet.', v: true, why: 'Usar internet para aprender, con ayuda, es un uso educativo y seguro.' },
    { e: '😰', t: 'Si algo en internet me da miedo, se lo cuento a un adulto.', v: true, why: 'Contárselo a un adulto de confianza es lo más seguro.' },
    { e: '👵', t: 'Compartir la foto de una compañera sin su permiso está bien si es graciosa.', v: false, why: 'Hay que respetar a los demás también en internet.' },
    { e: '🛏️', t: 'Las pantallas pueden quitarme el sueño.', v: true, why: 'Por eso se apagan antes de acostarse.' },
    { e: '🎮', t: 'Después de usar la tablet un rato, es bueno descansar y salir a jugar.', v: true, why: 'Descansar la vista y moverse es sano.' },
    { e: '🔒', t: 'Puedo decirles mi contraseña a mis amigos.', v: false, why: 'La contraseña es secreta. Solo se comparte con tu familia.' }
  ];
  const qs = shuffle(items).map(function (it) {
    return {
      emoji: it.e, title: it.t, layout: 'two', why: it.why,
      options: [
        { label: 'Verdadero', icon: '✅', ok: it.v },
        { label: 'Falso', icon: '❌', ok: !it.v }
      ]
    };
  });
  runChoices(stage, api, qs);
}

/* Extra · Postura y movimiento */
function gamePostura(stage, api) {
  const items = [
    { e: '🎒', t: '¿Cómo llevas la mochila?', ok: 'Con las dos tiras bien ajustadas', ko: 'Con las tiras muy largas, colgando muy baja', why: 'Repartir el peso y llevarla alta cuida tu espalda.' },
    { e: '📖', t: 'Vas a leer un rato. ¿Cómo te sientas?', ok: 'Con la espalda recta y los pies en el suelo', ko: 'Tumbado boca abajo con el cuello levantado', why: 'Una espalda recta evita dolores de cuello y de espalda.' },
    { e: '⚽', t: 'Vas a jugar un partido. ¿Qué haces antes?', ok: 'Calentar cinco minutos moviendo brazos y piernas', ko: 'Estirarme muy fuerte sin haberme movido antes', why: 'Primero hay que calentar el cuerpo, y luego se estira con suavidad.' },
    { e: '🧘', t: 'Has terminado de correr. ¿Qué es mejor?', ok: 'Caminar despacio y estirar', ko: 'Sentarme enseguida y quedarme quieto', why: 'La vuelta a la calma baja poco a poco el ritmo del corazón.' },
    { e: '💧', t: 'Estás haciendo deporte y tienes sed.', ok: 'Bebo agua', ko: 'Bebo una bebida con mucho azúcar', why: 'El agua calma la sed sin añadir azúcar.' },
    { e: '📦', t: 'Vas a levantar una caja del suelo.', ok: 'Doblo las rodillas y mantengo la espalda recta', ko: 'Me agacho con las piernas rectas y la espalda curvada', why: 'Las piernas hacen la fuerza y la espalda no se daña.' },
    { e: '📖', t: 'Llevas mucho rato sentado en clase.', ok: 'Cambio de postura y me estiro un momento', ko: 'Me quedo sin moverme toda la mañana', why: 'Cambiar de postura de vez en cuando descansa el cuerpo.' },
    { e: '🏃', t: '¿Cuánto tiempo al día conviene hacer actividad física?', ok: 'Al menos una hora', ko: 'Diez minutos', why: 'Los niños necesitan moverse al menos una hora al día.' },
    { e: '🦶', t: 'Notas un pinchazo fuerte en la pierna mientras juegas.', ok: 'Paro y aviso a un adulto', ko: 'Sigo jugando para que se me pase', why: 'Si algo duele mucho, hay que parar y avisar.' }
  ];
  const qs = shuffle(items).map(function (it) {
    return {
      emoji: it.e, title: it.t, layout: 'two', why: it.why,
      options: shuffle([{ label: it.ok, icon: '✅', ok: true }, { label: it.ko, icon: '⚠️', ok: false }])
    };
  });
  runChoices(stage, api, qs);
}

/* Juego 7 · Memoria de hábitos */
function gameMemoria(stage, api) {
  const pairs = [
    { e: '🍎', t: 'Come fruta cada día' },
    { e: '💧', t: 'Bebe agua' },
    { e: '😴', t: 'Duerme lo suficiente' },
    { e: '🪥', t: 'Cepíllate los dientes' },
    { e: '⚽', t: 'Muévete cada día' },
    { e: '🧼', t: 'Lávate las manos' },
    { e: '🥦', t: 'Come verduras' },
    { e: '😊', t: 'Cuenta cómo te sientes' }
  ];
  const deck = [];
  pairs.forEach(function (p, i) {
    deck.push({ id: i, kind: 'e', html: '<span class="big" aria-hidden="true">' + p.e + '</span>', label: p.t.replace(/^\S+\s/, '') });
    deck.push({ id: i, kind: 't', html: p.t, label: p.t });
  });
  let first = null, lock = false, moves = 0, found = 0;
  const info = h('div', { class: 'q-kicker', 'aria-live': 'polite' }, 'Intentos: 0');
  const fb = h('div', { class: 'fb', role: 'status', 'aria-live': 'polite' });
  const grid = h('div', { class: 'mem' });

  shuffle(deck).forEach(function (c) {
    const btn = h('button', { class: 'mcard', type: 'button', 'aria-label': 'Carta sin descubrir' },
      h('span', { class: 'back-f', 'aria-hidden': 'true' }, '❓'),
      h('span', { class: 'fr', html: c.html }));
    c.btn = btn;
    btn.addEventListener('click', function () {
      if (lock || btn.classList.contains('open') || btn.classList.contains('match')) return;
      btn.classList.add('open');
      btn.setAttribute('aria-label', c.kind === 'e' ? 'Dibujo: ' + pairs[c.id].t : 'Texto: ' + pairs[c.id].t);
      if (!first) { first = c; return; }
      moves++;
      info.textContent = 'Intentos: ' + moves;
      if (first.id === c.id) {
        first.btn.classList.add('match'); btn.classList.add('match');
        first = null; found++;
        sfx('good');
        fb.className = 'fb good';
        fb.textContent = '¡Pareja! ' + pairs[c.id].e + ' ' + pairs[c.id].t + '.';
        api.setProgress(found, pairs.length);
        if (found === pairs.length) {
          const stars = moves <= 14 ? 3 : moves <= 22 ? 2 : 1;
          api.finish(pairs.length, pairs.length, stars, 'Lo has conseguido en ' + moves + ' intentos.');
        }
      } else {
        sfx('bad');
        lock = true;
        const a = first;
        first = null;
        fb.className = 'fb';
        fb.textContent = '';
        setTimeout(function () {
          a.btn.classList.remove('open'); btn.classList.remove('open');
          a.btn.setAttribute('aria-label', 'Carta sin descubrir');
          btn.setAttribute('aria-label', 'Carta sin descubrir');
          lock = false;
        }, 900);
      }
    });
    grid.append(btn);
  });

  api.setProgress(0, pairs.length);
  stage.replaceChildren(h('div', { class: 'card' },
    h('div', { class: 'q-kicker' }, 'Encuentra cada dibujo con su consejo'), info, grid, fb));
}

/* Juego 8 · Prueba final: pacientes de juguete (análisis de situaciones) */
function gamePruebaFinal(stage, api) {
  const cases = [
    { e: '🐰', n: 'Un conejo de peluche solo bebe refrescos y zumos de brik, y nunca bebe agua.',
      q1: ['Bebe demasiadas bebidas azucaradas', 'Se acuesta muy tarde', 'Hace demasiado deporte'],
      q2: ['Beber agua a diario y dejar el refresco para ocasiones especiales', 'Beber todavía más zumo', 'No beber nada en el recreo'],
      w1: 'Las bebidas azucaradas llevan mucho azúcar y no hidratan como el agua.',
      w2: 'El agua es la mejor bebida para el día a día.' },
    { e: '🧸', n: 'Un osito se acuesta a las doce de la noche y por la mañana está de mal humor.',
      q1: ['No duerme las horas que necesita', 'Come demasiada fruta', 'Se lava mucho las manos'],
      q2: ['Acostarse más pronto y apagar las pantallas antes de dormir', 'Dormir la siesta todo el día', 'Tomar un refresco por la noche'],
      w1: 'Dormir poco cansa el cuerpo y cambia el humor.',
      w2: 'Una rutina de sueño regular nos ayuda a descansar mejor.' },
    { e: '🤖', n: 'Un robot grita y se enfada cuando le quitan la tablet y no sabe decir lo que siente.',
      q1: ['Usa las pantallas sin límites y no controla su enfado', 'Hace poco ejercicio', 'Se cepilla poco los dientes'],
      q2: ['Pactar un tiempo de pantalla, respirar hondo y contar cómo se siente', 'Quedarse con la tablet para que no grite', 'Gritar todavía más fuerte'],
      w1: 'Las emociones se pueden poner en palabras y las pantallas tienen un tiempo límite.',
      w2: 'Respirar y hablar de lo que sentimos nos ayuda a calmarnos.' },
    { e: '🦖', n: 'Un dinosaurio no quiere salir al patio y se pasa todo el recreo sentado.',
      q1: ['Se mueve muy poco durante el día', 'Se alimenta con demasiada verdura', 'Duerme demasiadas horas'],
      q2: ['Jugar y moverse en el recreo, como mínimo una hora al día', 'Quedarse todavía más tiempo sentado', 'Ver la tele en el patio'],
      w1: 'Los niños necesitan moverse para tener un cuerpo sano y fuerte.',
      w2: 'Se recomienda al menos 60 minutos de actividad al día.' },
    { e: '🧳', n: 'Un muñeco explorador lleva la mochila muy cargada colgada de un solo hombro y le duele la espalda.',
      q1: ['Lleva mal el peso de la mochila', 'Bebe poca agua', 'Duerme poco'],
      q2: ['Llevar solo lo necesario y usar las dos tiras bien ajustadas', 'Cargar todavía más peso', 'Llevarla arrastrando por el suelo'],
      w1: 'El peso mal repartido cansa y puede dañar la espalda.',
      w2: 'Repartir el peso en los dos hombros protege la espalda.' },
    { e: '💃', n: 'Una bailarina se ha torcido el tobillo en el patio y sigue andando como si nada.',
      q1: ['No ha parado ni ha avisado a un adulto', 'Ha bebido demasiada agua', 'Ha calentado mucho antes de bailar'],
      q2: ['Parar, no apoyar el pie y avisar a un adulto', 'Seguir bailando para que se le pase', 'Frotarse el tobillo con fuerza'],
      w1: 'Después de un golpe hay que parar y avisar.',
      w2: 'Descansar y pedir ayuda evita que la lesión empeore.' }
  ];
  const qs = [];
  shuffle(cases).forEach(function (c) {
    qs.push({
      emoji: c.e, title: c.n + ' ¿Qué hábito está mal?', layout: 'three', why: c.w1,
      options: shuffle(c.q1.map(function (t, i) { return { label: t, ok: i === 0 }; }))
    });
    qs.push({
      emoji: c.e, title: '¿Qué cambio le recomiendas?', layout: 'three', why: c.w2,
      options: shuffle(c.q2.map(function (t, i) { return { label: t, ok: i === 0 }; }))
    });
  });
  runChoices(stage, api, qs);
}

/* ---------- «Aprende primero»: tarjetas cortas antes de cada juego ---------- */
const LEARN = {
  1: [
    { e: '🧠', t: '¿Qué es un hábito?', p: 'Un hábito es algo que haces muchas veces, casi sin pensar. Hay hábitos que ayudan a tu cuerpo y otros que lo cansan o lo dañan.' },
    { e: '👍', t: 'Hábitos saludables', p: 'Comer fruta, beber agua, moverte, dormir bien y lavarte las manos cuidan tu cuerpo.' },
    { e: '🤔', t: 'Todo se puede mejorar', p: 'A veces hacemos cosas poco saludables sin darnos cuenta. Lo importante es mejorar poco a poco. ¡Nadie es perfecto!' }
  ],
  2: [
    { e: '🥦', t: 'Frutas y verduras', p: 'Te dan vitaminas y fibra. Conviene tomarlas cada día.' },
    { e: '🍞', t: 'Cereales y lácteos', p: 'El pan, el arroz y la pasta dan energía. La leche y el queso dan calcio para los huesos.' },
    { e: '🐟', t: 'Proteínas', p: 'El pescado, los huevos, las legumbres y la carne ayudan a crecer y a tener músculos fuertes.' },
    { e: '🍭', t: 'De vez en cuando', p: 'Los dulces, los refrescos y los snacks llevan mucho azúcar o sal. Son para ocasiones especiales, no para cada día.' }
  ],
  3: [
    { e: '🏃', t: 'Calentar antes de moverse', p: 'Antes de hacer ejercicio, mueve el cuello, los brazos y las piernas durante unos minutos. Así los músculos se preparan.' },
    { e: '💧', t: 'Beber agua', p: 'Cuando haces ejercicio sudas y pierdes agua. Bebe agua antes y después.' },
    { e: '🎒', t: 'Cuida tu espalda', p: 'Lleva la mochila con las dos tiras bien ajustadas, siéntate con la espalda recta y dobla las rodillas para levantar cosas.' },
    { e: '❤️', t: 'Moverse hace bien', p: 'Moverte fortalece el corazón y los huesos, te hace sentir mejor y es un buen plan para pasar tiempo con otras personas.' },
    { e: '🙂', t: 'Todos los cuerpos pueden moverse', p: 'Cada persona es distinta: unas saltan más alto y otras corren más rápido. Todas pueden jugar juntas, cada una a su ritmo.' }
  ],
  4: [
    { e: '😴', t: 'Dormir es necesario', p: 'Mientras duermes, tu cuerpo descansa y crece, y tu cerebro guarda lo que has aprendido. A tu edad conviene dormir entre 9 y 11 horas.' },
    { e: '🌙', t: 'Una rutina ayuda', p: 'Cenar pronto, cepillarte los dientes y acostarte a una hora parecida cada día te ayuda a dormirte mejor.' },
    { e: '📱', t: 'Pantallas y sueño', p: 'La luz del móvil o de la tablet despierta al cerebro. Apágalas una hora antes de dormir.' }
  ],
  5: [
    { e: '🦠', t: '¿Qué son los gérmenes?', p: 'Son seres vivos tan pequeños que solo se ven con un microscopio. Los más conocidos son las bacterias y los virus. Algunos nos ponen enfermos.' },
    { e: '🤧', t: 'Cómo se contagian', p: 'Viajan en las gotitas al toser o estornudar, en las manos sucias y al compartir vasos o cubiertos.' },
    { e: '🧼', t: 'Cómo pararlos', p: 'Lávate las manos con agua y jabón unos 20 segundos, cúbrete con el codo al toser y cepíllate los dientes.' }
  ],
  6: [
    { e: '😊', t: 'Todas las emociones valen', p: 'La alegría, la tristeza, el enfado o el miedo son normales. Ninguna es mala: nos cuentan cómo estamos.' },
    { e: '🧘', t: 'Cómo llevarlas bien', p: 'Respirar hondo, esperar un momento y contárselo a alguien de confianza ayuda a calmarnos.' },
    { e: '🙂', t: 'Ponerse en el lugar del otro', p: 'Cuando alguien está triste o enfadado, podemos escucharle y ayudarle. Eso se llama empatía.' },
    { e: '🤔', t: 'Hay muchas formas buenas', p: 'En una misma situación se pueden sentir varias emociones y hay varias ideas que ayudan. ¡Piensa en todas!' }
  ],
  7: [
    { e: '⛑️', t: 'El método PAS', p: 'P de Proteger: cuida que no haya más peligro. A de Avisar: llama a un adulto. S de Socorrer: ayuda como te diga el adulto.' },
    { e: '🚑', t: 'El 112', p: 'Es el teléfono de emergencias. Se llama si hay un accidente grave y no hay adultos cerca.' },
    { e: '🩹', t: 'Siempre con un adulto', p: 'Tú no tienes que curar a nadie solo. Lo más importante es avisar a un adulto y no mover a quien se ha hecho daño.' },
    { e: '🩸', t: 'Vídeo: cómo detener una hemorragia', p: 'Mira el vídeo con tu profesor o profesora. Fíjate en lo que hace cada persona y en por qué avisa a un adulto.', video: 'iAO4rMhWKKA' }
  ],
  8: [
    { e: '📝', t: 'Repasamos todo', p: 'Vas a contestar 12 preguntas de todos los temas: alimentación, movimiento, descanso, higiene, emociones, primeros auxilios y pantallas.' },
    { e: '🙂', t: 'Con tranquilidad', p: 'Si no sabes una respuesta, no pasa nada: te explicaré por qué. ¡Así se aprende!' }
  ],
  9: [
    { e: '📱', t: 'Las pantallas son útiles', p: 'Sirven para aprender, hablar con la familia y jugar. Lo importante es usarlas con cabeza.' },
    { e: '🔒', t: 'Datos secretos', p: 'Tu contraseña, tu dirección y tu colegio no se dan a desconocidos. Si algo te da miedo, cuéntaselo a un adulto.' },
    { e: '😴', t: 'Con medida', p: 'Descansa la vista, juega al aire libre y apaga las pantallas antes de dormir.' }
  ],
  10: [
    { e: '🎒', t: 'Espalda sana', p: 'Lleva la mochila con las dos tiras bien ajustadas y siéntate con la espalda recta y los pies en el suelo.' },
    { e: '🏃', t: 'Calentar y volver a la calma', p: 'Antes de jugar, mueve el cuerpo. Al terminar, camina despacio y estira.' },
    { e: '💧', t: 'Agua', p: 'Bebe agua cuando hagas deporte.' }
  ],
  11: [
    { e: '🧠', t: 'Repasa jugando', p: 'Vas a unir cada dibujo con su consejo. ¡Fíjate bien en dónde está cada carta!' }
  ],
  13: [
    { e: '⛑️', t: 'Repasamos el método PAS', p: 'Proteger: mirar que no haya peligro. Avisar: llamar a un adulto. Socorrer: ayudar como diga el adulto. En una emergencia grave se llama al 112.' },
    { e: '🙂', t: 'Practicamos con cuidado', p: 'Es un juego de representación: nadie se hace daño de verdad. Hacemos cada simulacro con calma y cambiamos de papel para que todos probemos.' }
  ],
  12: [
    { e: '🧸', t: 'Casos de juguetes', p: 'Cada juguete tiene un hábito que no es muy bueno. Piensa qué le pasa y cómo podría mejorar, sin culpar a nadie.' }
  ]
};

/* Visor de tarjetas: onDone se llama al terminar o al saltar */
function learnViewer(stage, cards, onDone) {
  let i = 0;
  function draw() {
    const c = cards[i];
    const last = i === cards.length - 1;
    const prev = h('button', { class: 'btn alt small', type: 'button' }, '← Anterior');
    prev.disabled = i === 0;
    prev.addEventListener('click', function () { i--; draw(); });
    const next = h('button', { class: 'btn', type: 'button' }, last ? '¡A jugar! ▶' : 'Siguiente →');
    next.addEventListener('click', function () { if (last) onDone(); else { i++; draw(); } });
    const skip = h('button', { class: 'btn alt small', type: 'button' }, 'Saltar');
    skip.addEventListener('click', onDone);
    stage.replaceChildren(h('div', { class: 'card learn' },
      h('div', { class: 'q-kicker' }, '📖 Aprende primero · tarjeta ' + (i + 1) + ' de ' + cards.length),
      h('div', { class: 'q-emoji', 'aria-hidden': 'true' }, c.e),
      h('h2', { class: 'learn-title' }, c.t),
      h('p', { class: 'learn-text' }, c.p),
      c.video ? videoNode(c.video, c.t) : null,
      h('div', { class: 'row actions' }, prev, next, skip)));
    next.focus();
  }
  draw();
}


/* ---------- Catálogo de misiones ---------- */
/* Las ocho primeras (core) son las de la guía didáctica. Las demás son ideas extra del grupo. */
const GAMES = [
  { id: 1, core: true, title: 'Detectives de la salud', sub: 'Clasifica situaciones del día a día: ¿son hábitos saludables o poco saludables?', area: 'cn', areaTxt: 'Ciencias', icon: '🕵️', color: '#d7e8ff', group: 'Individual', time: '5-10 minutos', how: 'Verás tarjetas con situaciones de la vida diaria. Arrástralas (o tócalas) hasta la zona «Saludable» o «Poco saludable» y pulsa «Comprobar».', start: gameDetectives },
  { id: 2, core: true, title: 'El plato equilibrado', sub: 'Recorre el supermercado y llena tu cesta de la compra.', area: 'cn', areaTxt: 'Ciencias + E. Física', icon: '🛒', color: '#c9f5e9', group: 'En parejas', time: '10 minutos', how: 'Pasa por cinco pasillos del supermercado y elige un producto en cada uno. En cada pasillo hay varias opciones buenas: ¡tu cesta puede ser distinta a la de tu pareja!', start: gamePlato },
  { id: 3, core: true, mov: true, title: '¡Activa tu cuerpo!', sub: 'Circuito de cuatro estaciones en el patio o en el gimnasio.', area: 'ef', areaTxt: 'Educación Física', icon: '🏃', color: '#ffe0c2', group: 'Grupos de 4-5', time: '35-45 minutos', how: 'Esta actividad se hace fuera de la pantalla. Completad las cuatro estaciones del circuito, valorad cómo os ha ido en cada una con Mucho, Bastante, Poco o Nada y contestad cuatro preguntas.', start: gameActiva },
  { id: 4, core: true, title: 'El misterio del sueño perdido', sub: 'Descubre quién duerme mejor y marca lo que ayuda a dormir bien.', area: 'cn', areaTxt: 'Ciencias', icon: '🌙', color: '#e5dcff', group: 'Individual', time: '10-15 minutos', how: 'Decide quién tiene mejores hábitos de descanso, descubre por qué está cansado Mateo y marca todo lo que ayuda a dormir bien.', start: gameSueno },
  { id: 5, core: true, title: '¡Alerta gérmenes!', sub: 'Aprende cómo se contagian los gérmenes y cómo evitarlos.', area: 'cn', areaTxt: 'Ciencias', icon: '🦠', color: '#d4f7d4', group: 'Individual y en clase', time: '25-30 minutos', how: 'Contesta diez preguntas sobre gérmenes e higiene, haced un experimento en clase e investiga con ayuda de un adulto.', start: gameGermenes },
  { id: 6, core: true, title: 'Laboratorio de las emociones', sub: 'Ayuda a distintos personajes a entender y llevar bien lo que sienten.', area: 'cn', areaTxt: 'Ciencias', icon: '🔬', color: '#ffd9e8', group: 'Individual', time: '15 minutos', how: 'En cada situación marca todas las emociones que puede sentir el personaje y todas las ideas que le ayudarían a llevarlo bien. Al final escribirás tu propio consejo.', start: gameLaboratorio },
  { id: 7, core: true, title: '¡Socorro, necesitamos ayuda!', sub: 'Identifica qué ha pasado y cómo actuar con el método PAS.', area: 'ef', areaTxt: 'E. Física + Ciencias', icon: '⛑️', color: '#ffd0d0', group: 'Individual + grupo', time: '15 minutos + práctica', how: 'PAS significa Proteger, Avisar y Socorrer. En cada caso, primero identifica qué ha ocurrido y después elige cómo actuar. Después, practicaréis en grupo.', start: gameSocorro },
  { id: 8, core: true, title: 'Repaso antes de abrir la consulta', sub: 'Un cuestionario con todo lo que has aprendido para entrar en la consulta.', area: 'cn', areaTxt: 'Ciencias + E. Física', icon: '📝', color: '#fff0a8', group: 'Individual', time: '15 minutos', how: 'Doce preguntas de todos los temas. Al final verás en qué temas lo tienes claro y cuáles te conviene repasar.', start: gameRepaso },
  { id: 9, core: false, title: 'Pantallas: ¿verdadero o falso?', sub: 'Decide si cada frase sobre el uso de las pantallas es verdadera o falsa.', area: 'cn', areaTxt: 'Ciencias', icon: '📱', color: '#d7e8ff', group: 'Individual', time: '10 minutos', how: 'Lee cada frase y elige «Verdadero» o «Falso». Después te explicaré por qué.', start: gamePantallas },
  { id: 10, core: false, title: 'Postura y movimiento', sub: 'Mochila, calentamiento y espalda recta: elige lo que cuida tu cuerpo.', area: 'ef', areaTxt: 'Educación Física', icon: '🧘', color: '#ffe0c2', group: 'Individual', time: '10 minutos', how: 'En cada situación hay una opción que cuida tu cuerpo y otra que no. ¡Encuéntrala!', start: gamePostura },
  { id: 11, core: false, title: 'Memoria de hábitos', sub: 'Encuentra las parejas de dibujo y consejo con el menor número de intentos.', area: 'cn', areaTxt: 'Ciencias', icon: '🧠', color: '#e5dcff', group: 'Individual o en parejas', time: '10 minutos', how: 'Da la vuelta a dos cartas. Si son pareja, se quedan abiertas. Menos intentos, más estrellas.', start: gameMemoria },
  { id: 12, core: false, title: 'Casos de juguete: ¿qué hábito falla?', sub: 'Analiza seis casos de juguetes: qué hábito falla y cómo mejorarlo.', area: 'cn', areaTxt: 'Ciencias + E. Física', icon: '🧸', color: '#fff0a8', group: 'Individual', time: '20 minutos', how: 'Cada juguete tiene un problema de hábitos. Descubre qué le pasa y qué cambio le recomiendas.', start: gamePruebaFinal },
  { id: 13, core: false, mov: true, title: 'Práctica de primeros auxilios', sub: 'Simulacro en grupo para practicar el método PAS con tu profesor o profesora.', area: 'ef', areaTxt: 'E. Física + Ciencias', icon: '⛑️', color: '#ffd0d0', group: 'En grupos', time: '20 minutos', how: 'Se hace fuera de la pantalla, con tu profesor o profesora. Practicad cuatro simulacros y valorad cómo os ha ido en cada uno.', start: gameSimulacro }
];
const CORE = GAMES.filter(function (g) { return g.core; });
const MAX_STARS = GAMES.length * 3;

function coreDone() {
  return CORE.every(function (g) { return progress.stars[g.id]; });
}
function consultaOpen() {
  return coreDone() || !!progress.unlocked;
}

/* ---------- Páginas ---------- */
function missionCard(g) {
  const s = progress.stars[g.id] || 0;
  return h('li', {},
    h('a', { class: 'mission', href: '#/juego/' + g.id, style: '--c:' + g.color },
      h('span', { class: 'num' }, (g.core ? 'Misión ' + g.id : '') + (g.core && g.mov ? ' · ' : '') + (g.mov ? 'Sin pantalla' : (g.core ? '' : 'Extra'))),
      h('span', { class: 'ico', 'aria-hidden': 'true' }, g.icon),
      h('h3', {}, g.title),
      h('p', { class: 'sub' }, g.sub),
      h('span', {}, h('span', { class: 'chip ' + g.area }, g.areaTxt)),
      h('span', { class: 'stars', 'aria-label': s + ' de 3 estrellas' }, starsText(s)),
      s ? h('span', { class: 'done' }, 'Completada') : null
    ));
}

function pageInicio(main) {
  const done = Object.keys(progress.stars).length;
  main.append(
    h('section', { class: 'hero' },
      h('div', { class: 'doctora' }, h('div', { class: 'floaties', 'aria-hidden': 'true', html: '<span>🍎</span><span>⚽</span><span>⭐</span><span>💧</span><span>🧠</span>' }), h('div', { html: doctoraImg() })),
      h('div', { class: 'bubble' },
        h('p', {}, '¡Hola, ayudante! Soy la ', h('strong', {}, 'Doctora Juguetes'), '. Voy a abrir mi consulta y necesito un equipo de detectives de la salud.'),
        h('div', { class: 'reto' }, '¿Qué necesita nuestro cuerpo para estar sano?'),
        h('p', {}, 'Supera las 8 misiones, consigue estrellas y ayúdame a atender a mis pacientes en la consulta.'),
        h('div', { class: 'row' },
          h('a', { class: 'btn', href: '#/misiones' }, done ? 'Seguir jugando ▶' : '¡Empezar! ▶'),
          h('a', { class: 'btn alt', href: '#/inicial' }, '¿Qué sabes ya?'),
          h('a', { class: 'btn alt', href: '#/consulta' }, 'Ir a la consulta'))
      )
    ),
    h('ol', { class: 'steps' },
      h('li', {}, h('span', { class: 'n' }, '1'), h('strong', {}, 'Juega'), h('p', {}, 'Ocho misiones para aprender hábitos saludables, y algunas extra.')),
      h('li', {}, h('span', { class: 'n' }, '2'), h('strong', {}, 'Consigue estrellas'), h('p', {}, 'Cada misión da hasta tres estrellas. ¡Puedes repetirlas!')),
      h('li', {}, h('span', { class: 'n' }, '3'), h('strong', {}, 'Abre la consulta'), h('p', {}, 'Con tu grupo, atiende a los pacientes y rellena su ficha de resolución de casos.'))
    )
  );
}

function pageMisiones(main) {
  const total = totalStars();
  const bar = h('div', { class: 'prog', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(MAX_STARS), 'aria-valuenow': String(total), 'aria-label': 'Estrellas conseguidas' },
    h('div', {}));
  bar.firstChild.style.width = Math.round(total / MAX_STARS * 100) + '%';
  const open = consultaOpen();
  const digital = CORE.filter(function (g) { return !g.mov; });
  const mov = GAMES.filter(function (g) { return g.mov; });
  const extras = GAMES.filter(function (g) { return !g.core && !g.mov; });
  main.append(
    h('h1', {}, 'Mapa de misiones'),
    h('p', {}, 'Puedes empezar por la que quieras. Cuando superes las 8 misiones principales se abrirá la consulta.'),
    bar,
    h('p', { class: 'legend' }, total + ' de ' + MAX_STARS + ' estrellas'),
    albumNode(),
    h('h2', { style: 'margin-top:26px' }, 'Misiones con pantalla'),
    h('ul', { class: 'grid' }, digital.map(missionCard)),
    h('h2', { style: 'margin-top:30px' }, 'Actividades de movimiento (sin pantalla)'),
    h('p', { class: 'legend' }, 'Se hacen en el patio, el gimnasio o el aula con tu profesor o profesora. Después las valoras aquí con Mucho, Bastante, Poco o Nada.'),
    h('ul', { class: 'grid' }, mov.map(missionCard)),
    h('h2', { style: 'margin-top:30px' }, 'Misiones extra'),
    h('p', { class: 'legend' }, 'Son opcionales: te dan más estrellas y más práctica.'),
    h('ul', { class: 'grid' }, extras.map(missionCard).concat([
      h('li', {}, h('a', { class: 'mission', href: '#/circuito', style: '--c:#fff0a8' },
        h('span', { class: 'num' }, 'Extra'),
        h('span', { class: 'ico', 'aria-hidden': 'true' }, '🎪'),
        h('h3', {}, 'El Circuito de la Salud'),
        h('p', { class: 'sub' }, 'Otra idea de proyecto: construir seis estaciones para enseñar a otros cursos.'),
        h('span', {}, h('span', { class: 'chip cn' }, 'Proyecto')),
        h('span', { class: 'done' }, 'Ver la propuesta')))
    ])),
    h('h2', { style: 'margin-top:30px' }, 'Actividad final'),
    h('ul', { class: 'grid' }, [
      h('li', {}, h('a', { class: 'mission', href: '#/mural', style: '--c:#ffe0c2' },
        h('span', { class: 'num' }, 'Después de la consulta'),
        h('span', { class: 'ico', 'aria-hidden': 'true' }, '🎨'),
        h('h3', {}, 'Nuestro mural de hábitos saludables'),
        h('p', { class: 'sub' }, 'Entre toda la clase, un mural con los consejos de cada grupo.'),
        h('span', {}, h('span', { class: 'chip ef' }, 'Sin pantalla')),
        h('span', { class: 'done' }, 'Ver la actividad'))),
      h('li', {}, h('a', { class: 'mission', href: '#/autoevaluacion', style: '--c:#d9f0ff' },
        h('span', { class: 'num' }, 'Para terminar'),
        h('span', { class: 'ico', 'aria-hidden': 'true' }, '📝'),
        h('h3', {}, 'Mi autoevaluación'),
        h('p', { class: 'sub' }, 'Piensa en lo que has aprendido y en cómo ha sido tu experiencia.'),
        h('span', {}, h('span', { class: 'chip cn' }, 'Individual')),
        h('span', { class: 'done' }, 'Rellenar')))
    ]),
    h('p', { class: 'row', style: 'margin-top:26px' },
      h('a', { class: 'btn' + (open ? '' : ' alt'), href: '#/consulta' }, (open ? '🏥 Abrir la consulta' : '🔒 La consulta (se abre al superar las 8 misiones)')),
      h('a', { class: 'btn green', href: '#/diploma' }, '🏅 Mi diploma'),
      total || progress.unlocked ? h('button', { class: 'btn alt', type: 'button', onclick: resetProgress }, '🗑️ Borrar mi progreso') : null)
  );
}

const STORIES = {
  1: 'Bruno, el conejo, y sus amigos no saben qué hábitos son buenos para ellos. ¡Ayúdales a clasificarlos!',
  2: 'Bruno quiere hacer la compra de la semana. ¡Ayúdale a llenar su cesta!',
  3: 'Dino, el dinosaurio, necesita moverse. ¡Vamos al patio a completar el circuito!',
  4: 'Mateo está agotado y nadie sabe por qué. ¡Resuelve el misterio del sueño perdido!',
  5: '¡Alerta! Hay gérmenes por todas partes. Ayúdame a pararlos.',
  6: 'En mi laboratorio estudio las emociones. ¿Me ayudas a entender a mis pacientes?',
  7: '¡Ha habido un accidente en el patio! Necesito ayudantes que sepan qué hacer.',
  8: 'Mañana abro la consulta. Antes de empezar, ¡demuéstrame todo lo que sabes!',
  9: 'Robi, el robot, tiene muchas dudas sobre las pantallas. ¿Puedes decirle qué frases son verdaderas?',
  10: 'Max, el muñeco explorador, no cuida su espalda. ¡Dale buenos consejos!',
  11: 'Mis cartas de hábitos se han mezclado. ¿Puedes volver a juntar las parejas?',
  12: 'Seis juguetes necesitan vuestros consejos. ¿Cuál tendrá el problema más curioso?',
  13: '¡Hora de practicar! La Doctora Juguetes necesita ayudantes que sepan actuar con calma cuando alguien se hace daño.'
};

function albumNode() {
  const got = GAMES.filter(function (g) { return progress.stars[g.id]; }).length;
  return h('section', { class: 'album-box', 'aria-label': 'Álbum de pegatinas' },
    h('h2', {}, 'Mi álbum de pegatinas'),
    h('p', { class: 'legend' }, got + ' de ' + GAMES.length + ' pegatinas. Consigue una en cada misión.'),
    h('ul', { class: 'album' }, GAMES.map(function (g) {
      const on = !!progress.stars[g.id];
      return h('li', { class: 'sticker' + (on ? ' on' : ''), title: on ? g.title : 'Pegatina por conseguir' },
        h('span', { 'aria-hidden': 'true' }, on ? g.icon : '❓'),
        h('span', { class: 'sr-only' }, on ? g.title + ': conseguida' : 'Pegatina sin conseguir'));
    })));
}

function renderGame(id) {
  const g = GAMES.find(function (x) { return x.id === id; });
  if (!g) { location.hash = '#/misiones'; return; }
  const main = $('#main');
  main.replaceChildren();
  const barIn = h('div', { class: 'bar-in' });
  const stage = h('section', { class: 'stage', 'aria-label': 'Zona de juego' });
  let current = null;                       // la partida en curso; al reiniciar, la anterior deja de tener efecto
  const restartBtn = h('button', { class: 'btn alt small', type: 'button' }, '↻ Reiniciar');
  restartBtn.hidden = true;
  restartBtn.addEventListener('click', function () { launch(); });
  main.append(
    h('div', { class: 'toolbar' },
      h('a', { class: 'back', href: '#/misiones' }, '← Mapa de misiones'),
      restartBtn),
    h('h1', { class: 'game-title' }, h('span', { 'aria-hidden': 'true' }, g.icon), g.title),
    h('div', { class: 'bar', 'aria-hidden': 'true' }, barIn),
    stage
  );

  function makeApi() {
    const api = {
      alive: true,
      setProgress: function (i, n) {
        if (!api.alive) return;
        barIn.style.width = Math.round(i / n * 100) + '%';
      },
      finish: function (score, max, starsOverride, extra) {
        if (!api.alive) return;
        const stars = starsOverride || starsFromRatio(score, max);
        const prev = progress.stars[g.id] || 0;
        progress.stars[g.id] = Math.max(prev, stars);
        saveProgress();
        updateScore();
        barIn.style.width = '100%';
        sfx(stars === 3 ? 'win' : 'good');
        if (stars === 3) confetti();
        const msg = stars === 3 ? '¡Perfecto! Eres un gran detective de la salud.'
          : stars === 2 ? '¡Muy bien! Casi lo tienes todo. ¿Te animas a mejorarlo?'
          : 'Buen intento. Repásalo y vuelve a jugar para conseguir más estrellas.';
        const nextGame = GAMES.find(function (x) { return x.id === g.id + 1; });
        const openNow = g.core && coreDone();
        stage.replaceChildren(h('div', { class: 'card result' },
          h('div', { class: 'big-stars pop', 'aria-label': stars + ' de 3 estrellas' }, starsText(stars)),
          h('h2', {}, 'Misión superada'),
          h('p', {}, score + ' de ' + max + ' aciertos. ' + (typeof extra === 'string' ? extra : '')),
          h('p', {}, msg),
          prev === 0 ? h('p', { class: 'sticker-new pop' }, '🎉 ¡Nueva pegatina para tu álbum: ' + g.icon + ' ' + g.title + '!')
            : (stars > prev ? h('p', { class: 'sticker-new pop' }, '⭐ ¡Has mejorado tu récord!') : null),
          extra && typeof extra !== 'string' ? h('div', { class: 'extra' }, extra) : null,
          openNow ? h('p', { class: 'unlock' }, '🔓 ¡Has superado las 8 misiones! La consulta de la Doctora Juguetes ya está abierta.') : null,
          h('div', { class: 'row', style: 'justify-content:center' },
            h('button', { class: 'btn alt', type: 'button', onclick: function () { launch(); } }, '↻ Repetir'),
            openNow
              ? h('a', { class: 'btn', href: '#/consulta' }, '🏥 Ir a la consulta')
              : (nextGame ? h('a', { class: 'btn', href: '#/juego/' + nextGame.id }, 'Siguiente misión ▶') : h('a', { class: 'btn', href: '#/misiones' }, 'Mapa de misiones')),
            h('a', { class: 'btn alt', href: '#/misiones' }, 'Mapa'))
        ));
        stage.querySelector('.btn').focus();
      }
    };
    return api;
  }

  function launch() {
    if (current) current.alive = false;
    current = makeApi();
    streak = 0;
    barIn.style.width = '0%';
    restartBtn.hidden = false;
    g.start(stage, current);
  }

  stage.replaceChildren(h('div', { class: 'card' },
    h('div', { class: 'story' },
      h('img', { class: 'fb-doc', src: 'img/woman-health-worker.png', alt: '', width: '64', height: '64' }),
      h('p', {}, STORIES[g.id] || '')),
    h('p', {}, h('span', { class: 'chip ' + g.area }, g.areaTxt), h('span', { class: 'chip' }, g.group), h('span', { class: 'chip' }, '⏱ ' + g.time)),
    h('h2', {}, 'Cómo se juega'),
    h('p', {}, g.how),
    h('div', { class: 'row' },
      LEARN[g.id] ? h('button', { class: 'btn', type: 'button', onclick: function () { learnViewer(stage, LEARN[g.id], launch); } }, '📖 Aprende primero ▶') : null,
      h('button', { class: LEARN[g.id] ? 'btn alt' : 'btn', type: 'button', onclick: launch }, LEARN[g.id] ? 'Ya lo sé, ¡a jugar!' : '¡Jugar! ▶'))
  ));
}

/* ---------- Reto final: la consulta saludable ---------- */
const PATIENTS = [
  { id: 'bruno', e: '🐰', n: 'Bruno, el conejo', d: 'Casi no come fruta ni verdura y bebe refrescos y zumos de brik a todas horas. Nunca bebe agua.', tema: 'Alimentación' },
  { id: 'dino', e: '🦖', n: 'Dino, el dinosaurio', d: 'Pasa casi todo el día sentado, no hace actividad física y le cuesta mucho descansar por las noches.', tema: 'Actividad física y descanso' },
  { id: 'robi', e: '🤖', n: 'Robi, el robot', d: 'Pasa horas con la tablet y se enfada y grita cuando se la quitan. No sabe explicar cómo se siente.', tema: 'Pantallas y emociones' },
  { id: 'teo', e: '🧸', n: 'Teo, el osito', d: 'Se acuesta a las doce de la noche, no se cepilla los dientes por la noche y por la mañana está de mal humor.', tema: 'Descanso e higiene' },
  { id: 'max', e: '🧳', n: 'Max, el muñeco explorador', d: 'Lleva la mochila muy cargada colgada de un solo hombro y le duele la espalda. Además, no calienta antes de jugar al fútbol.', tema: 'Postura y movimiento' },
  { id: 'lola', e: '💃', n: 'Lola, la bailarina', d: 'Se ha torcido el tobillo en el patio y sigue andando como si nada. Sus amigos no saben qué hacer.', tema: 'Primeros auxilios' }
];
const FICHA_CAMPOS = [
  { k: 'problemas', t: '1. Problemas y hábitos poco saludables', ph: 'Por ejemplo: «El paciente no…»' },
  { k: 'efectos', t: '2. ¿Cómo pueden afectar a su salud?', ph: 'Por ejemplo: «Esto puede hacer que…»' },
  { k: 'recomendaciones', t: '3. Recomendaciones para mejorar su bienestar', ph: 'Por ejemplo: «Le recomendamos que…»' },
  { k: 'prevencion', t: '4. Medidas de prevención o actuación adecuadas', ph: 'Por ejemplo: «Para evitarlo, debe…»' }
];

const FICHA_PISTAS = {
  problemas: 'Pista: ¿qué hace mal el paciente? Buscad al menos dos hábitos.',
  efectos: 'Pista: ¿qué le puede pasar al cuerpo o al ánimo si sigue así?',
  recomendaciones: 'Pista: escribid tres consejos fáciles de cumplir.',
  prevencion: 'Pista: ¿qué debería hacer cada día para no volver a tener el problema? Si hay un accidente, ¿qué hacemos?'
};

function fichaGet(id, k) {
  try { return localStorage.getItem('cuerpoWQ.ficha.' + id + '.' + k) || ''; } catch (e) { return ''; }
}
function fichaSet(id, k, v) {
  try { localStorage.setItem('cuerpoWQ.ficha.' + id + '.' + k, v); } catch (e) { /* nada */ }
}

function pageConsulta(main, patientId) {
  main.append(h('h1', {}, '🏥 La consulta saludable'));
  if (!consultaOpen()) {
    const faltan = CORE.filter(function (g) { return !progress.stars[g.id]; });
    main.append(h('div', { class: 'card' },
      h('div', { class: 'q-emoji', 'aria-hidden': 'true' }, '🔒'),
      h('h2', { style: 'text-align:center' }, 'La consulta todavía está cerrada'),
      h('p', {}, 'La Doctora Juguetes abrirá su consulta cuando hayas superado las 8 misiones principales. Te faltan ' + faltan.length + ':'),
      h('ul', {}, faltan.map(function (g) { return h('li', {}, h('a', { href: '#/juego/' + g.id }, g.icon + ' ' + g.title)); })),
      h('p', { class: 'row' }, h('a', { class: 'btn', href: '#/misiones' }, 'Ir al mapa de misiones'))));
    return;
  }
  const p = patientId ? PATIENTS.find(function (x) { return x.id === patientId; }) : null;
  if (!p) {
    main.append(
      h('div', { class: 'card' },
        h('p', {}, h('strong', {}, '¡Misiones superadas! '), 'Ya podéis abrir la consulta. Cada grupo atiende a un paciente: analiza su caso, descubre qué hábitos tiene que mejorar y completa su ', h('strong', {}, 'ficha de resolución de casos'), '.'),
        h('p', {}, 'Después, cada grupo expondrá su ficha y sus recomendaciones a la clase.')),
      h('h2', { style: 'margin-top:24px' }, 'Pacientes en la sala de espera'),
      h('ul', { class: 'grid' }, PATIENTS.map(function (x, i) {
        return h('li', {}, h('a', { class: 'mission', href: '#/consulta/' + x.id, style: '--c:' + ['#d7e8ff', '#ffe0c2', '#e5dcff', '#ffd9e8', '#c9f5e9', '#fff0a8'][i % 6] },
          h('span', { class: 'num' }, 'Paciente ' + (i + 1)),
          h('span', { class: 'ico', 'aria-hidden': 'true' }, x.e),
          h('h3', {}, x.n),
          h('p', { class: 'sub' }, x.d),
          h('span', {}, h('span', { class: 'chip cn' }, x.tema)),
          h('span', { class: 'done' }, 'Atender a este paciente')));
      }))
    );
    return;
  }
  const idx = PATIENTS.indexOf(p) + 1;
  const area = {};
  main.append(
    h('div', { class: 'toolbar no-print' }, h('a', { class: 'back', href: '#/consulta' }, '← Sala de espera')),
    h('div', { class: 'card ficha' },
      h('div', { class: 'ficha-head' },
        h('div', { class: 'e', 'aria-hidden': 'true' }, p.e),
        h('div', {}, h('div', { class: 'q-kicker' }, 'Ficha de resolución de casos · Paciente ' + idx), h('h2', { style: 'margin:0' }, p.n), h('p', {}, p.d))),
      h('label', { class: 'campo' }, h('span', {}, 'Nombres del grupo'),
        (function () { const i = h('input', { type: 'text', maxlength: '120', placeholder: 'Escribid aquí vuestros nombres' }); i.value = fichaGet(p.id, 'grupo'); i.addEventListener('input', function () { fichaSet(p.id, 'grupo', i.value); }); return i; })()),
      rolesNode(p),
      FICHA_CAMPOS.map(function (c) {
        const t = h('textarea', { rows: '4', maxlength: '600', placeholder: c.ph });
        t.value = fichaGet(p.id, c.k);
        t.addEventListener('input', function () { fichaSet(p.id, c.k, t.value); });
        area[c.k] = t;
        return h('label', { class: 'campo' }, h('span', {}, c.t), h('small', { class: 'pista' }, FICHA_PISTAS[c.k]), t);
      }),
      h('p', { class: 'hint no-print' }, 'Lo que escribáis se guarda en este dispositivo mientras trabajáis. Para entregarlo, imprimid la ficha o guardadla como PDF.'),
      h('div', { class: 'row no-print' },
        h('button', { class: 'btn green', type: 'button', onclick: function () { window.print(); } }, '🖨️ Imprimir o guardar como PDF'),
        h('button', { class: 'btn alt small', type: 'button', onclick: function () {
          askConfirm('¿Borrar la ficha?', 'Se borrará todo lo que habéis escrito de este paciente.', 'Sí, borrar').then(function (ok) {
            if (!ok) return;
            FICHA_CAMPOS.forEach(function (c) { fichaSet(p.id, c.k, ''); area[c.k].value = ''; });
            fichaSet(p.id, 'grupo', '');
            ROLES.forEach(function (r) { fichaSet(p.id, 'rol_' + r.k, ''); });
            route();
          });
        } }, '🗑️ Borrar la ficha')))
    ,
    h('div', { class: 'card no-print', style: 'margin-top:18px' },
      h('strong', {}, '🎤 Para la exposición: '), 'preparad cómo explicaréis a la clase qué le pasa a vuestro paciente, por qué es importante cambiarlo y qué le recomendáis.'),
    modeloNode(p),
    muralCard()
  );
}

/* ---------- Reparto de responsabilidades en el equipo ---------- */
const ROLES = [
  { k: 'coord', t: 'Coordinador o coordinadora', d: 'organiza el trabajo y da la palabra a cada persona.' },
  { k: 'portavoz', t: 'Portavoz', d: 'explica el caso a la clase.' },
  { k: 'secretario', t: 'Secretario o secretaria', d: 'escribe las ideas del grupo en la ficha.' },
  { k: 'materiales', t: 'Responsable de materiales', d: 'prepara el material y revisa que la ficha esté bien escrita.' },
  { k: 'investiga', t: 'Investigador o investigadora (grupos de 5)', d: 'busca información con ayuda del docente.' }
];

function rolesNode(p) {
  return h('fieldset', { class: 'roles' },
    h('legend', {}, 'Repartimos el trabajo'),
    h('p', { class: 'hint' }, 'Cada persona tiene un papel. Cambiad los papeles en cada caso para que todas y todos probéis.'),
    ROLES.map(function (r) {
      const i = h('input', { type: 'text', maxlength: '60', placeholder: 'Nombre' });
      i.value = fichaGet(p.id, 'rol_' + r.k);
      i.addEventListener('input', function () { fichaSet(p.id, 'rol_' + r.k, i.value); });
      return h('label', { class: 'campo rol' }, h('span', {}, r.t + ': ', h('small', {}, r.d)), i);
    }));
}

/* ---------- Ejemplos de respuesta para la ficha ---------- */
const MODELOS = {
  bruno: { problemas: 'Casi no come fruta ni verdura, bebe refrescos y zumos de brik y no bebe agua.', efectos: 'Puede tener menos energía, más caries y no recibir las vitaminas que necesita para crecer.', recomendaciones: 'Comer fruta y verdura cada día, beber agua con las comidas y dejar los refrescos para ocasiones especiales.', prevencion: 'Preparar con su familia un menú variado y llevar fruta de almuerzo al colegio.' },
  dino: { problemas: 'Pasa casi todo el día sentado y duerme mal.', efectos: 'Sus músculos y sus huesos se fortalecen menos y se cansa antes. Dormir mal le pone de mal humor.', recomendaciones: 'Jugar y moverse al menos una hora al día y acostarse a una hora parecida cada noche.', prevencion: 'Salir al patio en el recreo, apagar las pantallas antes de dormir y apuntarse a una actividad que le guste.' },
  robi: { problemas: 'Pasa horas con la tablet y se enfada cuando se la quitan. No sabe explicar lo que siente.', efectos: 'Se mueve poco, duerme peor y le cuesta calmarse y hablar de sus emociones.', recomendaciones: 'Pactar un tiempo de pantalla, respirar hondo cuando se enfade y contar cómo se siente a alguien de confianza.', prevencion: 'Tener ratos del día sin pantallas, jugar con otras personas y usar un reloj para saber cuándo termina el tiempo.' },
  teo: { problemas: 'Se acuesta tarde, no se cepilla los dientes por la noche y por la mañana está de mal humor.', efectos: 'Duerme pocas horas, puede tener caries y está cansado y de mal humor.', recomendaciones: 'Acostarse antes, cepillarse los dientes después de cenar y apagar las pantallas una hora antes.', prevencion: 'Crear una rutina de noche: cenar, cepillarse los dientes, leer un cuento y a dormir.' },
  max: { problemas: 'Lleva la mochila muy cargada colgada de un solo hombro y no calienta antes de jugar.', efectos: 'La espalda se resiente y los músculos pueden lesionarse si no preparan el cuerpo.', recomendaciones: 'Llevar la mochila con las dos tiras y solo lo necesario, y calentar cinco minutos antes de jugar.', prevencion: 'Revisar la mochila cada día y hacer siempre calentamiento y vuelta a la calma.' },
  lola: { problemas: 'Se ha torcido el tobillo y sigue andando como si nada. Sus amigos no saben qué hacer.', efectos: 'Si sigue apoyando el pie, la lesión puede empeorar y dolerle más.', recomendaciones: 'Parar, no apoyar el pie y avisar a un adulto.', prevencion: 'Recordar el método PAS (Proteger, Avisar, Socorrer) y calentar antes de jugar para evitar lesiones.' }
};

function modeloNode(p) {
  const m = MODELOS[p.id];
  if (!m) return null;
  return h('details', { class: 'card no-print modelo', style: 'margin-top:14px' },
    h('summary', {}, '💡 Ver un ejemplo de cómo lo haría la Doctora Juguetes'),
    h('p', { class: 'hint' }, 'Intentadlo primero vosotros. Vuestra ficha puede ser distinta y también estar bien.'),
    FICHA_CAMPOS.map(function (c) { return h('p', {}, h('strong', {}, c.t + ': '), m[c.k]); }));
}

/* ---------- ¿Qué sabes ya? (conocimientos previos) ---------- */
function pageInicial(main) {
  main.append(h('h1', {}, '🤔 ¿Qué sabes ya?'));
  const stage = h('section', { class: 'stage', 'aria-label': 'Conocimientos previos' });
  main.append(stage);
  pickMany(stage, {
    kicker: 'Antes de empezar', emoji: '🧠', layout: 'two', last: true,
    title: '¿Qué necesita nuestro cuerpo para estar sano? Marca todo lo que creas.',
    why: 'En las misiones descubrirás por qué es importante cada cosa.',
    wrongText: 'No ayudan a estar sano', missText: 'También hacía falta',
    options: shuffle([
      { label: 'Comer de forma variada', icon: '🥗', ok: true },
      { label: 'Dormir lo suficiente', icon: '😴', ok: true },
      { label: 'Moverse y jugar', icon: '⚽', ok: true },
      { label: 'Lavarse las manos y los dientes', icon: '🧼', ok: true },
      { label: 'Beber agua', icon: '💧', ok: true },
      { label: 'Contar lo que sentimos', icon: '😊', ok: true },
      { label: 'Comer dulces todos los días', icon: '🍭', ok: false },
      { label: 'Pasar todo el día con una pantalla', icon: '📱', ok: false }
    ])
  }).then(function (r) {
    stage.replaceChildren(h('div', { class: 'card result' },
      h('div', { class: 'q-emoji', 'aria-hidden': 'true' }, '🩺'),
      h('h2', {}, '¡Buen comienzo!'),
      h('p', {}, 'Has acertado ' + r.right + ' de ' + r.n + '. En las misiones vamos a comprobar y a aprender mucho más.'),
      h('div', { class: 'row', style: 'justify-content:center' },
        h('a', { class: 'btn', href: '#/misiones' }, 'Ir a las misiones ▶'))));
  });
}

/* ---------- Hojas para imprimir (docentes) ---------- */
const NIVELES = ['Conseguido', 'En proceso', 'Necesita mejorar'];

function hojaTabla(cabeceras, filas) {
  return h('table', { class: 'hoja' },
    h('thead', {}, h('tr', {}, cabeceras.map(function (c) { return h('th', {}, c); }))),
    h('tbody', {}, filas.map(function (f) { return h('tr', {}, f.map(function (c, i) { return h(i === 0 ? 'th' : 'td', { scope: i === 0 ? 'row' : null }, c); })); })));
}

function pageHoja(main, which) {
  const volver = h('div', { class: 'toolbar no-print' },
    h('a', { class: 'back', href: '#/docentes' }, '← Docentes'),
    h('button', { class: 'btn green small', type: 'button', onclick: function () { window.print(); } }, '🖨️ Imprimir'));
  const caja = '☐';
  const cabecera = function (campos) {
    return h('p', { class: 'hoja-campos' }, campos.map(function (c) { return h('span', {}, c + ': ______________________'); }));
  };
  if (which === 'seguimiento') {
    const filas = CORE.map(function (g) { return [g.title].concat(NIVELES.map(function () { return caja; })).concat(['']); })
      .concat(['Reto final: abrimos nuestra consulta saludable', 'Práctica de primeros auxilios', 'Mural final'].map(function (t) { return [t].concat(NIVELES.map(function () { return caja; })).concat(['']); }));
    main.append(volver, h('div', { class: 'hoja-page' },
      h('h1', {}, 'Hoja de seguimiento individual'),
      cabecera(['Alumno o alumna', 'Fecha']),
      hojaTabla(['Actividad'].concat(NIVELES).concat(['Observaciones']), filas),
      h('p', { class: 'hint' }, 'Marca un nivel por actividad. La web no guarda los resultados del alumnado: esta hoja recoge las evidencias.')));
    return;
  }
  if (which === 'rubrica') {
    const R = [
      ['Identifica los problemas de salud', 'Encuentra todos los hábitos que hay que mejorar y los nombra con claridad.', 'Encuentra algunos o los nombra de forma poco clara.', 'Le cuesta encontrar los hábitos que hay que mejorar.'],
      ['Explica las consecuencias', 'Explica con sus palabras cómo afectan al cuerpo o al ánimo.', 'Explica alguna consecuencia, pero poco concreta.', 'No explica las consecuencias.'],
      ['Propone recomendaciones saludables', 'Propone al menos tres consejos realistas y fáciles de cumplir.', 'Propone uno o dos consejos, o poco concretos.', 'No propone consejos o no son adecuados.'],
      ['Propone medidas de prevención o actuación', 'Indica qué hacer cada día para evitar el problema o cómo actuar si hay un accidente.', 'Indica alguna medida, pero incompleta.', 'No indica medidas.'],
      ['Exposición y trabajo en equipo', 'Explican con claridad a la clase y todas las personas participan.', 'Explican con ayuda o participan solo algunas.', 'Les cuesta explicar o no colaboran.']
    ];
    main.append(volver, h('div', { class: 'hoja-page' },
      h('h1', {}, 'Rúbrica del reto final'),
      cabecera(['Grupo', 'Caso trabajado']),
      hojaTabla(['Criterio'].concat(NIVELES), R),
      h('p', { class: 'hint' }, 'Señala el nivel de cada criterio. El objetivo es valorar la identificación de hábitos y las recomendaciones, no hacer diagnósticos médicos.')));
    return;
  }
  if (which === 'autoevaluacion') { location.replace('#/autoevaluacion'); return; }
  if (which === 'coevaluacion') {
    const F = ['Han explicado el caso con claridad.', 'Sus consejos son fáciles de cumplir.', 'Todo el grupo ha participado.', 'He aprendido algo nuevo con su exposición.'];
    main.append(volver, h('div', { class: 'hoja-page' },
      h('h1', {}, 'Coevaluación de la exposición'),
      cabecera(['Grupo que expone', 'Grupo que evalúa']),
      hojaTabla(['Frase', '😊 Sí', '🙂 Más o menos', '😢 No'], F.map(function (f) { return [f, caja, caja, caja]; })),
      h('p', {}, h('strong', {}, 'Un consejo para mejorar: '), '______________________________________')));
    return;
  }
  location.hash = '#/docentes';
}


/* ---------- Fuentes, referencias y créditos ---------- */
function enlace(url, texto) { return h('a', { href: url, target: '_blank', rel: 'noopener' }, texto); }

function pageFuentes(main) {
  main.append(h('div', { class: 'prose' },
    h('h1', {}, 'Fuentes y referencias'),
    h('h2', {}, 'Normativa y currículo'),
    h('ul', {},
      h('li', {}, enlace('https://bocyl.jcyl.es/eli/es-cl/d/2022/09/29/38/', 'Decreto 38/2022, de 29 de septiembre, por el que se establece la ordenación y el currículo de la Educación Primaria en Castilla y León')),
      h('li', {}, enlace('https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria.html', 'Currículo de Educación Primaria (Ministerio de Educación, Formación Profesional y Deportes)'))),
    h('p', {}, 'Las competencias específicas, los criterios de evaluación y los saberes básicos de Ciencias Naturales y Educación Física se toman del currículo oficial.'),
    h('h2', {}, 'Materiales de apoyo del diseño'),
    h('ul', {},
      h('li', {}, enlace('https://intef.es/recursos-educativos/situaciones-aprendizaje/', 'INTEF: situaciones de aprendizaje')),
      h('li', {}, enlace('https://conecta13.com/recursos-abiertos/canvas-abp/', 'Plantilla Canvas ABP (Conecta13)'))),
    h('h2', {}, 'Vídeo'),
    h('ul', {}, h('li', {}, enlace('https://www.youtube.com/watch?v=iAO4rMhWKKA', 'Cómo detener una hemorragia, primeros auxilios para niños'), ' (Guiainfantil, en YouTube). Se muestra incrustado en la misión 7.')),
    h('h2', {}, 'Imágenes y tipografía'),
    h('ul', {},
      h('li', {}, 'Dibujos: ', enlace('https://github.com/microsoft/fluentui-emoji', 'Fluent Emoji 3D'), ', de Microsoft, con licencia MIT.'),
      h('li', {}, 'La Doctora Juguetes es un personaje del proyecto, creado a partir de un dibujo de Fluent Emoji al que se han retocado los ojos.'),
      h('li', {}, 'Letra: ', enlace('https://fonts.google.com/specimen/Fredoka', 'Fredoka'), ' (Google Fonts, licencia SIL Open Font License).')),
    h('h2', {}, 'Datos de salud que aparecen en las misiones'),
    h('ul', {},
      h('li', {}, 'Al menos una hora de actividad física al día.'),
      h('li', {}, 'Entre 9 y 11 horas de sueño a esta edad.'),
      h('li', {}, 'Lavado de manos con agua y jabón durante unos 20 segundos.'),
      h('li', {}, 'Cepillado de dientes al menos dos veces al día, durante dos minutos.'),
      h('li', {}, 'El 112 como teléfono de emergencias y el método PAS (Proteger, Avisar, Socorrer).')),
    h('p', { class: 'locked-msg' }, h('strong', {}, 'Pendiente: '), 'el grupo añadirá aquí los enlaces a las fuentes oficiales de estos datos y los vídeos o recursos oficiales de apoyo, por ejemplo para primeros auxilios.'),
    h('h2', {}, 'Cómo está hecha la web'),
    h('p', {}, 'Con HTML, CSS y JavaScript, sin librerías externas. Todas las actividades digitales son de creación propia; el circuito, el experimento y las prácticas de primeros auxilios se hacen sin pantalla.')
  ));
}

/* ---------- Valoración «Mucho / Bastante / Poco / Nada» ---------- */
const NIVELES_VAL = [
  { v: 3, e: '😊', t: 'Mucho' },
  { v: 2, e: '🙂', t: 'Bastante' },
  { v: 1, e: '😔', t: 'Poco' },
  { v: 0, e: '😢', t: 'Nada' }
];

function ratingGroup(label, onChange) {
  let value = null;
  const buttons = [];
  const wrap = h('div', { class: 'rating', role: 'radiogroup', 'aria-label': label || 'Valoración' });
  NIVELES_VAL.forEach(function (n) {
    const b = h('button', { class: 'rate', type: 'button', role: 'radio', 'aria-checked': 'false' },
      h('span', { class: 'rate-ico', 'aria-hidden': 'true' }, n.e), h('span', {}, n.t));
    b.addEventListener('click', function () {
      value = (value === n.v) ? null : n.v;            // pulsar otra vez quita la valoración
      buttons.forEach(function (x, i) {
        const on = NIVELES_VAL[i].v === value;
        x.classList.toggle('sel', on);
        x.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      if (value !== null) sfx('good');
      if (onChange) onChange(value);
    });
    buttons.push(b);
    wrap.append(b);
  });
  return { node: wrap, get: function () { return value; } };
}

function nivelTexto(v) {
  const n = NIVELES_VAL.find(function (x) { return x.v === v; });
  return n ? n.t : '—';
}

/* ---------- Vídeo incrustado (YouTube sin cookies) ---------- */
function videoNode(id, title) {
  return h('div', { class: 'video-box' },
    h('div', { class: 'video-wrap' },
      h('iframe', {
        src: 'https://www.youtube-nocookie.com/embed/' + id, title: title || 'Vídeo', loading: 'lazy',
        allow: 'encrypted-media; picture-in-picture', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin'
      })),
    h('p', { class: 'hint' }, 'Si el vídeo no se ve, ',
      h('a', { href: 'https://www.youtube.com/watch?v=' + id, target: '_blank', rel: 'noopener' }, 'ábrelo en YouTube'), '.'));
}

/* 13 · Práctica de primeros auxilios: simulacro en grupo con el docente */
async function gameSimulacro(stage, api) {
  const sims = [
    { e: '🦶', n: 'Una caída', t: 'Una persona se cae y se queda en el suelo quejándose. Practicad el método PAS: Proteger (mirad que no haya peligro), Avisar (llamad a un adulto) y Socorrer (acompañad sin mover a la persona).' },
    { e: '🩹', n: 'Una herida pequeña', t: 'Una persona se hace un rasguño en la rodilla. Practicad: avisar al adulto, lavar con agua y jabón y taparla con una gasa con su ayuda.' },
    { e: '🧊', n: 'Un golpe', t: 'Una persona recibe un pelotazo y le sale un chichón. Practicad: avisar a un adulto y poner frío envuelto en un paño.' },
    { e: '🚑', n: 'Una emergencia mayor', t: 'Una persona no se mueve ni contesta. Practicad: pedir ayuda a gritos y simular la llamada al 112, diciendo quién sois, dónde estáis y qué ha pasado.' }
  ];
  const ratings = [];
  const goBtn = h('button', { class: 'btn green', type: 'button', disabled: true }, 'Ya hemos valorado todas ▶');
  const info = h('div', { class: 'q-kicker', 'aria-live': 'polite' });

  function refresh() {
    const n = ratings.filter(function (r) { return r.get() !== null; }).length;
    info.textContent = 'Simulacros valorados: ' + n + ' de ' + sims.length;
    goBtn.disabled = n < sims.length;
    api.setProgress(n, sims.length);
  }

  const cards = sims.map(function (s, i) {
    const r = ratingGroup('¿Hemos sabido actuar? Simulacro ' + (i + 1), refresh);
    ratings.push(r);
    return h('article', { class: 'station-card' },
      h('div', { class: 'e', 'aria-hidden': 'true' }, s.e),
      h('div', { class: 'station-body' }, h('h3', {}, 'Simulacro ' + (i + 1) + ': ' + s.n), h('p', {}, s.t),
        h('div', { class: 'rate-q' }, '¿Hemos sabido actuar?'), r.node));
  });

  stage.replaceChildren(h('div', { class: 'card' },
    h('div', { class: 'q-kicker' }, 'Actividad de movimiento · sin pantalla · en grupos, con tu profesor o profesora'),
    h('div', { class: 'q-title' }, 'Practicamos qué hacer ante un accidente'),
    h('p', {}, h('strong', {}, 'Es un juego de representación: '), 'nadie se hace daño de verdad. Lo hacéis con vuestro profesor o profesora, que supervisa cada simulacro.'),
    h('p', {}, h('strong', {}, 'Papeles: '), 'una persona hace de accidentada, otra ayuda y otra observa y apunta qué se ha hecho bien. Después cambiáis.'),
    h('p', {}, h('strong', {}, 'Material: '), 'una gasa, un paño y agua y jabón.'),
    h('div', { class: 'stations-list' }, cards),
    info,
    h('div', { class: 'row actions' }, goBtn)
  ));
  refresh();

  await new Promise(function (resolve) { goBtn.addEventListener('click', resolve); });
  const total = ratings.reduce(function (a, r) { return a + (r.get() || 0); }, 0);
  const resumen = h('div', { class: 'practice' },
    h('p', {}, h('strong', {}, 'Cómo os ha ido:')),
    h('ul', {}, sims.map(function (s, i) { return h('li', {}, s.n + ': ' + nivelTexto(ratings[i].get())); })),
    h('p', {}, 'Lo importante es avisar siempre a un adulto y no mover a quien se ha hecho daño.'));
  api.finish(total, sims.length * 3, undefined, resumen);
}

/* ---------- Actividad final: el mural ---------- */
function muralCard() {
  return h('div', { class: 'card no-print', style: 'margin-top:14px' },
    h('strong', {}, '🎨 Actividad final: '), 'cuando acabéis las fichas, haced entre todos el ',
    h('a', { href: '#/mural' }, 'mural «Cuidamos nuestro cuerpo»'), '.');
}

function pageMural(main) {
  const items = [
    ['¿Se entiende nuestro mural?', 'entiende'],
    ['¿Hemos trabajado en equipo?', 'equipo'],
    ['¿Nos ha gustado hacerlo?', 'gusto']
  ];
  const ratings = items.map(function (it) { return ratingGroup(it[0]); });
  main.append(
    h('div', { class: 'toolbar no-print' }, h('a', { class: 'back', href: '#/consulta' }, '← Consulta')),
    h('div', { class: 'prose' },
      h('h1', {}, '🎨 Nuestro mural de hábitos saludables'),
      h('div', { class: 'story' },
        h('img', { class: 'fb-doc', src: 'img/woman-health-worker.png', alt: '', width: '64', height: '64' }),
        h('p', {}, '¡Vuestras fichas están listas! Ahora vamos a enseñar a todo el colegio lo que habéis aprendido.')),
      h('h2', {}, 'En qué consiste'),
      h('p', {}, 'Entre toda la clase, cada grupo prepara un rincón de un mural grande con los consejos de su caso. Después se cuelga en el pasillo o en el aula y se enseña a otros cursos.'),
      h('ul', {},
        h('li', {}, h('strong', {}, 'Agrupamiento: '), 'los mismos grupos del reto final.'),
        h('li', {}, h('strong', {}, 'Tiempo: '), 'dos sesiones de 45 minutos (orientativo).'),
        h('li', {}, h('strong', {}, 'Dónde: '), 'el aula y, después, el pasillo o el vestíbulo.'),
        h('li', {}, h('strong', {}, 'Material: '), 'papel continuo o cartulinas grandes, rotuladores, pinturas, tijeras de punta redonda, pegamento y revistas para recortar. Vuestras fichas de resolución de casos.')),
      h('h2', {}, 'Pasos'),
      h('ol', {},
        h('li', {}, 'Cada grupo elige tres consejos de su ficha y piensa un título para su rincón (por ejemplo, «Dormir bien» o «Cuidamos la espalda»).'),
        h('li', {}, 'Dibuja a su personaje, que puede ser su paciente, y escribe cada consejo con una frase corta y letra grande.'),
        h('li', {}, 'Decora el rincón y lo pega en el mural.'),
        h('li', {}, 'Entre toda la clase se pone un título al mural y se ordenan los rincones.'),
        h('li', {}, 'Se cuelga y cada grupo explica su rincón a otro curso.')),
      h('h2', {}, 'Qué cuidamos'),
      h('ul', {},
        h('li', {}, 'Que los consejos sean correctos y fáciles de entender.'),
        h('li', {}, 'Que se vea el trabajo de todo el grupo.'),
        h('li', {}, 'Que se respete a todas las personas: no se dibujan ni se escriben cosas que puedan molestar a nadie.')),
      h('h2', {}, 'Valoramos el mural'),
      h('p', { class: 'hint' }, 'Cada grupo contesta con Mucho, Bastante, Poco o Nada.'),
      items.map(function (it, i) { return h('div', { class: 'campo' }, h('strong', {}, it[0]), ratings[i].node); }),
      h('div', { class: 'row no-print' },
        h('button', { class: 'btn green', type: 'button', onclick: function () { window.print(); } }, '🖨️ Imprimir esta página'),
        h('a', { class: 'btn', href: '#/autoevaluacion' }, '📝 Hacer mi autoevaluación ▶'))));
}

/* ---------- Autoevaluación final ---------- */
const AUTOEVAL_KEY = 'cuerpoWQ.autoeval.v1';
const AUTOEVAL_FRASES = [
  'Sé identificar hábitos saludables y poco saludables.',
  'Comprendo la importancia de una alimentación variada y equilibrada.',
  'Conozco los beneficios de realizar actividad física.',
  'Sé por qué son importantes la higiene y el descanso.',
  'Reconozco diferentes emociones y sé cómo gestionarlas.',
  'Conozco algunas medidas de prevención y primeros auxilios.',
  'Soy capaz de resolver los casos de nuestros pacientes.',
  'He participado y colaborado con mis compañeros.'
];
const AUTOEVAL_OPCIONES = ['Sí, lo he conseguido', 'Estoy aprendiendo', 'Necesito ayuda'];
const AUTOEVAL_PREGUNTAS = [
  '¿Qué he aprendido durante esta WebQuest?',
  '¿Qué actividad me ha gustado más? ¿Por qué?',
  '¿Qué actividad me ha resultado más difícil?',
  '¿Qué hábito saludable puedo mejorar en mi día a día?',
  '¿Cómo ha sido mi participación y colaboración con el equipo?'
];

function autoevalVacia() { return { nombre: '', marcas: {}, textos: {} }; }

function autoevalLeer() {
  try {
    const p = JSON.parse(localStorage.getItem(AUTOEVAL_KEY));
    if (p && p.marcas && p.textos) return p;
  } catch (e) { /* sin almacenamiento o dato estropeado */ }
  return autoevalVacia();
}

function autoevalGuardar(d) {
  try { localStorage.setItem(AUTOEVAL_KEY, JSON.stringify(d)); } catch (e) { /* nada */ }
}

function pageAutoevaluacion(main) {
  const d = autoevalLeer();
  const cuenta = h('p', { class: 'legend no-print', 'aria-live': 'polite' });
  function contar() {
    cuenta.textContent = 'Has marcado ' + Object.keys(d.marcas).length + ' de ' + AUTOEVAL_FRASES.length + ' frases.';
  }

  const filas = AUTOEVAL_FRASES.map(function (frase, i) {
    const botones = AUTOEVAL_OPCIONES.map(function (op, v) {
      return h('button', { class: 'casilla', type: 'button', role: 'radio', 'data-v': String(v) },
        h('span', { class: 'cuadro', 'aria-hidden': 'true' }), h('span', {}, op));
    });
    function pintar() {
      botones.forEach(function (b, v) {
        const on = d.marcas[i] === v;
        b.classList.toggle('sel', on);
        b.setAttribute('aria-checked', on ? 'true' : 'false');
      });
    }
    botones.forEach(function (b, v) {
      b.addEventListener('click', function () {
        if (d.marcas[i] === v) delete d.marcas[i];      // pulsar otra vez desmarca
        else { d.marcas[i] = v; sfx('good'); }
        autoevalGuardar(d); pintar(); contar();
      });
    });
    pintar();
    return h('li', { class: 'auto-fila' },
      h('p', {}, h('strong', {}, (i + 1) + '. ' + frase)),
      h('div', { class: 'casillas', role: 'radiogroup', 'aria-label': frase }, botones));
  });

  function crecer(t) { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 6) + 'px'; }
  const areas = [];
  const preguntas = AUTOEVAL_PREGUNTAS.map(function (q, i) {
    const t = h('textarea', { rows: '3', maxlength: '800', placeholder: 'Escribe aquí tu respuesta' });
    t.value = d.textos[i] || '';
    t.addEventListener('input', function () { d.textos[i] = t.value; autoevalGuardar(d); crecer(t); });
    areas.push(t);
    return h('label', { class: 'campo' }, h('span', {}, (i + 1) + '. ' + q), t);
  });

  const nombre = h('input', { type: 'text', maxlength: '60', placeholder: 'Tu nombre' });
  nombre.value = d.nombre || '';
  nombre.addEventListener('input', function () { d.nombre = nombre.value; autoevalGuardar(d); });

  contar();
  main.append(
    h('div', { class: 'toolbar no-print' }, h('a', { class: 'back', href: '#/misiones' }, '← Misiones')),
    h('div', { class: 'prose autoeval' },
      h('h1', {}, '📝 Mi autoevaluación'),
      h('label', { class: 'campo' }, h('span', {}, 'Nombre'), nombre),
      h('h2', {}, '¿Cómo valoro lo que he aprendido?'),
      h('p', {}, 'Marca la opción que mejor represente tu aprendizaje.'),
      h('ol', { class: 'auto-lista' }, filas),
      cuenta,
      h('h2', { class: 'auto-ref' }, 'Reflexiono sobre mi experiencia'),
      preguntas,
      h('div', { class: 'card auto-fin' },
        h('h2', {}, '🎉 ¡Enhorabuena, pequeño doctor!'),
        h('p', {}, 'Has terminado tu misión. Recuerda que cuidar de tu salud es algo que puedes hacer todos los días. ¡Sigue aprendiendo y cuidándote!')),
      h('p', { class: 'hint no-print' }, 'Tus respuestas se guardan solo en este dispositivo y no se envían a nadie. Para entregarlas, imprime la página o guárdala como PDF.'),
      h('div', { class: 'row no-print' },
        h('button', { class: 'btn green', type: 'button', onclick: function () { window.print(); } }, '🖨️ Imprimir o guardar como PDF'),
        h('button', { class: 'btn alt small', type: 'button', onclick: function () {
          askConfirm('¿Borrar la autoevaluación?', 'Se borrará el nombre, las casillas marcadas y las respuestas.', 'Sí, borrar').then(function (ok) {
            if (!ok) return;
            autoevalGuardar(autoevalVacia());
            route();
          });
        } }, '🗑️ Borrar y empezar de nuevo'))));
  requestAnimationFrame(function () { areas.forEach(crecer); });
}

/* ---------- Idea extra: el Circuito de la Salud ---------- */
function pageCircuito(main) {
  const stations = [
    { e: '🥗', n: 'Alimentación', build: 'Un plato gigante de cartón con velcro y alimentos recortados.', visit: 'Monta el plato equilibrado y separa los alimentos «a diario» de los «de vez en cuando».' },
    { e: '😴', n: 'Descanso e higiene', build: 'Un reloj grande con las horas del día y tarjetas de rutinas.', visit: 'Elige qué cosas ayudan a descansar bien por la noche.' },
    { e: '📱', n: 'Pantallas y emociones', build: 'Un panel con un semáforo y situaciones como «¿pantalla o recreo?».', visit: 'Decide con tarjetas verde, amarilla o roja y explica por qué.' },
    { e: '🤸', n: 'Postura y movimiento', build: 'Un recorrido con aros, conos y cuerdas.', visit: 'Hace el calentamiento y el recorrido cuidando su postura.' },
    { e: '⛑️', n: 'Prevención y primeros auxilios', build: 'Un panel con cuatro situaciones de riesgo y fichas de «qué hacer».', visit: 'Une cada situación con su actuación segura (PAS).' },
    { e: '😊', n: 'Bienestar emocional', build: 'Un mural de emociones con caras y frases.', visit: 'Elige cómo se siente y una acción saludable para ese día.' }
  ];
  main.append(
    h('h1', {}, '🎪 El Circuito de la Salud'),
    h('div', { class: 'locked-msg' }, h('strong', {}, 'Idea extra del grupo: '), 'esta propuesta no forma parte de la guía didáctica actual. Se mantiene aquí por si el grupo decide usarla.'),
    h('div', { class: 'card', style: 'margin-top:16px' },
      h('p', {}, h('strong', {}, 'Reto: '), 'construir un circuito de seis estaciones en el patio o en el gimnasio para que otros cursos aprendan los hábitos saludables jugando.'),
      h('p', {}, 'Cada grupo recibe una estación ya definida. Los alumnos son constructores y guías del circuito.')
    ),
    h('h2', { style: 'margin-top:26px' }, 'Las seis estaciones'),
    h('ul', { class: 'stations' }, stations.map(function (s, i) {
      return h('li', { class: 'station' },
        h('div', { class: 'e', 'aria-hidden': 'true' }, s.e),
        h('h3', {}, 'Estación ' + (i + 1) + ': ' + s.n),
        h('dl', {},
          h('dt', {}, 'Qué construye el grupo'), h('dd', {}, s.build),
          h('dt', {}, 'Qué hace el visitante'), h('dd', {}, s.visit)));
    })),
    h('div', { class: 'card' },
      h('h3', {}, 'Qué entrega cada grupo'),
      h('ul', {},
        h('li', {}, 'La estación construida con material reciclado y fungible.'),
        h('li', {}, 'Un cartel con las tres normas de la estación y su hábito principal.'),
        h('li', {}, 'Una explicación oral de dos minutos para cada grupo visitante.'))
    )
  );
}

function pageDocentes(main) {
  const espacio = function (g) {
    return g.id === 3 ? 'Gimnasio o patio' : g.id === 13 ? 'Aula o gimnasio, con el docente' : 'Aula de informática o aula ordinaria con dispositivos';
  };
  main.append(h('div', { class: 'prose' },
    h('h1', {}, 'Guía para docentes'),
    h('div', { class: 'locked-msg' }, h('strong', {}, 'Espacio reservado: '), 'aquí se incorporará la guía didáctica completa del recurso (Práctica 7).'),
    h('h2', {}, 'Resumen del recurso'),
    h('ul', {},
      h('li', {}, h('strong', {}, 'Curso: '), '4.º de Educación Primaria (8-9 años).'),
      h('li', {}, h('strong', {}, 'Áreas: '), 'Ciencias Naturales y Educación Física.'),
      h('li', {}, h('strong', {}, 'Tema: '), 'hábitos saludables.'),
      h('li', {}, h('strong', {}, 'Figura de referencia: '), 'la Doctora Juguetes, que presenta cada misión y acompaña el reto final.'),
      h('li', {}, h('strong', {}, 'Reto final: '), '«Abrimos nuestra consulta saludable». Cada grupo trabaja un caso ficticio, completa su ficha de resolución de casos y la expone a la clase.')),
    h('h2', {}, 'Misiones: tiempo, agrupamiento y espacio'),
    h('p', { class: 'legend' }, 'Tiempos orientativos. Cada misión empieza con tarjetas «Aprende primero» con los contenidos básicos.'),
    hojaTabla(['Misión', 'Áreas', 'Agrupamiento', 'Tiempo', 'Espacio', 'Tipo'], GAMES.map(function (g) {
      const tipo = g.id === 3 ? 'Movimiento sin pantalla y preguntas digitales' : g.id === 5 ? 'Digital propia y experimento sin pantalla' : g.id === 13 ? 'Movimiento sin pantalla (simulacro)' : 'Digital, creación propia';
      return [(g.core ? g.id + '. ' : 'Extra: ') + g.title, g.areaTxt, g.group, g.time, espacio(g), tipo];
    })),
    h('h2', {}, 'Hojas para imprimir'),
    h('ul', {},
      h('li', {}, h('a', { href: '#/hojas/seguimiento' }, 'Hoja de seguimiento individual')),
      h('li', {}, h('a', { href: '#/hojas/rubrica' }, 'Rúbrica del reto final')),
      h('li', {}, h('a', { href: '#/autoevaluacion' }, 'Autoevaluación del alumnado (se rellena en pantalla o se imprime)')),
      h('li', {}, h('a', { href: '#/hojas/coevaluacion' }, 'Coevaluación de la exposición'))),
    h('p', {}, 'La web no envía ni almacena los resultados del alumnado: las estrellas se guardan solo en el navegador de cada dispositivo. Por eso se recomienda usar la hoja de seguimiento.'),
    h('h2', {}, 'Accesibilidad y diversidad'),
    h('ul', {},
      h('li', {}, 'Tamaño de letra y menos animaciones en «Ajustes».'),
      h('li', {}, 'Los sonidos se pueden quitar en «Ajustes».'),
      h('li', {}, 'En los juegos de clasificar no hace falta arrastrar: se toca la tarjeta y después la zona. También se puede usar el teclado con Tab e Intro.'),
      h('li', {}, 'Las tarjetas y los casos hablan de personajes y juguetes, no de los hábitos de ningún niño o niña concreto.'),
      h('li', {}, 'En el circuito, cada estación se puede adaptar a las posibilidades de cada persona.')),
    h('h2', {}, 'Modo docente'),
    h('p', {}, 'Para revisar la consulta sin tener que superar antes las 8 misiones, puedes abrirla directamente.'),
    h('p', { class: 'row' },
      progress.unlocked
        ? h('span', { class: 'chip cn' }, '🔓 La consulta está abierta')
        : h('button', { class: 'btn alt', type: 'button', onclick: function () { progress.unlocked = true; saveProgress(); route(); } }, '🔓 Abrir la consulta (modo docente)'),
      h('a', { class: 'btn', href: '#/consulta' }, 'Ir a la consulta')),
    h('h2', {}, 'Fuentes y créditos'),
    h('p', {}, h('a', { href: '#/fuentes' }, 'Ver todas las referencias, enlaces y créditos'), '.')
  ));
}

function pageDiploma(main) {
  if (!coreDone()) {
    const faltan = CORE.filter(function (g) { return !progress.stars[g.id]; }).length;
    main.append(
      h('h1', {}, '🏅 Mi diploma'),
      h('div', { class: 'locked-msg' }, 'Todavía te faltan ' + faltan + ' misiones principales para conseguir tu diploma.'),
      h('p', {}, h('a', { class: 'btn', href: '#/misiones' }, 'Ir al mapa de misiones'))
    );
    return;
  }
  const total = totalStars();
  main.append(
    h('div', { class: 'diploma' },
      h('div', { class: 'ico', 'aria-hidden': 'true' }, '🏅'),
      h('h1', {}, 'Diploma de ayudante de la Doctora Juguetes'),
      h('p', {}, 'Has superado las 8 misiones y sabes qué necesita tu cuerpo para estar sano.'),
      h('p', {}, h('strong', {}, total + ' de ' + MAX_STARS + ' estrellas'), ' ⭐'),
      h('p', {}, 'Escribe tu nombre aquí: ______________________'),
      h('p', {}, '¡Ahora toca abrir la consulta!')
    ),
    h('p', { class: 'row no-print', style: 'margin-top:20px' },
      h('button', { class: 'btn', type: 'button', onclick: function () { window.print(); } }, '🖨️ Imprimir'),
      h('a', { class: 'btn alt', href: '#/consulta' }, 'Ir a la consulta'),
      h('a', { class: 'btn alt', href: '#/autoevaluacion' }, '📝 Mi autoevaluación'))
  );
}

/* ---------- Enrutador ---------- */
function setNav(page) {
  document.querySelectorAll('[data-nav]').forEach(function (a) {
    if (a.getAttribute('data-nav') === page) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  const page = parts[0] || 'inicio';
  const arg = parts[1];
  const main = $('#main');
  updateScore();
  setNav(page === 'juego' || page === 'diploma' || page === 'circuito' || page === 'autoevaluacion' ? 'misiones' : page === 'hojas' ? 'docentes' : page === 'mural' ? 'consulta' : page === 'inicial' ? 'inicio' : page);
  if (page === 'juego') { renderGame(parseInt(arg, 10)); }
  else {
    main.replaceChildren();
    if (page === 'misiones') pageMisiones(main);
    else if (page === 'consulta') pageConsulta(main, arg);
    else if (page === 'circuito') pageCircuito(main);
    else if (page === 'docentes') pageDocentes(main);
    else if (page === 'hojas') pageHoja(main, arg);
    else if (page === 'fuentes') pageFuentes(main);
    else if (page === 'mural') pageMural(main);
    else if (page === 'autoevaluacion') pageAutoevaluacion(main);
    else if (page === 'inicial') pageInicial(main);
    else if (page === 'diploma') pageDiploma(main);
    else pageInicio(main);
  }
  window.scrollTo(0, 0);
}

/* ---------- Arranque ---------- */
loadProgress();
loadSettings();
applySettings();
window.addEventListener('hashchange', route);
route();
initSettingsUI();
startEmojiImages();
