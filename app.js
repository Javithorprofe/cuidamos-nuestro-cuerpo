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
      { e: '🧃', t: 'Beber zumo de brik en vez de agua porque «es de fruta»', zone: 'b', why: 'Aunque venga de fruta, lleva mucho azúcar y casi nada de fibra. Para la sed, agua.' },
      { e: '🥣', t: 'Merendar un yogur natural con trozos de fruta', zone: 'a', why: 'Tiene proteínas, calcio, vitaminas y fibra, sin azúcar añadido.' },
      { e: '🍶', t: 'Compartir tu botella de agua con tu mejor amigo', zone: 'b', why: 'El agua es buena, pero la saliva pasa gérmenes: cada uno su botella.' },
      { e: '🤧', t: 'Estornudar en el codo y después seguir jugando', zone: 'a', why: 'Con el codo, los gérmenes no llegan a las manos ni a las cosas.' },
      { e: '💦', t: 'Lavarte las manos solo con agua porque parecen limpias', zone: 'b', why: 'Los gérmenes no se ven. Hacen falta jabón y unos 20 segundos.' },
      { e: '🪟', t: 'Ventilar la habitación por la mañana', zone: 'a', why: 'El aire limpio arrastra fuera parte de los gérmenes.' },
      { e: '🛌', t: 'Acostarte tarde el viernes y dormir hasta las 12 el fin de semana', zone: 'b', why: 'El reloj biológico se descoloca y luego cuesta madrugar.' },
      { e: '📵', t: 'Dejar el móvil o la tablet fuera del dormitorio por la noche', zone: 'a', why: 'Sin la señal cerca, es más fácil dormirse a la hora.' },
      { e: '🥵', t: 'Entrenar toda la tarde y no beber hasta llegar a casa', zone: 'b', why: 'Al sudar se pierde agua: hay que beber antes, durante y después.' },
      { e: '🚶', t: 'Ir andando al cole por un camino seguro', zone: 'a', why: 'Suma minutos de los 60 de actividad diaria y no contamina.' },
      { e: '😶', t: 'Guardarte un enfado muchos días sin contárselo a nadie', zone: 'b', why: 'El enfado no se va solo por callarlo. Hablarlo con calma ayuda.' },
      { e: '🙋', t: 'Pedir ayuda cuando algo te preocupa varios días seguidos', zone: 'a', why: 'Cuidar las emociones también es salud.' },
      { e: '📺', t: 'Quedarte sin recreo para ver vídeos porque estás cansado', zone: 'b', why: 'Moverse al aire libre y estar con otros descansa más que la pantalla.' },
      { e: '🍲', t: 'Cenar lentejas con verdura y fruta de postre', zone: 'a', why: 'Legumbre, verdura y fruta: proteínas, fibra y vitaminas.' }
    ],
    endText: 'Algunos hábitos parecen buenos y no lo son del todo. Para decidir, pensad en qué le pasa al cuerpo, a las emociones y a los demás.'
  });
}

/* 2 · El plato equilibrado: la compra de hoy (en cada pasillo hay varias opciones buenas) */
async function gamePlato(stage, api) {
  const rounds = [
    { p: 'las verduras', e: '🥗', why: 'Frescas o congeladas, las verduras dan vitaminas y fibra. Freídas en una bolsa o cubiertas de salsa azucarada ya no son lo mismo.',
      options: [
        { label: 'Menestra de verduras congelada', icon: '🧊', ok: true }, { label: 'Espinacas frescas', icon: '🥬', ok: true }, { label: 'Calabacín de temporada', icon: '🥒', ok: true },
        { label: 'Chips de verduras fritas', icon: '🍟', ok: false, why: 'Aunque sean de verduras, van fritas, con mucha grasa y sal.' },
        { label: 'Patatas para asar', icon: '🥔', ok: false, why: 'Son buenas, pero en el plato cuentan como hidratos de carbono, no como verdura.' }] },
    { p: 'las proteínas', e: '🍲', why: 'Legumbres, pescado y huevos dan proteínas para construir y reparar el cuerpo, sin ser ultraprocesados.',
      options: [
        { label: 'Garbanzos de bote', icon: '🫘', ok: true }, { label: 'Sardinas en aceite de oliva', icon: '🐟', ok: true }, { label: 'Huevos', icon: '🥚', ok: true },
        { label: '«Nuggets» de pollo', icon: '🍗', ok: false, why: 'Son ultraprocesados: llevan rebozado, sal y muchos ingredientes, y poco pollo.' },
        { label: 'Salchichas', icon: '🌭', ok: false, why: 'Son un embutido muy procesado, con mucha sal y grasa.' }] },
    { p: 'los cereales del desayuno', e: '🥣', why: 'Mirad el azúcar por cada 100 gramos: cuanto menos, mejor.',
      options: [
        { label: 'Copos de avena: 1 g de azúcar', icon: '🌾', ok: true }, { label: 'Pan integral: 4 g de azúcar', icon: '🍞', ok: true },
        { label: 'Aros «con vitaminas»: 28 g de azúcar', icon: '⭕', ok: false, why: 'Las vitaminas no quitan el azúcar: más de una cuarta parte del paquete es azúcar.' },
        { label: 'Cereales rellenos de chocolate: 31 g de azúcar', icon: '🍫', ok: false, why: 'Casi un tercio del paquete es azúcar.' }] },
    { p: 'los yogures', e: '🔎', why: 'El primer ingrediente es el que más hay, y el mejor yogur es el que lleva menos cosas añadidas.',
      options: [
        { label: 'Ingredientes: solo leche, sin nada añadido', icon: '🥛', ok: true },
        { label: 'Ingredientes: leche, azúcar y sabor a fresa', icon: '🍓', ok: false, why: 'El azúcar es el segundo ingrediente, y de fresa solo tiene el sabor: no lleva fruta.' },
        { label: 'Ingredientes: leche, jarabe de glucosa, nata', icon: '🍮', ok: false, why: 'El jarabe de glucosa es azúcar con otro nombre.' }] },
    { p: 'la fruta', e: '🍎', why: 'La fruta entera conserva la fibra. El zumo, el néctar y el almíbar pierden fibra o añaden azúcar.',
      options: [
        { label: 'Naranjas de temporada', icon: '🍊', ok: true }, { label: 'Peras', icon: '🍐', ok: true },
        { label: 'Néctar de melocotón', icon: '🧃', ok: false, why: 'Lleva agua y azúcar además de fruta, y ha perdido la fibra.' },
        { label: 'Piña en almíbar', icon: '🥫', ok: false, why: 'El almíbar es agua con mucho azúcar.' },
        { label: 'Zumo «100 % fruta»', icon: '🥤', ok: false, why: 'No lleva azúcar añadido, pero sin la fibra su azúcar se toma de golpe. Mejor la fruta entera.' }] },
    { p: 'las bebidas', e: '🛒', why: 'Para cada día, agua. La leche alimenta y también es una buena opción.',
      options: [
        { label: 'Agua', icon: '💧', ok: true }, { label: 'Leche', icon: '🥛', ok: true },
        { label: 'Bebida para deportistas', icon: '⚡', ok: false, why: 'Para jugar y entrenar a vuestra edad basta el agua: estas llevan azúcar y sal.' },
        { label: 'Batido de chocolate', icon: '🍫', ok: false, why: 'Tiene leche, pero también mucho azúcar.' }] }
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

/* 3 · ¡Activa tu cuerpo!: actividad de movimiento (sin pantalla) */
async function gameActiva(stage, api) {
  const stations = [
    { e: '🦘', n: '¡A saltar!', t: 'Colocad aros en el suelo. Salta con los pies juntos de aro en aro sin pisar los bordes. Después, salta con un solo pie.' },
    { e: '🏃', n: 'En movimiento', t: 'Colocad conos en zigzag. Recorre el camino corriendo despacio sin tocar ningún cono y vuelve caminando.' },
    { e: '🧘', n: 'Demuestra tu equilibrio', t: 'Camina por una línea marcada en el suelo poniendo un pie justo delante del otro. Después aguanta 10 segundos sobre un pie y cambia de pie.' },
    { e: '🏐', n: '¡A por todas!', t: 'Con una pareja, lanzaos una pelota y recibidla con las dos manos. Cada vez que acertéis, dad un paso hacia atrás.' }
  ];
  const goBtn = h('button', { class: 'btn green', type: 'button' }, 'Ya hemos hecho el circuito ▶');
  const TOTAL_Q = 4;
  api.setProgress(0, stations.length + TOTAL_Q);

  const cards = stations.map(function (s, i) {
    return h('article', { class: 'station-card' },
      h('div', { class: 'e', 'aria-hidden': 'true' }, s.e),
      h('div', { class: 'station-body' }, h('h3', {}, 'Estación ' + (i + 1) + ': ' + s.n), h('p', {}, s.t)));
  });

  stage.replaceChildren(h('div', { class: 'card' },
    h('div', { class: 'q-kicker' }, 'Actividad de movimiento · sin pantalla · en grupos de 4 o 5'),
    h('div', { class: 'q-title' }, 'Haced el circuito'),
    h('p', {}, h('strong', {}, 'Material: '), 'aros, conos, cinta o tiza para marcar una línea y pelotas.'),
    h('p', {}, h('strong', {}, 'Antes de empezar: '), 'calienta tres minutos moviendo cuello, brazos y piernas, y ten agua cerca.'),
    h('p', {}, h('strong', {}, 'Al terminar: '), 'camina despacio, estira y bebe agua.'),
    h('p', {}, h('strong', {}, 'Para todos y todas: '), 'cada persona puede hacer cada estación a su ritmo. Si algo es difícil, se puede adaptar (saltar más bajo, ir andando...).'),
    h('div', { class: 'stations-list' }, cards),
    h('p', {}, 'La encuesta se hace al final de la clase, toda junta.'),
    h('div', { class: 'row actions' }, goBtn)
  ));

  await new Promise(function (resolve) { goBtn.addEventListener('click', resolve); });
  const qs = [
    { kicker: 'Pregunta 1 de 4', emoji: '❤️', layout: 'three',
      title: 'En reposo contaste 20 latidos en 15 segundos y después de saltar, 32. ¿Cuántas pulsaciones por minuto has subido?',
      why: '20 × 4 = 80 y 32 × 4 = 128. La diferencia es 48 pulsaciones por minuto.',
      options: shuffle([
        { label: '48 pulsaciones', ok: true },
        { label: '12 pulsaciones', ok: false },
        { label: '128 pulsaciones', ok: false }
      ]) },
    { kicker: 'Pregunta 2 de 4', emoji: '🫁', layout: 'three',
      title: '¿Por qué al correr respiras más rápido y el corazón late más deprisa?',
      why: 'Los pulmones cogen oxígeno y el corazón lo reparte con la sangre. Los músculos en marcha necesitan más.',
      options: shuffle([
        { label: 'Porque los músculos necesitan más oxígeno y la sangre tiene que llevarlo antes', ok: true },
        { label: 'Porque al correr los pulmones se hacen más pequeños y cabe menos aire', ok: false },
        { label: 'Porque el corazón tiene que enfriar el cuerpo metiendo aire en la sangre', ok: false }
      ]) },
    { kicker: 'Pregunta 3 de 4', emoji: '🧘', layout: 'three',
      title: '¿Qué orden es el correcto en una sesión de Educación Física?',
      why: 'Primero se prepara el cuerpo, después se hace el esfuerzo y al final se baja el ritmo poco a poco.',
      options: shuffle([
        { label: 'Movilidad y trote suave, circuito, caminar y estirar', ok: true },
        { label: 'Estirar muy fuerte, circuito, trote suave', ok: false },
        { label: 'Circuito, movilidad y trote suave, sentarse de golpe', ok: false }
      ]) },
    { kicker: 'Pregunta 4 de 4', emoji: '🙂', layout: 'three', last: true,
      title: 'En la estación de equilibrio, a alguien de tu grupo no le sale y quiere dejarlo. ¿Qué haces?',
      why: 'Adaptar la prueba permite que todo el grupo participe y mejore, sin dejar a nadie fuera.',
      options: shuffle([
        { label: 'Proponer una forma más fácil, por ejemplo con apoyo, y practicar juntos', ok: true },
        { label: 'Hacer yo la estación dos veces para que el grupo no pierda tiempo', ok: false },
        { label: 'Decirle que mire y que apunte los tiempos de los demás todo el rato', ok: false }
      ]) }
  ];
  let right = 0;
  for (let k = 0; k < qs.length; k++) {
    api.setProgress(stations.length + k, stations.length + TOTAL_Q);
    if (await choice(stage, qs[k])) right++;
  }
  const resumen = h('div', { class: 'practice' },
    h('p', {}, 'Cuando termine la clase de Educación Física: ', h('a', { href: '#/encuesta/ef' }, 'contesta la encuesta'), '.'));
  api.finish(stations.length + right, stations.length + TOTAL_Q, undefined, resumen);
}



/* 4 · El misterio del sueño perdido */
async function gameSueno(stage, api) {
  const body = h('div', { class: 'duo' },
    h('article', { class: 'person' }, h('div', { class: 'e', 'aria-hidden': 'true' }, '👧'), h('h3', {}, 'Lucía'),
      h('p', {}, 'Entre semana se duerme a las 9 y media y se levanta a las 7 y media.'), h('p', {}, 'Apaga las pantallas una hora antes.'), h('p', {}, 'El sábado se acuesta un poco más tarde, pero se levanta casi a la misma hora.')),
    h('article', { class: 'person' }, h('div', { class: 'e', 'aria-hidden': 'true' }, '👦'), h('h3', {}, 'Mateo'),
      h('p', {}, 'Se mete en la cama a las 10, pero ve vídeos hasta las 11 y cuarto.'), h('p', {}, 'Se levanta a las 7 y media.'), h('p', {}, 'El fin de semana duerme hasta las 12 «para recuperar».')));
  const ok1 = await choice(stage, {
    kicker: 'Parte 1 de 3', title: '¿Quién tiene mejores hábitos de descanso y por qué?',
    body: body, layout: 'three', why: 'Lucía duerme 10 horas, mantiene horarios parecidos y deja las pantallas antes de dormir.',
    options: shuffle([
      { label: 'Lucía, porque duerme suficiente y mantiene horarios parecidos', icon: '👧', ok: true },
      { label: 'Mateo, porque el fin de semana duerme muchas más horas', icon: '👦', ok: false },
      { label: 'Los dos igual, porque los dos se levantan a la misma hora', icon: '🙂', ok: false }
    ])
  });
  api.setProgress(1, 3);
  const ok2 = await choice(stage, {
    kicker: 'Parte 2 de 3', emoji: '👦', layout: 'three',
    title: 'Un día de clase, Mateo se duerme a las 11 y cuarto y se levanta a las 7 y media. ¿Cuánto ha dormido?',
    why: 'De 11:15 a 7:15 van 8 horas, y 15 minutos más hasta las 7:30. Le faltan al menos 45 minutos para llegar a las 9 horas.',
    options: shuffle([
      { label: '8 horas y cuarto: menos de lo recomendado', ok: true },
      { label: '9 horas y media: justo lo recomendado', ok: false },
      { label: '10 horas y cuarto: más de lo necesario', ok: false }
    ])
  });
  api.setProgress(2, 3);
  const r3 = await pickMany(stage, {
    kicker: 'Parte 3 de 3', emoji: '🌙', layout: 'two', last: true,
    title: '¿Qué consejos le darías de verdad a Mateo?',
    why: 'El sueño no se «guarda» para otro día: lo que ayuda es la regularidad.',
    wrongText: 'No ayudan a dormir bien', missText: 'También ayudaban',
    options: shuffle([
      { label: 'Levantarse a una hora parecida también el fin de semana', icon: '⏰', ok: true },
      { label: 'Dejar la tablet fuera de la habitación', icon: '📵', ok: true },
      { label: 'Moverse y tomar el aire durante el día', icon: '🚴', ok: true },
      { label: 'Tener la habitación oscura y tranquila', icon: '🌑', ok: true },
      { label: 'Dormir hasta mediodía el domingo para recuperar', icon: '🛌', ok: false },
      { label: 'Ver vídeos tranquilos en la cama para coger sueño', icon: '📱', ok: false },
      { label: 'Hacer deporte fuerte justo antes de acostarse', icon: '🏋️', ok: false },
      { label: 'Cenar mucho para no despertarse de noche', icon: '🍔', ok: false }
    ])
  });
  api.finish((ok1 ? 1 : 0) + (ok2 ? 1 : 0) + r3.right, 2 + r3.n);
}

/* 5 · ¡Alerta gérmenes!: preguntas, experimento en clase e investigación */
async function gameGermenes(stage, api) {
  const items = [
    { e: '🦠', t: '¿En qué se diferencia un virus de una bacteria?', ok: 'El virus es más pequeño y necesita meterse en un ser vivo para multiplicarse', ko: ['El virus es más grande y se ve a simple vista', 'Las bacterias siempre enferman y los virus nunca'], why: 'Los virus solo se multiplican dentro de otro ser vivo. Muchas bacterias, además, nos ayudan.' },
    { e: '💊', t: 'Lucas tiene un resfriado, que lo causa un virus. ¿Le sirve un antibiótico?', ok: 'No: los antibióticos actúan contra bacterias, no contra virus', ko: ['Sí: cualquier germen muere con antibiótico', 'Sí, pero solo si toma el que le sobró a su hermana'], why: 'Las medicinas solo se toman cuando las manda el médico.' },
    { e: '💉', t: '¿Cómo protege una vacuna?', ok: 'Enseña a las defensas a reconocer un germen antes de que ataque', ko: ['Cura cualquier enfermedad cuando ya la tienes', 'Mata todos los gérmenes que hay en la piel'], why: 'Así el cuerpo responde más deprisa si llega ese germen.' },
    { e: '🤒', t: 'Cuando tienes fiebre, ¿qué suele estar pasando?', ok: 'El cuerpo está luchando contra una infección', ko: ['El cuerpo ha dejado de defenderse', 'Has sudado demasiado poco ese día'], why: 'La fiebre es una señal. Hay que avisar a un adulto y descansar.' },
    { e: '🧼', t: '¿Por qué el jabón limpia mejor que el agua sola?', ok: 'Arrastra la grasa con los gérmenes y rompe la capa de muchos virus', ko: ['Porque huele bien y los gérmenes se marchan', 'Porque hace que el agua salga más caliente'], why: 'Hace falta frotar unos 20 segundos por todas las partes de la mano.' },
    { e: '🔗', t: 'Un compañero estornuda en la mano y abre la puerta. ¿Cuál es la mejor forma de cortar la cadena del contagio?', ok: 'Que se lave las manos y los demás no se toquen la cara sin lavárselas', ko: ['Que se sople la mano antes de tocar la puerta', 'Que los demás abran la puerta con la otra mano y ya está'], why: 'Los gérmenes viajan de la mano al pomo, del pomo a otra mano y de ahí a la boca o la nariz.' },
    { e: '🛡️', t: '¿Cuál es la primera barrera del cuerpo contra los gérmenes?', ok: 'La piel y los mocos', ko: ['Los anticuerpos', 'La fiebre'], why: 'Si un germen pasa esa barrera, entran en acción los glóbulos blancos y los anticuerpos.' },
    { e: '🦷', t: '¿Cómo se forma una caries?', ok: 'Las bacterias de la boca usan el azúcar y fabrican ácidos que dañan el diente', ko: ['El azúcar rompe el diente al masticarlo', 'El frío de las bebidas abre agujeros en el diente'], why: 'Por eso hay que cepillarse, sobre todo antes de dormir, y tomar poco azúcar.' },
    { e: '😷', t: '¿Qué afirmación sobre las bacterias es verdadera?', ok: 'Muchas viven en el intestino y ayudan a la digestión', ko: ['Todas son dañinas y hay que eliminarlas', 'Solo existen en lugares sucios'], why: 'Las bacterias también se usan, por ejemplo, para hacer yogur.' },
    { e: '🏥', t: '¿Por qué vacunarse ayuda también a los demás?', ok: 'Es más difícil que la enfermedad pase de unas personas a otras', ko: ['Porque la vacuna se contagia a los amigos', 'Porque quien está vacunado ya no necesita lavarse las manos'], why: 'Protege también a quienes no pueden vacunarse.' }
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
    { e: '⚽', s: 'Fallas un penalti y tu equipo pierde. Alguien dice: «¡Ha sido por tu culpa!».',
      emo: [['Vergüenza', true], ['Enfado', true], ['Tristeza', true], ['Frustración', true], ['Orgullo por lo que ha dicho', false], ['Sorpresa agradable', false]],
      ideas: [['Apartarme un momento y respirar', true], ['Decir: «Me duele que me culpes, jugamos en equipo»', true], ['Hablarlo después con alguien de confianza', true], ['Contestar recordándole sus fallos', false], ['Decidir que no vuelvo a jugar nunca', false], ['Hacer como que me da igual y no contarlo jamás', false]],
      w1: 'A la vez se pueden sentir varias emociones, y todas son normales.', w2: 'Responder sin atacar y pedir apoyo ayuda. Atacar o guardárselo para siempre, no.' },
    { e: '👭', s: 'Tu mejor amiga pasa el recreo con una compañera nueva y hoy no te ha buscado.',
      emo: [['Celos', true], ['Tristeza', true], ['Miedo a perder su amistad', true], ['Enfado', true], ['Alivio', false], ['Orgullo', false]],
      ideas: [['Decirle: «Te he echado de menos, ¿puedo estar con vosotras?»', true], ['Conocer a la compañera nueva', true], ['Pensar que se puede tener más de una amistad', true], ['Contar algo malo de la compañera nueva', false], ['Obligar a mi amiga a elegir', false], ['Dejar de hablarle sin explicarle nada', false]],
      w1: 'Los celos suelen mezclar miedo, tristeza y enfado.', w2: 'Decir lo que necesitas funciona mejor que castigar o exigir.' },
    { e: '💬', s: 'En el grupo de clase del móvil se están riendo de la foto de un compañero.',
      emo: [['Él puede sentir vergüenza', true], ['Él puede sentirse solo', true], ['Tú puedes sentir incomodidad o miedo a decir algo', true], ['Él puede sentir rabia', true], ['Él seguro que se ríe igual que los demás', false], ['No siente nada porque es solo por internet', false]],
      ideas: [['No reírme ni reenviar la foto', true], ['Contárselo a un adulto de confianza', true], ['Preguntarle a él cómo está', true], ['Reenviarla solo a una persona', false], ['Insultar en el grupo a quien empezó', false], ['Callarme porque no va conmigo', false]],
      w1: 'Lo que pasa por internet duele igual que lo que pasa en el patio.', w2: 'Eso es ciberacoso: avisar no es chivarse. Reenviar, aunque sea una vez, lo alarga.' },
    { e: '🎨', s: 'Has trabajado mucho en un dibujo y tu hermano pequeño lo mancha sin querer.',
      emo: [['Enfado', true], ['Frustración', true], ['Pena por el trabajo perdido', true], ['Ternura o culpa al verle asustado', true], ['Indiferencia total', false], ['Alegría', false]],
      ideas: [['Contar hasta diez antes de hablar', true], ['Explicarle que me ha dado pena y por qué', true], ['Buscar juntos cómo arreglarlo o repetirlo', true], ['Mancharle un juguete para que aprenda', false], ['Gritarle que siempre lo estropea todo', false], ['Romper yo el dibujo del enfado', false]],
      w1: 'Se puede estar enfadado y, a la vez, sentir pena por quien lo ha hecho.', w2: 'Entre sentir y hacer hay un momento para elegir.' }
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
    { e: '🔥', s: 'Tu padre está en la cocina y tu hermana toca una sartén caliente. Se le pone roja la palma.', what: ['Una quemadura', 'Una alergia', 'Un golpe'],
      act: ['Avisar a un adulto y poner la mano bajo agua fresca 10 o 15 minutos', 'Avisar a un adulto y poner hielo directamente sobre la piel', 'Avisar a un adulto y untar pasta de dientes para que no escueza'],
      w1: 'Es una quemadura: la piel se daña con el calor.', w2: 'El agua fresca frena el daño. Ni hielo directo, ni pasta, ni cremas.' },
    { e: '🤕', s: 'Un niño se golpea fuerte la cabeza. Al rato tiene mucho sueño y vomita.', what: ['Un golpe en la cabeza con señales de peligro', 'Un chichón sin importancia', 'Que la comida le ha sentado mal'],
      act: ['Avisar enseguida a un adulto para que llame al 112 y no dejarlo solo', 'Dejarle dormir solo en un sitio tranquilo y esperar a mañana', 'Ponerle hielo y animarle a seguir jugando'],
      w1: 'Sueño, mareo o vómitos después de un golpe en la cabeza son señales de urgencia.', w2: 'Es una emergencia: se llama al 112.' },
    { e: '⚡', s: 'En casa, tu primo toca un cable pelado y no consigue soltarlo.', what: ['Una descarga eléctrica', 'Un calambre por hacer deporte', 'Una broma'],
      act: ['No tocarle, gritar para que un adulto corte la luz y llamar al 112', 'Tirar de él con las manos para separarlo cuanto antes', 'Echarle un vaso de agua para que reaccione'],
      w1: 'La electricidad puede pasar de su cuerpo al tuyo.', w2: 'PAS empieza por proteger: si le tocas, habrá dos personas heridas.' },
    { e: '🦶', s: 'En el patio, Luis cae mal, el tobillo se le hincha y no puede apoyar el pie.', what: ['Una lesión en el tobillo', 'Un calambre que se pasa estirando', 'Cansancio'],
      act: ['Que no apoye el pie, avisar al profesorado y poner frío envuelto', 'Ayudarle a andar para que el tobillo no se enfríe', 'Moverle el pie en círculos para colocarlo en su sitio'],
      w1: 'Si se hincha y no puede apoyar, el tobillo está lesionado.', w2: 'No mover la zona, avisar y aplicar frío envuelto en un paño.' },
    { e: '🚲', s: 'Vas en bici y ves a una persona tirada en la carretera, que no contesta. No hay más adultos.', what: ['Una emergencia grave', 'Alguien descansando', 'Un susto sin importancia'],
      act: ['Mirar que no vengan coches, llamar al 112 y decir dónde estoy y qué veo', 'Correr a moverla hasta la acera antes de nada', 'Irme a casa y contarlo cuando llegue'],
      w1: 'Si no responde, es una emergencia.', w2: 'Primero protegerse, después avisar. No se mueve a la persona.' },
    { e: '🩸', s: 'A Marta le sangra la nariz en clase.', what: ['Una hemorragia por la nariz', 'Un resfriado', 'Una herida en la lengua'],
      act: ['Sentarse, inclinar la cabeza hacia delante y apretar la parte blanda unos 10 minutos', 'Tumbarse boca arriba con la cabeza hacia atrás y esperar', 'Meter papel muy adentro y sonarse fuerte cada poco'],
      w1: 'Sale sangre por la nariz: hay que avisar y frenarla.', w2: 'Con la cabeza hacia delante la sangre no se traga, y apretando se corta.' }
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
    { c: 'Salud', e: '🩺', t: 'Nora no tiene fiebre ni tos, pero duerme poco y en el recreo está siempre sola. ¿Está sana?', ok: 'No del todo: la salud es también descanso, emociones y relación con los demás', ko: ['Sí, porque no tiene ninguna enfermedad', 'Sí, porque estar sola no tiene nada que ver con la salud'], why: 'La salud es bienestar físico, mental y social.' },
    { c: 'Alimentación', e: '🏷️', t: 'En una etiqueta pone: «azúcar, harina de trigo, aceite, cacao». ¿Qué sabes seguro?', ok: 'Que lo que más lleva es azúcar', ko: ['Que lo que más lleva es cacao', 'Que lleva la misma cantidad de todo'], why: 'Los ingredientes van de más a menos cantidad.' },
    { c: 'Alimentación', e: '🍽️', t: '¿Qué comida se parece más al plato equilibrado?', ok: 'Ensalada grande, un poco de arroz, pescado y agua', ko: ['Un plato lleno de pasta, un bollo y zumo', 'Filete grande, patatas fritas y refresco'], why: 'Mitad verduras y frutas, un cuarto cereales o patata y un cuarto proteínas.' },
    { c: 'Actividad física', e: '⏱️', t: 'Hoy has andado 15 minutos, jugado 20 en el recreo y bailado 10. ¿Cuánto te falta para la hora recomendada?', ok: '15 minutos', ko: ['5 minutos', 'Nada, ya me he pasado'], why: '15 + 20 + 10 = 45. Faltan 15 para los 60.' },
    { c: 'Actividad física', e: '🫁', t: '¿Qué aparatos trabajan juntos para llevar oxígeno a los músculos?', ok: 'El respiratorio y el circulatorio', ko: ['El digestivo y el locomotor', 'El digestivo y el respiratorio'], why: 'Los pulmones cogen el oxígeno y el corazón lo reparte con la sangre.' },
    { c: 'Descanso', e: '🧠', t: '¿Qué hace el cerebro durante el sueño REM?', ok: 'Ordena y guarda lo aprendido', ko: ['Se apaga por completo', 'Deja de soñar para ahorrar energía'], why: 'Por eso dormir bien ayuda a aprender.' },
    { c: 'Higiene y gérmenes', e: '💊', t: '¿Contra qué sirven los antibióticos?', ok: 'Contra bacterias', ko: ['Contra virus', 'Contra cualquier germen'], why: 'Solo se toman si los manda el médico.' },
    { c: 'Higiene y gérmenes', e: '🛡️', t: '¿Qué son los anticuerpos?', ok: 'Defensas que fabrica el cuerpo contra un germen concreto', ko: ['Gérmenes que ayudan a la digestión', 'Medicinas que venden en la farmacia'], why: 'Ayudan a reconocer al germen la próxima vez.' },
    { c: 'Emociones', e: '💬', t: '¿Cuál de estas frases es un «mensaje yo»?', ok: 'Me molesta que me interrumpan porque pierdo lo que iba a decir', ko: ['Eres un pesado que no deja hablar', 'Siempre haces lo mismo y ya estoy harto de ti'], why: 'Habla de lo que yo siento, sin insultar ni acusar.' },
    { c: 'Primeros auxilios', e: '⛑️', t: 'Ves a un compañero herido junto a cristales rotos. ¿Qué haces primero?', ok: 'Fijarme en que no haya peligro para mí ni para él', ko: ['Ir corriendo hacia él sin mirar el suelo', 'Curarle la herida antes de avisar'], why: 'PAS: Proteger, Avisar y Socorrer, en ese orden.' },
    { c: 'Primeros auxilios', e: '🚑', t: 'Al llamar al 112, ¿qué es lo más útil que puedes decir primero?', ok: 'Dónde estás y qué ha pasado', ko: ['A qué colegio vas y qué notas sacas', 'Cómo crees que se llama la enfermedad'], why: 'Así pueden mandar la ayuda al sitio correcto.' },
    { c: 'Pantallas y seguridad', e: '👣', t: 'Borras una foto que habías publicado. ¿Qué puede haber pasado?', ok: 'Que alguien ya la haya copiado y siga circulando', ko: ['Que haya desaparecido de todas partes', 'Que solo la puedas ver tú'], why: 'Lo que se publica deja huella digital.' }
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
    h('p', {}, h('strong', {}, 'Así te ha ido en cada clase:')),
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
    { e: '🌙', t: 'La luz de las pantallas puede frenar la melatonina y retrasar el sueño.', v: true, why: 'La luz le hace creer al cerebro que aún es de día.' },
    { e: '🌓', t: 'Con el brillo bajo, usar la tablet en la cama ya no afecta al descanso.', v: false, why: 'El brillo ayuda poco: también nos mantiene despiertos lo que vemos o jugamos.' },
    { e: '🎮', t: 'Algunas aplicaciones están pensadas para que cueste dejarlas.', v: true, why: 'Premios, vídeos que se encadenan y avisos invitan a seguir.' },
    { e: '🗑️', t: 'Si borro un comentario, seguro que nadie más lo tiene.', v: false, why: 'Alguien puede haberlo copiado o hecho una captura.' },
    { e: '🧑', t: 'Si alguien en un juego dice que tiene 9 años, puedo estar seguro de que es un niño.', v: false, why: 'En internet cualquiera puede hacerse pasar por quien no es.' },
    { e: '🔒', t: 'Una contraseña se la puedo dejar a mi mejor amigo, porque me fío.', v: false, why: 'La contraseña no se comparte con amigos; solo con tu familia.' },
    { e: '📷', t: 'Para subir la foto de otra persona hace falta su permiso.', v: true, why: 'Su imagen es suya, también en internet.' },
    { e: '🔎', t: 'La primera página que sale en el buscador siempre dice la verdad.', v: false, why: 'Hay que mirar quién la ha hecho y comparar con otra fuente.' },
    { e: '📢', t: 'Si veo que se burlan de alguien por internet y no hago nada, el problema puede seguir creciendo.', v: true, why: 'No seguir el juego y avisar a un adulto ayuda a pararlo.' },
    { e: '🏃', t: 'Después de dos horas de videojuego, con moverme cinco minutos ya he hecho el ejercicio del día.', v: false, why: 'Conviene moverse al menos 60 minutos al día.' },
    { e: '🍽️', t: 'Comer mirando una pantalla hace más fácil comer sin darte cuenta de cuánto comes.', v: true, why: 'Sin pantalla se atiende a la comida y a la familia.' },
    { e: '😰', t: 'Si he hecho algo mal en internet y me da vergüenza, es mejor no contarlo.', v: false, why: 'Un adulto de confianza puede ayudarte. Contarlo es lo seguro.' }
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
    { e: '🎒', t: 'Tu mochila pesa mucho. ¿Qué es mejor?', ok: 'Llevar solo lo de hoy, con las dos tiras y pegada a la espalda', ko: 'Llevarlo todo, pero cambiando la mochila de hombro cada rato', why: 'Cambiar de hombro sigue cargando un solo lado.' },
    { e: '📖', t: 'Llevas media hora sentado y te encorvas.', ok: 'Apoyar la espalda, poner los pies en el suelo y levantarme un momento', ko: 'Quedarme muy tieso sin moverme hasta terminar', why: 'La mejor postura también cansa si no cambias.' },
    { e: '⚽', t: 'Tienes un partido dentro de diez minutos.', ok: 'Mover las articulaciones y trotar suave, cada vez un poco más rápido', ko: 'Estirar con fuerza en frío y salir a toda velocidad', why: 'Los músculos fríos se lesionan antes.' },
    { e: '🧘', t: 'Acabas una carrera muy cansado.', ok: 'Seguir caminando, respirar hondo y estirar suavemente', ko: 'Tumbarme de golpe nada más llegar a la meta', why: 'El pulso debe bajar poco a poco.' },
    { e: '📦', t: 'Hay que levantar una caja pesada entre dos.', ok: 'Doblar las rodillas, acercar la caja al cuerpo y subir a la vez', ko: 'Doblar la espalda con las piernas rectas y tirar rápido', why: 'La fuerza la hacen las piernas.' },
    { e: '🗣️', t: 'Corriendo, puedes hablar pero no cantar. ¿Qué significa?', ok: 'Que voy a un buen ritmo', ko: 'Que tengo que parar ya porque voy demasiado rápido', why: 'Es una forma sencilla de medir la intensidad.' },
    { e: '🦘', t: 'Quieres fortalecer los huesos y los músculos.', ok: 'Saltar, trepar o correr al menos tres días a la semana', ko: 'Hacer solo estiramientos un día a la semana', why: 'Los huesos se fortalecen con impactos y esfuerzo.' },
    { e: '🦶', t: 'Notas un pinchazo fuerte en la pierna mientras juegas.', ok: 'Parar, avisar y no forzar la pierna', ko: 'Bajar el ritmo y seguir para que no se enfríe', why: 'El dolor fuerte es un aviso.' },
    { e: '💻', t: 'Vas a hacer un trabajo en el ordenador.', ok: 'Pantalla a la altura de los ojos, espalda apoyada y pausas', ko: 'Portátil sobre las piernas, tumbado en el sofá y sin parar', why: 'Así no se carga el cuello y descansa la vista.' }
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
    { e: '🫀', t: 'Pulso: golpes que se notan con cada latido' },
    { e: '🥚', t: 'Proteínas: construyen y reparan el cuerpo' },
    { e: '🍞', t: 'Hidratos de carbono: la principal fuente de energía' },
    { e: '🌙', t: 'Melatonina: sustancia que da sueño' },
    { e: '🛡️', t: 'Anticuerpo: defensa contra un germen concreto' },
    { e: '🦠', t: 'Virus: solo se multiplica dentro de un ser vivo' },
    { e: '🤝', t: 'Empatía: ponerse en el lugar del otro' },
    { e: '👣', t: 'Huella digital: rastro que dejas en internet' },
    { e: '⛑️', t: 'PAS: proteger, avisar y socorrer' },
    { e: '🦴', t: 'Aparato locomotor: huesos, músculos y articulaciones' }
  ];
  const deck = [];
  pairs.forEach(function (p, i) {
    deck.push({ id: i, kind: 'e', html: '<span class="big" aria-hidden="true">' + p.e + '</span>', label: p.t });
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
          const stars = moves <= 18 ? 3 : moves <= 28 ? 2 : 1;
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
    h('div', { class: 'q-kicker' }, 'Encuentra cada dibujo con su palabra y lo que significa'), info, grid, fb));
}

/* Juego 8 · Prueba final: pacientes de juguete (análisis de situaciones) */
function gamePruebaFinal(stage, api) {
  const cases = [
    { e: '🐰', n: 'Un conejo de peluche solo bebe zumos «100 % fruta» porque cree que son igual que la fruta.',
      q1: ['Toma el azúcar de la fruta sin su fibra y apenas bebe agua', 'Le faltan vitaminas porque la fruta no tiene', 'Bebe demasiado poco líquido'],
      q2: ['Beber agua y comer la fruta entera', 'Cambiar el zumo por néctar, que es más suave', 'Seguir con el zumo, pero en vaso grande'],
      w1: 'El zumo pierde la fibra y se toma mucha fruta de golpe.', w2: 'Agua para beber y fruta entera para comer.' },
    { e: '🧸', n: 'Un osito duerme de 9 a 7 entre semana, pero viernes y sábado se acuesta a la 1. El lunes no puede con su alma.',
      q1: ['Cambia mucho de horario y descoloca su reloj biológico', 'Duerme demasiado entre semana', 'El lunes desayuna demasiado pronto'],
      q2: ['Acostarse y levantarse a horas parecidas todos los días', 'Dormir toda la tarde del domingo', 'Acostarse a la 1 también entre semana'],
      w1: 'El cuerpo necesita regularidad.', w2: 'Un poco más tarde el fin de semana, sí; cuatro horas, no.' },
    { e: '🤖', n: 'Un robot pierde en un videojuego, grita a su hermana y después se siente mal.',
      q1: ['Actúa sin parar a notar y controlar su enfado', 'Siente enfado, y eso está prohibido', 'Su hermana es la que no controla sus emociones'],
      q2: ['Parar al notar el aviso, respirar, pedir perdón y pactar pausas', 'No volver a enfadarse nunca', 'Jugar más horas hasta ganar siempre'],
      w1: 'Sentir enfado está bien; lo que se elige es qué hacer con él.', w2: 'Reconocer el aviso del cuerpo da tiempo para elegir.' },
    { e: '🦖', n: 'Un dinosaurio hace una hora de fútbol el sábado y el resto de la semana no se mueve.',
      q1: ['Le falta actividad todos los días, no solo uno', 'Hace demasiado deporte el sábado', 'No hace ningún ejercicio en toda la semana'],
      q2: ['Sumar cada día 60 minutos: ir andando, jugar, bailar o montar en bici', 'Jugar siete horas seguidas el sábado', 'Cambiar el fútbol por ver partidos'],
      w1: 'El ejercicio no se acumula en un solo día.', w2: 'Se pueden sumar ratos hasta llegar a la hora diaria.' },
    { e: '🧳', n: 'Un muñeco explorador lleva la mochila en los dos hombros, pero muy baja y llena de libros que no usa.',
      q1: ['Carga peso de más y lo lleva lejos de la espalda alta', 'Lo hace todo bien porque usa las dos tiras', 'El problema es solo el color de la mochila'],
      q2: ['Llevar lo necesario y ajustar las tiras para pegarla a la espalda', 'Alargar más las tiras para que no roce', 'Pasar la mochila a un solo hombro'],
      w1: 'Usar las dos tiras no basta si va baja y muy cargada.', w2: 'Poco peso, alto y pegado a la espalda.' },
    { e: '💃', n: 'Una bailarina se tuerce el tobillo, se pone hielo directamente en la piel y sigue ensayando.',
      q1: ['No para, no avisa y aplica mal el frío', 'Solo se equivoca por usar frío', 'Lo hace bien, porque se pone hielo'],
      q2: ['Parar, avisar a un adulto y poner el frío envuelto en un paño', 'Cambiar el hielo por agua caliente y seguir', 'Vendarse fuerte ella sola y continuar'],
      w1: 'Seguir usando el pie puede empeorar la lesión.', w2: 'El hielo directo puede dañar la piel: siempre envuelto.' }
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

/* ---------- «Repasa lo aprendido»: tarjetas cortas antes de cada juego ---------- */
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
    { e: '😴', t: 'Dormir es necesario', p: 'Mientras duermes, tu cuerpo descansa y crece, y tu cerebro guarda lo que has aprendido. A tu edad conviene dormir entre 9 y 12 horas.' },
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
    { e: '📝', t: 'Repasamos todo', p: 'Vas a contestar 12 preguntas de todas las clases: alimentación, movimiento, descanso, higiene, emociones, primeros auxilios y pantallas.' },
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
    { e: '🧠', t: 'Repasa jugando', p: 'Vas a unir cada dibujo con una palabra de clase y su significado. ¡Fíjate bien en dónde está cada carta!' }
  ],
  13: [
    { e: '⛑️', t: 'Repasamos el método PAS', p: 'Proteger: mirar que no haya peligro. Avisar: llamar a un adulto. Socorrer: ayudar como diga el adulto. En una emergencia grave se llama al 112.' },
    { e: '🙂', t: 'Practicamos con cuidado', p: 'Es un juego de representación: nadie se hace daño de verdad. Hacemos cada simulacro con calma y cambiamos de papel para que todos probemos.' }
  ],
  12: [
    { e: '🧸', t: 'Casos de juguetes', p: 'Cada juguete tiene un hábito que no es muy bueno. Piensa qué le pasa y cómo podría mejorar, sin culpar a nadie.' }
  ]
};

const LEARN_MAS = {
  1: [{ e: '🔍', t: 'Las apariencias engañan', p: 'Hay cosas que parecen sanas y no lo son del todo, como un zumo de brik o dormir mucho solo el fin de semana. Piensa siempre qué le pasa de verdad al cuerpo.' }],
  2: [{ e: '🏷️', t: 'Lee la etiqueta', p: 'Los ingredientes van de más a menos. El azúcar puede llamarse jarabe de glucosa o dextrosa. Compara el azúcar que hay en 100 gramos.' }],
  3: [{ e: '🫁', t: 'Pulso y oxígeno', p: 'Los pulmones cogen oxígeno y el corazón lo reparte. Si cuentas los latidos en 15 segundos y multiplicas por 4, tienes las pulsaciones por minuto.' }],
  4: [{ e: '⏰', t: 'El reloj biológico', p: 'Levantarte y acostarte a horas parecidas pone en hora tu reloj. Dormir hasta mediodía el domingo no arregla el sueño perdido.' }],
  5: [{ e: '🛡️', t: 'Las defensas', p: 'La piel y los mocos frenan a los gérmenes. Si pasan, los glóbulos blancos fabrican anticuerpos. Las vacunas entrenan las defensas. Los antibióticos solo sirven contra bacterias.' }],
  6: [{ e: '💬', t: 'El mensaje yo', p: '«Me siento… cuando… y me gustaría…». Explica lo que te pasa sin atacar. Y si ves ciberacoso, no lo reenvíes y avisa.' }],
  7: [{ e: '⚠️', t: 'Señales de urgencia', p: 'No responde, no respira, sangra mucho o, tras un golpe en la cabeza, tiene sueño o vomita: 112. Con electricidad, no toques a la persona: que un adulto corte la luz.' }],
  9: [{ e: '👣', t: 'Huella digital', p: 'Lo que publicas puede copiarse aunque lo borres. Y en internet alguien puede hacerse pasar por quien no es.' }],
  10: [{ e: '🗣️', t: '¿Voy a buen ritmo?', p: 'Si puedes hablar pero no cantar, vas a buen ritmo. Saltar, trepar y correr fortalecen huesos y músculos.' }]
};
Object.keys(LEARN_MAS).forEach(function (k) { LEARN[k].push.apply(LEARN[k], LEARN_MAS[k]); });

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
      h('div', { class: 'q-kicker' }, '📖 Repasa lo aprendido · tarjeta ' + (i + 1) + ' de ' + cards.length),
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
  { id: 2, core: true, title: 'El plato equilibrado', sub: 'Recorre el supermercado y llena tu cesta de la compra.', area: 'cn', areaTxt: 'Ciencias + E. Física', icon: '🛒', color: '#c9f5e9', group: 'En parejas', time: '10 minutos', how: 'Pasa por seis pasillos del supermercado y elige un producto en cada uno. En cada pasillo hay varias opciones buenas: ¡tu cesta puede ser distinta a la de tu pareja!', start: gamePlato },
  { id: 3, core: true, mov: true, title: '¡Activa tu cuerpo!', sub: 'Circuito de cuatro estaciones en el patio o en el gimnasio.', area: 'ef', areaTxt: 'Educación Física', icon: '🏃', color: '#ffe0c2', group: 'Grupos de 4-5', time: '25 minutos', how: 'Esta actividad se hace fuera de la pantalla. Completad las cuatro estaciones del circuito, valorad cómo os ha ido en cada una con Mucho, Bastante, Poco o Nada y contestad cuatro preguntas.', start: gameActiva },
  { id: 4, core: true, title: 'El misterio del sueño perdido', sub: 'Descubre quién duerme mejor y marca lo que ayuda a dormir bien.', area: 'cn', areaTxt: 'Ciencias', icon: '🌙', color: '#e5dcff', group: 'Individual', time: '10-15 minutos', how: 'Decide quién tiene mejores hábitos de descanso, descubre por qué está cansado Mateo y marca todo lo que ayuda a dormir bien.', start: gameSueno },
  { id: 5, core: true, title: '¡Alerta gérmenes!', sub: 'Aprende cómo se contagian los gérmenes y cómo evitarlos.', area: 'cn', areaTxt: 'Ciencias', icon: '🦠', color: '#d4f7d4', group: 'Individual y en clase', time: '25-30 minutos', how: 'Contesta diez preguntas sobre gérmenes e higiene, haced un experimento en clase e investiga con ayuda de un adulto.', start: gameGermenes },
  { id: 6, core: true, title: 'Laboratorio de las emociones', sub: 'Ayuda a distintos personajes a entender y llevar bien lo que sienten.', area: 'cn', areaTxt: 'Ciencias', icon: '🔬', color: '#ffd9e8', group: 'Individual', time: '15 minutos', how: 'En cada situación marca todas las emociones que puede sentir el personaje y todas las ideas que le ayudarían a llevarlo bien. Al final escribirás tu propio consejo.', start: gameLaboratorio },
  { id: 7, core: true, title: '¡Socorro, necesitamos ayuda!', sub: 'Identifica qué ha pasado y cómo actuar con el método PAS.', area: 'ef', areaTxt: 'E. Física + Ciencias', icon: '⛑️', color: '#ffd0d0', group: 'Individual + grupo', time: '15 minutos + práctica', how: 'PAS significa Proteger, Avisar y Socorrer. En cada caso, primero identifica qué ha ocurrido y después elige cómo actuar. Después, practicaréis en grupo.', start: gameSocorro },
  { id: 8, core: true, title: 'Repaso antes de abrir la consulta', sub: 'Un cuestionario con todo lo que has aprendido para entrar en la consulta.', area: 'cn', areaTxt: 'Ciencias + E. Física', icon: '📝', color: '#fff0a8', group: 'Individual', time: '15 minutos', how: 'Doce preguntas de todas las clases. Al final verás qué contenidos tienes claro y cuáles te conviene repasar.', start: gameRepaso },
  { id: 9, core: false, title: 'Pantallas: ¿verdadero o falso?', sub: 'Decide si cada frase sobre el uso de las pantallas es verdadera o falsa.', area: 'cn', areaTxt: 'Ciencias', icon: '📱', color: '#d7e8ff', group: 'Individual', time: '10 minutos', how: 'Lee cada frase y elige «Verdadero» o «Falso». Después te explicaré por qué.', start: gamePantallas },
  { id: 10, core: false, title: 'Postura y movimiento', sub: 'Mochila, calentamiento y espalda recta: elige lo que cuida tu cuerpo.', area: 'ef', areaTxt: 'Educación Física', icon: '🧘', color: '#ffe0c2', group: 'Individual', time: '10 minutos', how: 'En cada situación hay una opción que cuida tu cuerpo y otra que no. ¡Encuéntrala!', start: gamePostura },
  { id: 11, core: false, title: 'Memoria de hábitos', sub: 'Une cada dibujo con una palabra y su significado con el menor número de intentos.', area: 'cn', areaTxt: 'Ciencias', icon: '🧠', color: '#e5dcff', group: 'Individual o en parejas', time: '10 minutos', how: 'Da la vuelta a dos cartas. Si son pareja, se quedan abiertas. Menos intentos, más estrellas.', start: gameMemoria },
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
    h('section', { class: 'portada' },
      h('img', { src: 'img/sala-espera.svg', width: '800', height: '510', alt: 'La Doctora Juguetes pide ayuda: sus pacientes no se cuidan nada bien. El osito dice: me acuesto a las tantas. El robot dice: no me quites la tablet. El dinosaurio dice: yo al patio no salgo.' }),
      h('p', {}, 'Soy la ', h('strong', {}, 'Doctora Juguetes'), ' y necesito un equipo de ', h('strong', {}, '🔎 detectives de la salud'), '. ¿Os animáis?'),
      h('div', { class: 'reto' }, '🏆 El gran reto: ¿qué necesita nuestro cuerpo para estar sano?'),
      h('div', { class: 'row' },
        h('a', { class: 'btn', href: '#/misiones' }, done ? 'Seguir jugando ▶' : '¡Empezar! ▶'),
        h('a', { class: 'btn alt', href: '#/inicial' }, '¿Qué sabéis ya?'),
        h('a', { class: 'btn alt', href: '#/final' }, 'La gran consulta'))
    ),
    h('ol', { class: 'steps' },
      h('li', {}, h('span', { class: 'n' }, '1'), h('strong', {}, 'Jugad'), h('p', {}, 'Ocho misiones para aprender hábitos saludables, y algunas extra.')),
      h('li', {}, h('span', { class: 'n' }, '2'), h('strong', {}, 'Conseguid estrellas'), h('p', {}, 'Cada misión da hasta tres estrellas. ¡Podéis repetirlas!')),
      h('li', {}, h('span', { class: 'n' }, '3'), h('strong', {}, 'La gran consulta'), h('p', {}, 'En equipo, atended a un juguete, escribid su receta y representad la consulta.'))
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
  const clases = TEMAS.map(function (t, i) { return { n: i + 1, e: t.e, t: t.t, sub: t.sub, c: t.c, url: '#/clases/' + (i + 1) }; })
    .concat([{ n: 8, e: '🏆', t: 'Reto final: La gran consulta', sub: 'Cada equipo atiende a un juguete, escribe su receta y representa la consulta.', c: '#ffe0c2', url: '#/final' }]);
  main.append(
    h('h1', {}, 'Proceso'),
    h('p', {}, 'Para ser detectives de la salud vamos a hacer ocho clases. Primero aprendemos con el profe y después jugamos.'),
    h('ul', { class: 'grid' }, clases.map(function (c) {
      return h('li', {}, h('a', { class: 'mission', href: c.url, style: '--c:' + c.c },
        h('span', { class: 'num' }, 'Clase ' + c.n),
        h('span', { class: 'ico', 'aria-hidden': 'true' }, c.e),
        h('h3', {}, c.t),
        h('p', { class: 'sub' }, c.sub),
        h('span', { class: 'done' }, 'Ver la clase')));
    })),
    h('h2', { style: 'margin-top:30px' }, 'Mis minijuegos'),
    h('p', {}, 'Cuando superes las 8 misiones principales, conseguirás tu diploma.'),
    bar,
    h('p', { class: 'legend' }, total + ' de ' + MAX_STARS + ' estrellas'),
    albumNode(),
    h('h2', { style: 'margin-top:26px' }, 'Misiones con pantalla'),
    h('ul', { class: 'grid' }, digital.map(missionCard)),
    h('h2', { style: 'margin-top:30px' }, 'Actividades de movimiento (sin pantalla)'),
    h('p', { class: 'legend' }, 'Se hacen en el patio, el gimnasio o el aula con tu profesor o profesora. Al final de la clase se contesta una sola encuesta.'),
    h('p', {}, h('a', { class: 'btn alt small', href: '#/encuesta/ef' }, '📝 Encuesta de Educación Física')),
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
    h('h2', { style: 'margin-top:30px' }, 'Para terminar'),
    h('p', { class: 'row' },
      h('a', { class: 'btn', href: '#/evaluacion' }, '🔎 Evaluación'),
      h('a', { class: 'btn alt', href: '#/autoevaluacion' }, '⭐ Autoevaluación'),
      h('a', { class: 'btn alt', href: '#/conclusion' }, '🏁 Conclusión')),
    h('p', { class: 'row', style: 'margin-top:26px' },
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
      h('a', { class: 'back', href: '#/misiones' }, '← Proceso'),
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
          openNow ? h('p', { class: 'unlock' }, '🎉 ¡Has superado las 8 misiones! Ya tienes todo para La gran consulta.') : null,
          h('div', { class: 'row', style: 'justify-content:center' },
            h('button', { class: 'btn alt', type: 'button', onclick: function () { launch(); } }, '↻ Repetir'),
            openNow
              ? h('a', { class: 'btn', href: '#/final' }, '🏥 La gran consulta')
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
      LEARN[g.id] ? h('button', { class: 'btn', type: 'button', onclick: function () { learnViewer(stage, LEARN[g.id], launch); } }, '📖 Repasa lo aprendido ▶') : null,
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
      .concat(['Práctica de primeros auxilios', 'Actividad final: La gran consulta'].map(function (t) { return [t].concat(NIVELES.map(function () { return caja; })).concat(['']); }));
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
      ['Hace el cartel', 'El cartel es claro, tiene dibujos y muestra los tres consejos.', 'El cartel se entiende a medias o le falta algún consejo.', 'El cartel no se entiende.'],
      ['Exposición y trabajo en equipo', 'Explican con claridad a la clase y todas las personas participan.', 'Explican con ayuda o participan solo algunas.', 'Les cuesta explicar o no colaboran.']
    ];
    main.append(volver, h('div', { class: 'hoja-page' },
      h('h1', {}, 'Rúbrica de la actividad final'),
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
    h('h2', {}, '🖨️ Para imprimir (para el profe)'),
    listaImprimibles(),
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
      h('li', {}, 'Entre 9 y 12 horas de sueño a esta edad.'),
      h('li', {}, 'Lavado de manos con agua y jabón durante unos 20 segundos.'),
      h('li', {}, 'Cepillado de dientes al menos dos veces al día, durante dos minutos.'),
      h('li', {}, 'El 112 como teléfono de emergencias y el método PAS (Proteger, Avisar, Socorrer).')),
    h('h2', {}, 'Fuentes de las clases'),
    h('ul', {}, Object.keys(FUENTES_TEMARIO).map(function (k) { return h('li', {}, enlace(FUENTES_TEMARIO[k][0], FUENTES_TEMARIO[k][1])); })),
    h('h2', {}, 'Cómo está hecha la web'),
    h('p', {}, 'Con HTML, CSS y JavaScript, sin librerías externas. Todas las actividades digitales son de creación propia; el circuito, el experimento y las prácticas de primeros auxilios se hacen sin pantalla.')
  ));
}

/* ---------- Valoración en positivo: nadie marca «no puedo» ---------- */
const NIVELES_VAL = ENCUESTA_EF.niveles.map(function (n, i) { return { v: 3 - i, e: n[0], t: n[1] }; });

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
  const goBtn = h('button', { class: 'btn green', type: 'button' }, 'Ya hemos practicado ▶');
  api.setProgress(0, sims.length);

  const cards = sims.map(function (s, i) {
    return h('article', { class: 'station-card' },
      h('div', { class: 'e', 'aria-hidden': 'true' }, s.e),
      h('div', { class: 'station-body' }, h('h3', {}, 'Simulacro ' + (i + 1) + ': ' + s.n), h('p', {}, s.t)));
  });

  stage.replaceChildren(h('div', { class: 'card' },
    h('div', { class: 'q-kicker' }, 'Actividad de movimiento · sin pantalla · en grupos, con tu profesor o profesora'),
    h('div', { class: 'q-title' }, 'Practicamos qué hacer ante un accidente'),
    h('p', {}, h('strong', {}, 'Es un juego de representación: '), 'nadie se hace daño de verdad. Lo hacéis con vuestro profesor o profesora, que supervisa cada simulacro.'),
    h('p', {}, h('strong', {}, 'Papeles: '), 'una persona hace de accidentada, otra ayuda y otra observa y apunta qué se ha hecho bien. Después cambiáis.'),
    h('p', {}, h('strong', {}, 'Material: '), 'una gasa, un paño y agua y jabón.'),
    h('div', { class: 'stations-list' }, cards),
    h('div', { class: 'row actions' }, goBtn)
  ));

  await new Promise(function (resolve) { goBtn.addEventListener('click', resolve); });
  const resumen = h('div', { class: 'practice' },
    h('p', {}, 'Lo importante es avisar siempre a un adulto y no mover a quien se ha hecho daño.'),
    h('p', {}, 'Cuando termine la clase: ', h('a', { href: '#/encuesta/ef' }, 'contesta la encuesta'), '.'));
  api.finish(sims.length, sims.length, undefined, resumen);
}

/* ---------- Enlace a la actividad final ---------- */
function muralCard() {
  return h('div', { class: 'card no-print', style: 'margin-top:14px' },
    h('strong', {}, '🏥 Actividad final: '), 'en clase y sin ordenador, ',
    h('a', { href: '#/final' }, '«La gran consulta»'), '.');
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
        h('a', { class: 'btn', href: '#/conclusion' }, '🏁 Ver la conclusión ▶'),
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
  main.append(
    h('div', { class: 'prose' },
    h('h1', {}, 'Guía para docentes'),
    resumenSesiones(),
    h('h2', {}, '📘 Guía didáctica'),
    h('p', {}, 'Justificación, concreción curricular, metodología, secuencia de actividades, evaluación, atención a la diversidad y recomendaciones para otros docentes.'),
    h('p', { class: 'row' }, h('a', { class: 'btn', href: 'pdf/guia_didactica.pdf', target: '_blank', rel: 'noopener' }, '📘 Abrir la guía didáctica (PDF)')),
    h('iframe', { class: 'guia-pdf no-print', src: 'pdf/guia_didactica.pdf', title: 'Guía didáctica en PDF', loading: 'lazy' }),
    h('h2', {}, 'Resumen del recurso'),
    h('ul', {},
      h('li', {}, h('strong', {}, 'Curso: '), '4.º de Educación Primaria (9-10 años).'),
      h('li', {}, h('strong', {}, 'Áreas: '), 'Ciencias Naturales y Educación Física.'),
      h('li', {}, h('strong', {}, 'Tema: '), 'hábitos saludables.'),
      h('li', {}, h('strong', {}, 'Figura de referencia: '), 'la Doctora Juguetes, que presenta cada misión y acompaña la actividad final.'),
      h('li', {}, h('strong', {}, 'Actividad final: '), '«La gran consulta». Cada equipo atiende a un juguete, escribe a mano su receta saludable y representa la consulta.')),
    h('h2', {}, 'Misiones: tiempo, agrupamiento y espacio'),
    h('p', { class: 'legend' }, 'Tiempos orientativos. Cada misión empieza con tarjetas para repasar lo aprendido.'),
    hojaTabla(['Misión', 'Áreas', 'Agrupamiento', 'Tiempo', 'Espacio', 'Tipo'], GAMES.map(function (g) {
      const tipo = g.id === 3 ? 'Movimiento sin pantalla y preguntas digitales' : g.id === 5 ? 'Digital propia y experimento sin pantalla' : g.id === 13 ? 'Movimiento sin pantalla (simulacro)' : 'Digital, creación propia';
      return [(g.core ? g.id + '. ' : 'Extra: ') + g.title, g.areaTxt, g.group, g.time, espacio(g), tipo];
    })),
    h('h2', {}, 'Hojas para imprimir'),
    h('ul', {},
      h('li', {}, h('a', { href: '#/hojas/seguimiento' }, 'Hoja de seguimiento individual')),
      h('li', {}, h('a', { href: '#/hojas/rubrica' }, 'Rúbrica de la actividad final')),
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
      h('p', {}, '¡Ahora toca La gran consulta!')
    ),
    h('p', { class: 'row no-print', style: 'margin-top:20px' },
      h('button', { class: 'btn', type: 'button', onclick: function () { window.print(); } }, '🖨️ Imprimir'),
      h('a', { class: 'btn alt', href: '#/final' }, 'La gran consulta'),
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
  setNav(page === 'juego' || page === 'diploma' || page === 'circuito' || page === 'clases' || page === 'consulta' || page === 'mural' || page === 'final' || page === 'encuesta' ? 'misiones' : page === 'hojas' || page === 'fuentes' ? (page === 'fuentes' ? 'recursos' : 'docentes') : page === 'inicial' ? 'inicio' : page);
  if (page === 'juego') { renderGame(parseInt(arg, 10)); }
  else {
    main.replaceChildren();
    if (page === 'misiones') pageMisiones(main);
    else if (page === 'consulta') pageFinal(main);
    else if (page === 'circuito') pageCircuito(main);
    else if (page === 'docentes') pageDocentes(main);
    else if (page === 'hojas') pageHoja(main, arg);
    else if (page === 'fuentes') pageFuentes(main);
    else if (page === 'mural' || page === 'final') pageFinal(main);
    else if (page === 'encuesta') pageEncuesta(main, arg);
    else if (page === 'imprimir') pageImprimir(main, arg);
    else if (page === 'autoevaluacion') pageAutoevaluacion(main);
    else if (page === 'clases') { if (TEMAS[parseInt(arg, 10) - 1]) pageClases(main, arg); else pageMisiones(main); }
    else if (page === 'tarea') pageTarea(main);
    else if (page === 'recursos') pageRecursos(main);
    else if (page === 'evaluacion') pageEvaluacion(main);
    else if (page === 'conclusion') pageConclusion(main);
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
