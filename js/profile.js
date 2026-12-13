/* ===== SPLASH, MAIN MENU, PLAYER PROFILE ===== */
window.PPQ = window.PPQ || {};
(function () {
  const { el, ui, store, nav, rewards } = PPQ;

  PPQ.logo = () => el('div', { class: 'logo', role: 'img', 'aria-label': 'Pizza Pie Quest: Slice, Solve, Learn!' },
    PPQ.art.image('logo', '', 'logo-img'),
    el('div', { class: 'logo-tag' }, 'SLICE • SOLVE • LEARN!'));

  const hasProgress = () => {
    const d = store.data;
    return !!(d.profile.name || d.resume || d.storySeen);
  };
  /* Where "Play" / "Continue" should take the player */
  function continueGame() {
    PPQ.orientation.goLandscape();
    const d = store.data;
    if (d.resume && rewards.isUnlocked(d.resume.levelId)) return PPQ.levels.start(d.resume.levelId, true);
    if (d.assessment.draft) return nav.go('assessment');
    nav.go('levels');
  }

  nav.register('splash', screen => {
    const fill = el('i'), status = el('p', { class: 'loading-text', role: 'status' }, 'Loading… 0%');
    screen.append(PPQ.logo(), PPQ.art.chef('cheer'), el('div', { class: 'bar big' }, fill), status);
    let pct = 0;
    const timer = setInterval(() => {
      pct = Math.min(100, pct + 5);
      fill.style.width = pct + '%';
      status.textContent = `Loading… ${pct}%`;
      if (pct === 100) { clearInterval(timer); nav.go('menu'); }
    }, 60);
    nav.onLeave(() => clearInterval(timer));
  });

  nav.register('menu', screen => {
    const d = store.data;
    screen.append(
      el('h1', { class: 'sr-only' }, 'Pizza Pie Quest main menu'),
      PPQ.logo(),
      el('div', { class: 'menu-body' },
        el('div', { class: 'menu-art' }, PPQ.art.chef('wave')),
        el('nav', { class: 'menu-buttons', 'aria-label': 'Main menu' },
          hasProgress() && ui.imageButton('continue', 'CONTINUE', continueGame),
          ui.imageButton('play', 'PLAY', () => { PPQ.orientation.goLandscape(); nav.go('levels'); }),
          el('div', { class: 'menu-row' },
            ui.imageButton('guide', 'GUIDE', () => nav.go('guide')),
            ui.imageButton('settings', 'SETTINGS', () => nav.go('settings'))),
          el('div', { class: 'menu-row' },
            ui.imageButton('rewards', 'REWARDS', () => nav.go('rewards')),
            d.profile.name ? ui.imageButton('profile', 'MY PROFILE', () => nav.go('profile')) : ''),
          PPQ.CONFIG.researchMode && ui.button(':clipboard: Research Tests', () => nav.go('research'), 'cream'))),
      store.persistent ? '' : el('p', { class: 'notice' }, ':warning: This browser is blocking storage, so your progress may be lost when you close the page.'));
  });

  nav.register('profile', screen => {
    const d = store.data;
    let avatar = d.profile.avatar;
    const name = el('input', { type: 'text', id: 'player-name', maxlength: 20, value: d.profile.name, placeholder: 'Type your name', autocomplete: 'off' });
    const error = el('p', { class: 'error', role: 'alert' });
    const avatars = el('div', { class: 'avatars', role: 'group', 'aria-label': 'Choose your avatar' });
    PPQ.CONFIG.avatars.forEach((a, i) => avatars.append(el('button', { type: 'button', 'aria-pressed': i === avatar, 'aria-label': `Avatar ${i + 1}: ${a}`,
      onclick: e => { avatar = i; PPQ.audio.play('click'); [...avatars.children].forEach(c => c.setAttribute('aria-pressed', c === e.currentTarget)); } }, PPQ.icons.avatar(i))));

    // A plain button (not a <form>): previewers that sandbox pages block form submission.
    function submit() {
      const clean = name.value.replace(/\s+/g, ' ').trim();
      if (!clean) { error.textContent = 'Please type a name first.'; name.focus(); return; }
      d.profile = { name: clean, avatar };
      store.save();
      nav.go('levels');
    }
    const done = rewards.completed().length, pct = rewards.progress();
    screen.append(nav.topbar('Player Profile', 'levels'),
      el('div', { class: 'split' },
        el('div', { class: 'panel', onkeydown: e => { if (e.key === 'Enter' && e.target === name) submit(); } },
          el('label', { for: 'player-name', class: 'field-label' }, 'Player name'), name, error,
          el('p', { class: 'field-label' }, 'Avatar'), avatars,
          ui.imageButton('play', 'Save and play', submit, { class: 'center-self' })),
        el('div', { class: 'panel' },
          el('div', { class: 'stats' },
            el('div', {}, el('b', {}, PPQ.art.icon('star'), ` ${rewards.totalStars()}`), 'Stars'),
            el('div', {}, el('b', {}, PPQ.art.icon('coin'), ` ${rewards.totalCoins()}`), 'Pizza coins'),
            el('div', {}, el('b', {}, `${done} / 6`), 'Levels done')),
          el('p', { class: 'field-label' }, `Overall progress: ${pct}%`), ui.progressBar(pct, 'Overall progress'),
          el('p', { class: 'field-label' }, 'My badges'),
          el('div', { class: 'badge-row' }, PPQ.CONFIG.levels.map(l => el('figure', {},
            PPQ.art.badge(l.icon, rewards.isPassed(l.id), l.badge),
            el('figcaption', {}, rewards.isPassed(l.id) ? l.badge : `Level ${l.id} :lock:`)))))));
  });

  nav.register('rewards', screen => {
    const stat = (icon, value, label) => el('div', {}, PPQ.art.image(icon, '', 'reward-art'), el('b', {}, value), label);
    screen.append(nav.topbar('My Rewards', 'menu'),
      el('div', { class: 'panel narrow center' },
        el('div', { class: 'stats' },
          stat('star', String(rewards.totalStars()), 'Stars'),
          stat('coin', String(rewards.totalCoins()), 'Pizza coins'),
          stat('shield', `${rewards.completed().length} / 6`, 'Badges'),
          stat('trophy', store.data.assessment.best === null ? '—' : store.data.assessment.best + '%', 'Best final score')),
        el('div', { class: 'badge-row' }, PPQ.CONFIG.levels.map(l => el('figure', {},
          PPQ.art.badge(l.icon, rewards.isPassed(l.id), l.badge),
          el('figcaption', {}, rewards.isPassed(l.id) ? l.badge : `Level ${l.id} :lock:`)))),
        el('div', { class: 'actions' },
          store.data.assessment.last && ui.button(':medal: My Results', () => nav.go('results'), 'yellow'),
          ui.button(':map: Level map', () => nav.go(store.data.tutorialDone ? 'levels' : 'profile'), 'green'))));
  });
})();
