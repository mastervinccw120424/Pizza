/* ===== STORY INTRODUCTION + INTERACTIVE TUTORIAL ===== */
window.PPQ = window.PPQ || {};
(function () {
  const { el, ui, store, nav } = PPQ;

  nav.register('story', screen => {
    const name = store.data.profile.name || 'friend';
    const lines = [
      [`Welcome to Pizza Kingdom, ${name}! I am the royal Pizza Chef.`, 'wave'],
      ['My restaurant is very busy, but I cannot tell which pizzas my customers like best!', 'oops'],
      ['From today, you are my Junior Pizza Scientist.', 'cheer'],
      ['You will calculate preferences, build pie graphs and read survey results.', 'think'],
      ['Then you will investigate data, make conclusions and solve real pizza problems.', 'think'],
      ['First, let me show you how pie graphs work. Ready?', 'cheer']
    ];
    let i = 0;
    const stage = el('div', { class: 'story-stage' }), controls = el('div', { class: 'actions' });
    function show() {
      stage.replaceChildren(ui.bubble(lines[i][0], lines[i][1]), el('p', { class: 'muted' }, `${i + 1} / ${lines.length}`));
      controls.replaceChildren(
        ui.imageButton('back', 'Back', () => { if (i) { i--; show(); } else nav.go('levels'); }),
        i < lines.length - 1 ? ui.imageButton('next', 'Next', () => { i++; show(); })
          : ui.button("Start Tutorial :arrow-r:", () => { store.data.storySeen = true; store.save(); nav.go('tutorial'); }, 'green'));
    }
    show();
    screen.append(nav.topbar('Meet the Pizza Chef', 'menu'), el('div', { class: 'panel narrow' }, stage, controls));
  });

  nav.register('tutorial', screen => {
    let step = 0;
    const counts = [{ id: 'c', label: 'Cheese', value: 4, color: '#FFC83D' }, { id: 'p', label: 'Pepperoni', value: 3, color: '#F05B45' },
      { id: 'h', label: 'Hawaiian', value: 3, color: '#73C8F2' }];
    let picked = 'c', practiceDone = false;
    const body = el('div', { class: 'panel' }), controls = el('div', { class: 'actions' });

    function graph(withLegend, withSteppers) {
      const wrap = el('div', { class: 'graph-box' });
      function draw() {
        const values = counts.map(c => c.value), total = PPQ.pie.total(values);
        const pct = PPQ.pie.percentages(values), ang = PPQ.pie.angles(values);
        const s = counts.find(c => c.id === picked), i = counts.indexOf(s);
        const approx = (s.value * 3600 % total) || (s.value * 1000 % total) ? '≈ ' : '= ';
        wrap.replaceChildren(
          el('p', { class: 'graph-title' }, 'Favorite Flavors'),
          PPQ.pie.render({ slices: counts.map((c, k) => ({ ...c, text: pct[k] + '%' })), selected: [picked],
            onSelect: id => { picked = id; draw(); } }),
          withLegend ? ui.legend(counts) : '',
          !withSteppers ? '' : el('div', { class: 'steppers' }, counts.map(c => el('div', { class: 'stepper' },
            el('span', {}, c.label),
            ui.button('−', () => { if (c.value > 1) c.value--; picked = c.id; draw(); }, 'icon', { 'aria-label': `One less ${c.label} vote` }),
            el('b', {}, String(c.value)),
            ui.button('+', () => { if (c.value < 20) c.value++; picked = c.id; draw(); }, 'icon', { 'aria-label': `One more ${c.label} vote` })))),
          el('div', { class: 'readout', role: 'status' },
            el('b', {}, `${s.label}: ${s.value} of ${total} votes`),
            el('span', {}, `Percentage: (${s.value} ÷ ${total}) × 100 ${approx}${pct[i]}%`),
            el('span', {}, `Angle: (${s.value} ÷ ${total}) × 360° ${approx}${ang[i]}°`)));
      }
      draw();
      return wrap;
    }

    const steps = [
      { t: 'What is a pie graph?', say: 'A pie graph is a circle cut into slices. It shows how a whole group is shared into categories. Tap a slice!', view: () => graph(false) },
      { t: 'The whole circle', say: 'The whole circle is ALL the data: every vote together. That is 100% and a full turn of 360°.', view: () => graph(false) },
      { t: 'A slice (sector)', say: 'Each slice, called a sector, is one category. More votes means a bigger slice. Change the votes and watch!', view: () => graph(false, true) },
      { t: 'Percentages', say: 'A percentage is a part out of 100.\nPercentage = (Category Frequency ÷ Total Frequency) × 100\nAll percentages add up to 100%.', view: () => graph(false, true) },
      { t: 'Angle measures', say: 'The angle at the center tells how wide a slice is.\nAngle = (Category Frequency ÷ Total Frequency) × 360°\nAll angles add up to 360°.\nWhen numbers do not divide exactly, we round (≈) and adjust so the totals stay 100% and 360°.', view: () => graph(false, true) },
      { t: 'Titles, labels and legends', say: 'The title tells what the data is about. Labels give the value of a slice. The legend tells which color means which category.', view: () => graph(true) },
      { t: 'Quick practice', say: '5 out of 20 customers chose Mushroom. Answer both questions.', view: practice }
    ];

    function practice() {
      const done = { pct: false, ang: false };
      const q = (key, text, options, answer, explain) => {
        const fb = el('p', { class: 'feedback', role: 'status' });
        const box = el('div', { class: 'choices' });
        ui.shuffle(options).forEach(o => box.append(el('button', { type: 'button', class: 'choice', 'data-value': o, onclick: e => {
          const ok = o === answer;
          done[key] = done[key] || ok;
          PPQ.audio.play(ok ? 'correct' : 'wrong');
          [...box.children].forEach(c => c.classList.remove('right', 'wrong'));
          e.currentTarget.classList.add(ok ? 'right' : 'wrong');
          fb.className = 'feedback ' + (ok ? 'good' : 'try');
          PPQ.setText(fb, ok ? ':check: Excellent work! ' + explain : ':retry: Good try! Divide 5 by 20 first, then multiply.');
          if (done.pct && done.ang) { practiceDone = true; paintControls(); }
        } }, o)));
        return el('div', { class: 'card' }, el('h3', {}, text), box, fb);
      };
      return el('div', {},
        q('pct', 'What percentage chose Mushroom?', ['5%', '20%', '25%', '40%'], '25%', '(5 ÷ 20) × 100 = 25%.'),
        q('ang', 'What is the angle of the Mushroom slice?', ['25°', '72°', '90°', '180°'], '90°', '(5 ÷ 20) × 360° = 90°.'));
    }

    function paintControls() {
      const last = step === steps.length - 1;
      controls.replaceChildren(
        ui.imageButton('back', 'Back', () => { if (step) { step--; show(); } else nav.go('story'); }),
        last ? ui.button('Go to Level Map :arrow-r:', () => { store.data.tutorialDone = true; store.save(); nav.go('levels'); }, 'green',
          { disabled: !practiceDone && !store.data.tutorialDone })
          : ui.imageButton('next', 'Next', () => { step++; show(); }));
    }
    function show() {
      const s = steps[step];
      body.replaceChildren(el('p', { class: 'muted' }, `Step ${step + 1} of ${steps.length}`), el('h2', {}, s.t),
        el('div', { class: 'split inner' }, ui.bubble(s.say, step === 6 ? 'think' : 'wave'), s.view()));
      paintControls();
    }
    show();
    screen.append(nav.topbar('Tutorial', 'menu'), body, controls);
  });
})();
