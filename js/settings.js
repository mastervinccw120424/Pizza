/* ===== SETTINGS + GUIDE (shown as screens or as pause-menu dialogs) ===== */
window.PPQ = window.PPQ || {};
(function () {
  const { el, ui, store } = PPQ;

  function apply() {
    const s = store.data.settings, root = document.documentElement;
    root.dataset.text = s.textSize;
    root.classList.toggle('reduced', s.reduced);
    PPQ.audio.refreshMusic();
  }
  function set(key, value) { store.data.settings[key] = value; store.save(); apply(); }

  function toggle(label, icon, key) {
    const btn = el('button', { type: 'button', class: 'switch', role: 'switch', 'aria-label': label });
    const paint = () => {
      const on = store.data.settings[key];
      btn.setAttribute('aria-checked', on);
      btn.textContent = on ? 'ON' : 'OFF';
    };
    btn.addEventListener('click', () => { set(key, !store.data.settings[key]); paint(); PPQ.audio.play('click'); });
    paint();
    return el('div', { class: 'setting' }, el('span', { class: 'with-ico' }, PPQ.icon(icon), label), btn);
  }
  function slider(label, key) {
    const input = el('input', { type: 'range', min: 0, max: 100, step: 5, value: store.data.settings[key], 'aria-label': label });
    input.addEventListener('input', () => set(key, Number(input.value)));
    input.addEventListener('change', () => PPQ.audio.play('click'));
    return el('label', { class: 'setting' }, el('span', {}, label), input);
  }

  PPQ.settingsPanel = function (allowReset) {
    const sizes = el('div', { class: 'segmented', role: 'group', 'aria-label': 'Text size' });
    [['normal', 'A', 'Normal'], ['large', 'A+', 'Large'], ['xlarge', 'A++', 'Extra large']].forEach(([id, short, name]) => {
      sizes.append(el('button', { type: 'button', 'aria-label': name + ' text', 'aria-pressed': store.data.settings.textSize === id,
        onclick: e => { set('textSize', id); [...sizes.children].forEach(c => c.setAttribute('aria-pressed', c === e.currentTarget)); } }, short));
    });
    return el('div', { class: 'settings' },
      toggle('Sound effects', 'sound', 'sfx'),
      slider('Effects volume', 'sfxVol'),
      toggle('Background music', 'music', 'music'),
      slider('Music volume', 'musicVol'),
      el('div', { class: 'setting' }, el('span', {}, ':text: Text size'), sizes),
      toggle('Reduced animations', 'turtle', 'reduced'),
      allowReset && ui.button(':retry: Reset game progress', () => ui.confirm('Reset progress?',
        'This erases your name, scores, stars, coins and badges on this device. This cannot be undone.',
        'Yes, erase it', () => { store.resetProgress(); ui.toast('Progress was reset.'); PPQ.nav.go('menu'); }), 'red'));
  };

  PPQ.guidePanel = function () {
    const pass = PPQ.CONFIG.passingScore;
    const [s2, s3] = PPQ.CONFIG.starScores;
    const topics = [
      [':flag: How to start', 'Tap PLAY, type your name, pick an avatar, meet the Pizza Chef and finish the short tutorial.'],
      [':map: Moving between levels', 'Open the level map. Level 1 is open first. Pass a level to unlock the next one. The Back button goes back and the Home button goes to the Main Menu.'],
      [':clipboard: Answering questions', `Type a number or tap a choice, a row or a pizza slice, then press Submit. You have ${PPQ.CONFIG.attemptsPerItem} tries for each question. Press Hint if you are stuck.`],
      [':pizza: Building a pie graph', 'First find each angle. Choose a different color for each flavor. Tap a flavor, then use + and − (or drag the white dot) until its slice matches. All slices must fill 360°. Then add a title, legend and labels.'],
      ['Scoring', `First try = full points. Later tries earn part of the points. You need ${pass}% to pass. ${pass}% gives 1 star, ${s2}% gives 2 stars and ${s3}% gives 3 stars.`],
      [':medal: Badges and coins', 'Each level you pass gives its own badge and pizza coins. Coins grow only when you beat your best result.'],
      [':retry: Retrying', 'You can replay any open level. Your best score and badges are never taken away.'],
      [':cap: Final Assessment', 'It opens after all six levels. Answers are shown only after you submit.']
    ];
    let i = 0;
    const box = el('div', { class: 'guide' });
    const show = () => box.replaceChildren(
      el('div', { class: 'card' }, el('h3', {}, topics[i][0]), el('p', {}, topics[i][1])),
      el('div', { class: 'actions' },
        ui.imageButton('back', 'Previous tip', () => { i = (i + topics.length - 1) % topics.length; show(); }),
        el('span', { class: 'muted' }, `${i + 1} / ${topics.length}`),
        ui.imageButton('next', 'Next tip', () => { i = (i + 1) % topics.length; show(); })));
    show();
    return box;
  };

  PPQ.settings = { apply };

  PPQ.nav.register('settings', screen => screen.append(PPQ.nav.topbar('Settings', 'menu'),
    el('div', { class: 'panel narrow' }, PPQ.settingsPanel(true), ui.button(':check: Close', () => PPQ.nav.go('menu'), 'green'))));
  PPQ.nav.register('guide', screen => screen.append(PPQ.nav.topbar('How to Play', 'menu'),
    el('div', { class: 'split chef-side' },
      ui.bubble('Read the data carefully, then slice it into answers!', 'wave'),
      el('div', { class: 'panel' }, PPQ.guidePanel()))));
})();
