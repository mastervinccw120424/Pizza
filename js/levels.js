/* ===== LEVEL MAP + LEVEL RUNNER (attempts, hints, feedback, scoring, resume) ===== */
window.PPQ = window.PPQ || {};
PPQ.levels = (function () {
  const { el, ui, store, nav, rewards, scoring } = PPQ;
  const defs = {};                          // filled by js/levels/level*.js
  const define = (id, factory) => { defs[id] = factory; };
  const info = id => PPQ.CONFIG.levels[id - 1];

  /* ---------- runner ---------- */
  function start(id, resume, timed) {
    if (!rewards.isUnlocked(id)) { nav.go('levels'); ui.toast(':lock: That level is still locked.'); return; }
    const saved = resume && store.data.resume && store.data.resume.levelId === id ? store.data.resume : null;
    if (!saved) {
      store.data.resume = { levelId: id, index: 0, results: [], tries: 0, timed: !!timed, speed: 0, state: {} };
      store.save();
    }
    nav.go('play', { id });
  }

  nav.register('play', (screen, { id }) => {
    const run = store.data.resume;
    if (!run || run.levelId !== id) return nav.go('levels');
    const def = defs[id](run.state), items = def.items, max = PPQ.CONFIG.attemptsPerItem;
    run.index = Math.min(run.index, items.length);
    run.results.length = Math.min(run.results.length, run.index);
    let finished = false, tick = null, remaining = 0, inTime = true, combo = 0;

    const comboEl = el('div', { class: 'chip combo', hidden: true }), scoreEl = el('b'), stepEl = el('b'), timerEl = el('div', { class: 'chip timer', hidden: !run.timed });
    const dots = el('div', { class: 'dots', 'aria-hidden': 'true' });
    const visual = el('div', { class: 'panel visual' }), card = el('div', { class: 'panel question' });
    const hud = el('header', { class: 'hud' },
      el('div', { class: 'chip green' }, 'Question ', stepEl),
      timerEl,
      comboEl, el('div', { class: 'chip gold' }, 'Score ', scoreEl),
      ui.imageButton('pause', 'Pause', pause));
    screen.append(hud, el('h1', { class: 'level-title' }, `Level ${id}: ${info(id).name}`), dots,
      def.banner || '', el('div', { class: 'split play' }, visual, card));
    nav.onLeave(stopTimer);

    function stopTimer() { clearInterval(tick); tick = null; }
    function runTimer() {
      stopTimer();
      if (!run.timed) return;
      const paint = () => { PPQ.setText(timerEl, remaining > 0 ? `:clock: ${remaining}s` : ':clock: Take your time'); };
      paint();
      if (remaining <= 0) return;
      tick = setInterval(() => {
        remaining--;
        if (remaining <= 0) { inTime = false; stopTimer(); }
        paint();
      }, 1000);
    }
    function pause() {
      stopTimer();
      let close;
      const body = el('div', { class: 'stack' },
        ui.button(':play: Resume', () => close(), 'green'),
        ui.imageButton('retry', 'Retry: restart this level', () => ui.confirm('Restart level?', 'Your answers in this round will be cleared.', 'Restart',
          () => start(id, false, run.timed))),
        ui.button(':book: Guide', () => ui.modal('How to Play', PPQ.guidePanel(), [{ label: 'Close', variant: 'green' }]), 'blue'),
        ui.button(':gear: Settings', () => ui.modal('Settings', PPQ.settingsPanel(false), [{ label: 'Close', variant: 'green' }]), 'orange'),
        ui.button(':map: Level map (progress saved)', () => nav.go('levels'), 'cream'),
        ui.imageButton('home', 'Main menu', () => nav.go('menu')));
      close = ui.modal('Paused', body, [], { onClose: () => { if (!card.querySelector('.next')) runTimer(); } });
    }
    function paintHud() {
      const got = run.results.reduce((n, r) => n + r.score, 0);
      scoreEl.textContent = Math.round(got * 100);
      stepEl.textContent = `${Math.min(items.length, run.index + 1)}/${items.length}`;
      dots.replaceChildren(...items.map((_, i) => {
        const r = run.results[i];
        return el('span', { class: r ? (r.solved ? 'ok' : 'miss') : i === run.index ? 'now' : '' }, r ? (r.solved ? PPQ.icon('check') : PPQ.icon('cross')) : '');
      }));
    }

    function showItem(index) {
      if (index >= items.length) return finish();
      const item = items[index];
      paintHud();
      stepEl.textContent = `${index + 1}/${items.length}`;
      visual.replaceChildren();
      const view = def.visual(visual, item, run.state);
      const feedback = el('div', { class: 'feedback', role: 'status', 'aria-live': 'polite' });
      const hint = el('div', { class: 'hint with-chef', hidden: true }, PPQ.art.chef('think'), el('p', {}, ':bulb: ' + item.hint));
      const say = (pose, ...parts) => feedback.replaceChildren(PPQ.art.chef(pose), el('p', {}, ...parts));
      const controls = el('div', { class: 'actions' });
      const tries = el('p', { class: 'muted' });
      card.replaceChildren(item.step ? el('p', { class: 'step-tag' }, item.step) : '', el('h2', {}, item.prompt));
      const widget = item.mount({ view, state: run.state, save: () => store.save(), visual });
      const submit = ui.imageButton('submit', 'Submit', check, { class: 'submit' });
      card.append(widget.node, hint, feedback, controls, tries);
      controls.append(ui.imageButton('hint', 'Hint', () => { hint.hidden = false; }), submit);
      const paintTries = () => { tries.textContent = `Tries left: ${max - run.tries}`; };
      paintTries();
      card.onkeydown = e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); if (!submit.disabled) check(); } };
      remaining = PPQ.CONFIG.timedSeconds; inTime = true; runTimer();
      let resolved = false;

      function check() {
        if (resolved) return;
        const result = widget.read();
        feedback.className = 'feedback';
        if (result.invalid) { feedback.replaceChildren(el('p', {}, ':stop: ' + result.invalid)); return; }
        run.tries++;
        if (result.correct) return resolve(true);
        PPQ.audio.play('wrong');
        if (run.tries >= max) return resolve(false, result.why);
        store.save();
        paintTries();
        feedback.className = 'feedback with-chef try';
        say('oops', el('b', {}, ':retry: Good try! Not yet. '), result.why ? result.why + ' ' : '', 'Hint: ' + item.hint);
      }

      function resolve(solved, why) {
        resolved = true;
        stopTimer();
        const used = run.tries;
        run.results[index] = { score: scoring.itemScore(used, solved), solved };
        run.index = index + 1;
        run.tries = 0;
        if (solved && run.timed && inTime) run.speed++;
        if (!solved) widget.reveal();
        widget.lock();
        if (item.after) item.after({ view, state: run.state, solved });
        if (view && view.update) view.update();
        store.save();
        paintHud();
        stepEl.textContent = `${index + 1}/${items.length}`;
        if (solved) PPQ.audio.play('correct');
        combo = solved && used === 1 ? combo + 1 : 0;
        comboEl.hidden = combo < 2;
        PPQ.setText(comboEl, `:fire: x${combo}`);
        comboEl.classList.remove('pop'); void comboEl.offsetWidth; comboEl.classList.add('pop');
        ui.burst(solved, combo);
        feedback.className = 'feedback with-chef ' + (solved ? 'good' : 'try');
        say(solved ? 'cheer' : 'oops',
          el('b', {}, solved ? ':check: Excellent work! ' : ':book: Let’s solve it together. '),
          why ? el('span', {}, why + ' ') : '',
          el('span', { class: 'explain' }, item.explain));
        card.querySelector('.hint').hidden = true;
        PPQ.setText(tries, solved && run.timed && inTime ? ':bolt: Speed bonus!' : '');
        const more = index + 1 < items.length;
        const next = more ? ui.imageButton('next', 'Next', () => showItem(index + 1), { class: 'next' })
          : ui.button('See results :flag:', () => showItem(index + 1), 'green', { class: 'next' });
        controls.replaceChildren(next);
        next.focus();
        if (def.onResolve) def.onResolve(run.results, solved);
      }
    }

    function finish() {
      if (finished) return;
      finished = true;
      stopTimer();
      const pct = scoring.percent(run.results.map(r => r.score), items.length);
      const missed = items.filter((_, i) => !run.results[i] || !run.results[i].solved)
        .map(i => ({ prompt: i.prompt, explain: i.explain }));
      const speed = run.speed;
      const outcome = rewards.record(id, pct, speed);
      nav.go('levelResult', { id, pct, missed, speed, timed: run.timed, ...outcome });
    }

    if (def.onResolve) def.onResolve(run.results);
    showItem(run.index);
  });

  nav.register('levelResult', (screen, r) => {
    const l = info(r.id), passed = r.passedNow, next = r.id < 6 ? r.id + 1 : null;
    screen.append(
      el('div', { class: 'panel narrow center result' },
        el('h1', { class: 'ribbon' }, passed ? 'Level Complete!' : 'Almost there!'),
        PPQ.art.chef(passed ? 'cheer' : 'oops'),
        passed ? PPQ.art.badge(l.icon, true, l.badge) : null,
        el('p', { class: 'big-score' }, `${r.pct}%`),
        ui.stars(r.stars),
        el('p', {}, passed ? [`${r.newBadge ? 'New badge earned: ' : 'Badge: '}${l.badge}. `, PPQ.art.icon('coin'), ` +${r.coinsEarned} pizza coins.`]
          : `You need ${PPQ.CONFIG.passingScore}% to pass. Read the solutions below, then try again. You can do it!`),
        r.timed && el('p', {}, `:bolt: Speed answers: ${r.speed}`),
        el('div', { class: 'actions' },
          passed && (next ? ui.imageButton('next', 'Continue', () => nav.go('levels'))
            : ui.button('To Final Assessment :arrow-r:', () => nav.go(rewards.allLevelsDone() ? 'assessment' : 'levels'), 'green')),
          ui.imageButton('retry', 'Retry', () => start(r.id, false, r.timed)),
          ui.button('Level map', () => nav.go('levels'), 'blue'),
          ui.imageButton('home', 'Main menu', () => nav.go('menu'))),
        r.missed.length ? el('details', { class: 'review', open: !passed },
          el('summary', {}, `Review ${r.missed.length} solution(s)`),
          r.missed.map(m => el('div', { class: 'card' }, el('h3', {}, m.prompt), el('p', { class: 'explain' }, m.explain)))) : null));
    if (passed) { PPQ.audio.play('win'); ui.confetti(); }
  });

  PPQ.test = { level: id => defs[id]({}) };   // used by tests/e2e.js
  return { define, start, info };
})();
