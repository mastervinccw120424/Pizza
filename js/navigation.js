/* ===== DOM HELPERS, SCREEN MANAGER, DIALOGS, FEEDBACK ===== */
window.PPQ = window.PPQ || {};

/* Safe element builder: all text goes through text nodes. */
PPQ.el = function (tag, attrs, ...children) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'class') n.className = v;
    else if (k in n && typeof v === 'boolean') n[k] = v;
    else n.setAttribute(k, v);
  }
  children.flat(Infinity).forEach(c => {
    if (c === null || c === undefined || c === false) return;
    const parts = typeof c === 'string' && c.includes(':') && PPQ.icons ? PPQ.icons.rich(c) : null;   // ":lock:" becomes an icon
    if (parts) n.append(...parts); else n.append(c);
  });
  return n;
};
/* Replace the text of an element, turning :icon: words into icons. */
PPQ.setText = function (node, text) {
  const parts = PPQ.icons.rich(String(text));
  node.replaceChildren(...(parts || [document.createTextNode(String(text))]));
};

PPQ.ui = (function () {
  const el = PPQ.el;
  function button(label, onclick, variant = 'yellow', attrs = {}) {
    const { class: extra = '', ...rest } = attrs;
    return el('button', { type: 'button', class: `btn ${variant} ${extra}`.trim(),
      onclick: e => { PPQ.audio.play('click'); onclick(e); }, ...rest }, label);
  }
  /* A button drawn with artwork. `label` is what screen readers announce. */
  function imageButton(name, label, onclick, attrs = {}) {
    const { class: extra = '', ...rest } = attrs;
    return el('button', { type: 'button', class: `img-btn ${name} ${extra}`.trim(), 'aria-label': label,
      onclick: e => { PPQ.audio.play('click'); onclick(e); }, ...rest }, PPQ.art.image(name));
  }
  function shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function stars(n, max = 3) {
    return el('span', { class: 'stars', role: 'img', 'aria-label': `${n} of ${max} stars` },
      Array.from({ length: max }, (_, i) => PPQ.art.image('star', '', i < n ? 'on' : 'off')));
  }
  function progressBar(pct, label) {
    return el('div', { class: 'bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pct, 'aria-label': label },
      el('i', { style: `width:${pct}%` }));
  }
  function table(head, rows, opts = {}) {
    return el('table', { class: 'data ' + (opts.class || '') },
      opts.caption && el('caption', {}, opts.caption),
      el('thead', {}, el('tr', {}, head.map(h => el('th', { scope: 'col' }, h)))),
      el('tbody', {}, rows.map(r => el('tr', {}, r.map((c, i) => el(i ? 'td' : 'th', i ? {} : { scope: 'row' }, c))))));
  }
  function legend(items) {
    return el('ul', { class: 'legend' }, items.map(i => el('li', {},
      el('span', { class: 'swatch', style: `background:${i.color}` }), i.label)));
  }
  function bubble(text, pose = 'wave') {
    return el('div', { class: 'chef-says' }, PPQ.art.chef(pose), el('p', { class: 'bubble' }, text));
  }

  /* ---- dialogs ---- */
  const stack = [];
  function modal(title, body, actions = [], opts = {}) {
    const previous = document.activeElement;
    const box = el('div', { class: 'modal panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      el('h2', { class: 'ribbon' }, title), el('div', { class: 'modal-body' }, body));
    const overlay = el('div', { class: 'overlay' }, box);
    const close = () => {
      const i = stack.findIndex(s => s.overlay === overlay);
      if (i < 0) return;
      stack.splice(i, 1);
      overlay.remove();
      if (!stack.length) document.getElementById('app').inert = false;
      if (previous && previous.isConnected) previous.focus();
      if (opts.onClose) opts.onClose();
    };
    if (actions.length) box.append(el('div', { class: 'actions' }, actions.map(a =>
      button(a.label, () => { if (a.close !== false) close(); if (a.run) a.run(); }, a.variant || 'yellow'))));
    document.body.append(overlay);
    stack.push({ overlay, close });
    document.getElementById('app').inert = true;
    (box.querySelector('button, input, select') || box).focus();
    return close;
  }
  const closeAll = () => { while (stack.length) stack[stack.length - 1].close(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && stack.length) stack[stack.length - 1].close(); });

  function confirm(title, message, yes, run) {
    modal(title, el('p', {}, message), [{ label: 'Cancel', variant: 'blue' }, { label: yes, variant: 'red', run }]);
  }
  function toast(message) {
    const t = el('div', { class: 'toast', role: 'status' }, message);   // message may contain :icon: words
    document.body.append(t);
    setTimeout(() => t.remove(), 4000);
  }
  function confetti() {
    if (PPQ.store.data.settings.reduced) return;
    const layer = el('div', { class: 'confetti', 'aria-hidden': 'true' });
    const bits = ['pizza', 'star', 'tomato', 'coin', 'sparkle', 'star', 'cheese'];
    for (let i = 0; i < 36; i++) {
      const b = bits[i % bits.length];
      layer.append(el('span', { style: `left:${Math.random() * 100}%;animation-delay:${Math.random() * 1.2}s;animation-duration:${2.2 + Math.random() * 1.8}s` },
        PPQ.icons.has(b) ? PPQ.icon(b) : PPQ.art.image(b, '', 'icon')));
    }
    document.body.append(layer);
    setTimeout(() => layer.remove(), 5500);
  }
  function burst(good, combo) {
    if (PPQ.store.data.settings.reduced) return;
    const words = good ? (combo >= 3 ? ['ON FIRE!', 'UNSTOPPABLE!', 'PIZZA GENIUS!'] : ['YUMMY!', 'GREAT!', 'AWESOME!', 'SUPER!'])
      : ['KEEP GOING!', 'TRY AGAIN!', 'YOU CAN DO IT!'];
    const layer = el('div', { class: 'burst' + (good ? '' : ' bad'), 'aria-hidden': 'true' },
      el('b', {}, words[Math.floor(Math.random() * words.length)]));
    if (good) for (let i = 0; i < 14; i++) {
      const a = i / 14 * Math.PI * 2, d = 110 + Math.random() * 120;
      layer.append(el('span', { style: `--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px` }, ['pizza', 'star', 'cheese', 'tomato'][i % 4] === 'star' ? PPQ.art.image('star', '', 'icon') : PPQ.icon(['pizza', 'star', 'cheese', 'tomato'][i % 4])));
    }
    document.body.append(layer);
    setTimeout(() => layer.remove(), 1000);
    if (good && combo >= 3) confetti();
  }
  return { burst, button, imageButton, shuffle, stars, progressBar, table, legend, bubble, modal, closeAll, confirm, toast, confetti };
})();

PPQ.nav = (function () {
  const screens = {};
  let cleanup = [], current = '';
  const register = (name, fn) => { screens[name] = fn; };
  const onLeave = fn => cleanup.push(fn);
  function go(name, params) {
    cleanup.forEach(fn => fn());
    cleanup = [];
    PPQ.ui.closeAll();
    const app = document.getElementById('app');
    const screen = PPQ.el('section', { class: `screen screen-${name}` });
    current = name;
    app.replaceChildren(screen);
    screens[name](screen, params || {});
    window.scrollTo(0, 0);
    const h = screen.querySelector('h1');
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  /* Standard top bar with Back and Home */
  function topbar(title, back) {
    const { el, ui } = PPQ;
    return el('header', { class: 'topbar' },
      back ? ui.imageButton('back', 'Back', () => go(back)) : el('span'),
      el('h1', { class: 'ribbon' }, title),
      ui.imageButton('home', 'Main menu', () => go('menu')));
  }
  /* Shrinks the current screen until it fits the window, so nothing needs scrolling. */
  let fitQueued = false;
  function fit() {
    const screen = document.querySelector('#app > .screen');
    if (!screen) return;
    const cs = getComputedStyle(document.getElementById('app'));
    const avail = innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    let z = 1;
    screen.style.zoom = 1;
    for (let i = 0; i < 5; i++) {
      const h = screen.scrollHeight * z;          // height as seen on screen
      if (h <= avail + 1) break;
      z = Math.max(0.5, z * avail / h);
      screen.style.zoom = z;
      if (z <= 0.5) break;
    }
    document.documentElement.classList.toggle('fits', screen.scrollHeight * z <= avail + 2 || z > 0.5);
  }
  function queueFit() { if (fitQueued) return; fitQueued = true; requestAnimationFrame(() => { fitQueued = false; fit(); }); }
  window.addEventListener('resize', queueFit);
  new MutationObserver(queueFit).observe(document.getElementById('app'), { childList: true, subtree: true, characterData: true });
  document.fonts && document.fonts.ready.then(queueFit);

  return { register, go, fit: queueFit, topbar, onLeave, get current() { return current; } };
})();
