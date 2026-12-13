/* ===== FINAL ASSESSMENT (and optional research pretest/posttest) =====
   2 questions for each of the 6 competencies. No answers shown before submit. */
window.PPQ = window.PPQ || {};
PPQ.assessment = (function () {
  const { el, ui, store, nav, rewards, lv, DATA, pie, scoring } = PPQ;

  function build(form) {
    const f = DATA[form];
    const t = lv.sum(f.calc), a = f.calc.items[0], b = f.calc.items[1];
    const bt = lv.sum(f.build), bAngles = f.build.items.map(i => i.value / bt * 360);
    const readHi = lv.max(f.read), [r1, r2] = f.read.items;
    const dHi = lv.max(f.digital), dLo = lv.min(f.digital);
    const iTop = lv.max(f.infer), iLow = lv.min(f.infer);
    const [s1, s2] = f.solve.items, N = f.solveTotal;
    const ids = set => set.items.map(i => ({ v: i.id, label: i.label }));
    const graphOption = (v, angles) => ({ v, angles });
    const wrong1 = [bAngles[1], bAngles[0], bAngles[2]], wrong2 = [120, 120, 120];
    const q = (c, type, prompt, extra) => ({ c, type, prompt, ...extra });
    return [
      q(1, 'num', `What is the angle measure for ${a.label}?`, { show: 'table', set: f.calc, answer: a.value / t * 360, unit: '°',
        explain: `(${a.value} ÷ ${t}) × 360° = ${lv.fmt(a.value / t * 360)}°.` }),
      q(1, 'num', `What percentage chose ${b.label}? (Round to 1 decimal place if needed.)`, { show: 'table', set: f.calc, answer: b.value / t * 100, unit: '%',
        explain: `(${b.value} ÷ ${t}) × 100 ${lv.approx(b.value / t * 100)} ${lv.fmt(b.value / t * 100)}%.` }),
      q(2, 'build', 'Construct the pie graph: set the angle of every slice.', { show: 'table', set: f.build, answer: bAngles,
        explain: f.build.items.map((i, k) => `${i.label} ${lv.fmt(bAngles[k])}°`).join(', ') + '. Total 360°.' }),
      q(2, 'graphs', 'Which pie graph correctly shows this data?', { show: 'table', set: f.build, answer: 'ok',
        options: ui.shuffle([graphOption('ok', bAngles), graphOption('swap', wrong1), graphOption('equal', wrong2)]),
        explain: `The correct graph has slices of ${bAngles.map(lv.fmt).join('°, ')}°, matching ${f.build.items.map(i => i.label).join(', ')}.` }),
      q(3, 'tap', 'Tap the slice of the most popular choice.', { show: 'none', set: f.read, answer: readHi.id,
        explain: `${readHi.label} has the largest share, ${readHi.value}%.` }),
      q(3, 'num', `What is the combined percentage of ${r1.label} and ${r2.label}?`, { show: 'pie', set: f.read, answer: r1.value + r2.value, unit: '%',
        explain: `${r1.value}% + ${r2.value}% = ${r1.value + r2.value}%.` }),
      q(4, 'num', 'How many orders were there altogether?', { show: 'table', set: f.digital, answer: lv.sum(f.digital), unit: 'orders',
        explain: `${f.digital.items.map(i => i.value).join(' + ')} = ${lv.sum(f.digital)}.` }),
      q(4, 'num', `How many more orders were there on ${dHi.label} than on ${dLo.label}?`, { show: 'bars', set: f.digital, answer: dHi.value - dLo.value, unit: 'orders',
        explain: `${dHi.value} − ${dLo.value} = ${dHi.value - dLo.value}.` }),
      q(5, 'mc', 'Which conclusion is supported by the graph?', { show: 'pie', set: f.infer, answer: 'ok',
        options: ui.shuffle([{ v: 'ok', label: `${iTop.label} is the most preferred, at ${iTop.value}%.` },
          { v: 'a', label: `${iLow.label} is the healthiest choice.` }, { v: 'b', label: `Nobody likes ${iLow.label}.` },
          { v: 'c', label: `${iTop.label} costs the most money.` }]),
        explain: `The graph shows preference only: ${iTop.label} has the largest share, ${iTop.value}%.` }),
      q(5, 'mc', `The shop can stock extra of one item. Which choice and reason are best?`, { show: 'pie', set: f.infer, answer: 'ok',
        options: ui.shuffle([{ v: 'ok', label: `${iTop.label}, because it has the largest share of the survey.` },
          { v: 'a', label: `${iLow.label}, because it has the smallest share of the survey.` }, { v: 'b', label: `${iTop.label}, because its color is brightest.` },
          { v: 'c', label: `${iLow.label}, because it is surely cheaper.` }]),
        explain: `${iTop.label} is preferred by ${iTop.value}% of those surveyed, so extra stock is supported by data.` }),
      q(6, 'num', `${N} people will order. How many are expected to choose ${s1.label}?`, { show: 'pie', set: f.solve, answer: s1.value * N / 100, unit: 'people',
        explain: `${s1.value / 100} × ${N} = ${s1.value * N / 100}.` }),
      q(6, 'num', `Out of ${N} people, how many more choose ${s1.label} than ${s2.label}?`, { show: 'pie', set: f.solve, answer: (s1.value - s2.value) * N / 100, unit: 'people',
        explain: `${s1.value * N / 100} − ${s2.value * N / 100} = ${(s1.value - s2.value) * N / 100}.` })
    ];
  }

  function isAnswered(q, ans) {
    if (ans === null || ans === undefined) return false;
    if (q.type === 'num') return !!scoring.parseNumber(ans);
    if (q.type === 'build') return Array.isArray(ans) && ans.some(x => x > 0);
    return ans !== '';
  }
  function isCorrect(q, ans) {
    if (!isAnswered(q, ans)) return false;
    if (q.type === 'num') return scoring.numberMatches(scoring.parseNumber(ans), q.answer);
    if (q.type === 'build') return q.answer.every((a, i) => Math.abs(ans[i] - a) < 0.01);
    return ans === q.answer;
  }
  function grade(questions, answers) {
    const correct = questions.map((q, i) => isCorrect(q, answers[i]));
    const byCompetency = [1, 2, 3, 4, 5, 6].map(c => correct.filter((ok, i) => ok && questions[i].c === c).length);
    return { percent: Math.round(correct.filter(Boolean).length / questions.length * 100), correct, byCompetency };
  }

  function showData(q) {
    const set = q.set, isPct = set.unit === '%';
    if (q.show === 'table') return ui.table(['Category', isPct ? 'Percentage' : 'Number of ' + set.unit],
      set.items.map(i => [i.label, i.value + (isPct ? '%' : '')]), { caption: set.title });
    if (q.show === 'pie') return lv.graph(set).node;
    if (q.show === 'bars') {
      const top = lv.max(set).value;
      return el('figure', {}, el('figcaption', { class: 'graph-title' }, set.title),
        el('div', { class: 'bars' }, set.items.map(i => el('div', { class: 'bar-col', 'aria-label': `${i.label}: ${i.value}` },
          el('span', { class: 'bar-track' }, el('span', { class: 'bar-fill', style: `height:${i.value / top * 88}%;background:${i.color}` }, el('b', {}, String(i.value)))),
          el('span', { class: 'bar-name' }, i.label)))));
    }
    return null;
  }

  function answerArea(q, value, set) {
    if (q.type === 'num') {
      const input = el('input', { type: 'text', inputmode: 'decimal', value: value || '', maxlength: 12, 'aria-label': 'Your answer', autocomplete: 'off' });
      input.addEventListener('input', () => set(input.value));
      return el('label', { class: 'num' }, el('span', {}, 'Your answer'), el('span', { class: 'num-box' }, input, el('b', {}, q.unit)));
    }
    if (q.type === 'mc' || q.type === 'graphs') {
      const box = el('div', { class: 'choices ' + (q.type === 'graphs' ? 'graphs' : 'long') });
      q.options.forEach((o, n) => box.append(el('button', { type: 'button', class: 'choice', 'data-value': o.v, 'aria-pressed': value === o.v,
        onclick: e => { set(o.v); [...box.children].forEach(c => c.setAttribute('aria-pressed', c === e.currentTarget)); } },
        q.type === 'mc' ? o.label : [el('b', {}, 'Graph ' + 'ABC'[n]), pie.render({ names: true, title: `Graph ${'ABC'[n]}`,
          slices: q.set.items.map((i, k) => ({ ...i, angle: o.angles[k], text: lv.fmt(o.angles[k]) + '°' })) })])));
      return box;
    }
    const holder = el('div', { class: 'graph-box' });
    if (q.type === 'tap') {
      let picked = value;
      const g = lv.graph(q.set);
      const paint = () => g.paint(picked ? [picked] : [], id => { picked = id; set(id); paint(); });
      paint();
      holder.append(g.node);
      return holder;
    }
    const angles = Array.isArray(value) ? [...value] : q.set.items.map(() => 0);
    function paint() {
      const used = pie.total(angles);
      const change = (k, d) => { angles[k] = Math.max(0, Math.min(360 - (used - angles[k]), angles[k] + d)); set([...angles]); paint(); };
      holder.replaceChildren(
        pie.render({ names: true, title: 'Your graph', slices: q.set.items.map((i, k) => ({ ...i, angle: angles[k], text: angles[k] + '°' })) }),
        el('p', { class: 'meter' }, `Used ${used}° of 360°`),
        el('div', { class: 'builder' }, q.set.items.map((i, k) => el('div', { class: 'build-row', 'data-cat': i.id },
          el('span', { class: 'build-name' }, el('span', { class: 'swatch', style: `background:${i.color}` }), i.label),
          ui.button('−', () => change(k, -6), 'icon', { 'aria-label': `Make ${i.label} smaller`, 'data-act': 'minus' }),
          el('output', {}, angles[k] + '°'),
          ui.button('+', () => change(k, 6), 'icon', { 'aria-label': `Make ${i.label} bigger`, 'data-act': 'plus' }),
          ui.button('+30', () => change(k, 30), 'icon', { 'aria-label': `Make ${i.label} 30 degrees bigger`, 'data-act': 'plus30' })))));
    }
    paint();
    return holder;
  }

  /* mode: 'final' | 'pre' | 'post' */
  function run(screen, mode) {
    const questions = build(mode === 'final' ? 'formA' : 'formB');
    let draft = mode === 'final' ? store.data.assessment.draft : null;
    if (!draft || draft.answers.length !== questions.length) draft = { index: 0, answers: questions.map(() => null) };
    let submitted = false;
    const title = { final: 'Final Assessment', pre: 'Pretest', post: 'Posttest' }[mode];
    const body = el('div', { class: 'panel' }), dots = el('div', { class: 'qnav', role: 'group', 'aria-label': 'Go to question' });
    const persist = () => { if (mode === 'final') { store.data.assessment.draft = draft; store.save(); } };

    function paintDots() {
      dots.replaceChildren(...questions.map((q, i) => el('button', { type: 'button', 'aria-current': i === draft.index ? 'step' : null,
        class: isAnswered(q, draft.answers[i]) ? 'answered' : '', 'aria-label': `Question ${i + 1}${isAnswered(q, draft.answers[i]) ? ', answered' : ''}`,
        onclick: () => { draft.index = i; show(); } }, String(i + 1))));
    }
    function submit() {
      if (submitted) return;
      const open = questions.filter((q, i) => !isAnswered(q, draft.answers[i])).length;
      ui.confirm('Submit answers?', (open ? `You still have ${open} unanswered question(s). ` : 'All questions are answered. ') + 'You cannot change answers after submitting.', 'Submit', () => {
        if (submitted) return;
        submitted = true;
        const result = grade(questions, draft.answers);
        if (mode === 'final') {
          const a = store.data.assessment;
          a.attempts++;
          a.best = a.best === null ? result.percent : Math.max(a.best, result.percent);
          a.last = { percent: result.percent, byCompetency: result.byCompetency, answers: draft.answers, correct: result.correct };
          a.draft = null;
          store.save();
          nav.go('results', { celebrate: true });
        } else {
          store.data.research[mode] = { percent: result.percent, byCompetency: result.byCompetency, date: new Date().toISOString().slice(0, 10) };
          store.save();
          nav.go('research');
        }
      });
    }
    function show() {
      const i = draft.index, q = questions[i];
      persist();
      paintDots();
      body.replaceChildren(
        el('p', { class: 'step-tag' }, `Question ${i + 1} of ${questions.length}`),
        ui.progressBar(Math.round((i + 1) / questions.length * 100), 'Assessment progress'),
        el('h2', {}, q.prompt),
        el('div', { class: q.show === 'none' || q.type === 'graphs' ? 'stack' : 'split inner' }, showData(q) || '',
          answerArea(q, draft.answers[i], v => { draft.answers[i] = v; persist(); paintDots(); })),
        el('div', { class: 'actions' },
          ui.imageButton('back', 'Previous', () => { draft.index--; show(); }, { disabled: i === 0 }),
          i < questions.length - 1 && ui.imageButton('next', 'Next', () => { draft.index++; show(); }),
          ui.button('Submit all :check:', submit, 'green', { class: 'submit-all' })));
    }
    draft.index = Math.min(draft.index || 0, questions.length - 1);
    screen.append(nav.topbar(title, mode === 'final' ? 'levels' : 'research'),
      el('p', { class: 'notice' }, 'Answer all questions. Move around with the numbers or arrows. Answers and explanations appear after you submit.'), dots, body);
    show();
  }

  nav.register('assessment', screen => {
    if (!rewards.allLevelsDone()) { setTimeout(() => { nav.go('levels'); ui.toast(':lock: Complete all six levels first.'); }); return; }
    run(screen, 'final');
  });

  nav.register('research', (screen, params) => {
    if (!PPQ.CONFIG.researchMode) { setTimeout(() => nav.go('menu')); return; }
    if (params.mode) return run(screen, params.mode);
    const row = (key, name) => {
      const r = store.data.research[key];
      return el('div', { class: 'card' }, el('h3', {}, name),
        r ? el('p', {}, `Recorded: ${r.percent}% on ${r.date}. By competency (out of 2): ${r.byCompetency.join(', ')}`)
          : ui.button('Start ' + name, () => nav.go('research', { mode: key }), 'blue'));
    };
    screen.append(nav.topbar('Research Tests', 'menu'), el('div', { class: 'panel narrow' },
      el('p', {}, 'For teachers and researchers. These scores are stored separately and do not affect levels, stars or badges.'),
      row('pre', 'Pretest'), row('post', 'Posttest'),
      el('p', { class: 'muted' }, 'A score difference alone does not prove that the game caused learning.')));
  });

  return { build, grade };
})();
