/* LEVEL 2 — PIZZA GRAPH BUILDER: calculate, color, cut, title, legend, labels */
PPQ.levels.define(2, function (state = {}) {
  const { el, ui, widgets: W, lv, DATA, pie, CONFIG } = PPQ;
  const set = DATA.builder, cats = set.items, total = lv.sum(set);
  const target = Object.fromEntries(cats.map(c => [c.id, c.value / total * 360]));
  const pct = Object.fromEntries(cats.map(c => [c.id, lv.fmt(c.value / total * 100) + '%']));
  const STEP = 6, GREYS = ['#d9c7a3', '#c4ad82', '#e8dcc0', '#b29a70'];

  state.angles = state.angles || Object.fromEntries(cats.map(c => [c.id, 0]));
  state.colors = state.colors || {};
  state.title = state.title || '';
  state.legend = state.legend || false;
  state.labels = state.labels || false;
  state.picked = state.picked || cats[0].id;

  const colorOf = (id, i) => (CONFIG.palette.find(p => p.id === state.colors[id]) || {}).hex || GREYS[i % GREYS.length];
  const used = () => cats.reduce((n, c) => n + (state.angles[c.id] || 0), 0);
  let view, building = false, onBuildChange = null;

  function setAngle(id, value) {
    const room = 360 - (used() - state.angles[id]);
    state.angles[id] = Math.max(0, Math.min(room, Math.round(value / STEP) * STEP));
    state.picked = id;
    view.update();
    if (onBuildChange) onBuildChange();
  }
  const startOf = id => { let s = 0; for (const c of cats) { if (c.id === id) return s; s += state.angles[c.id]; } return s; };

  function visual(host) {
    building = false; onBuildChange = null;
    const title = el('p', { class: 'graph-title' }), svgHost = el('div'), info = el('div');
    const handle = el('button', { type: 'button', class: 'drag-handle', hidden: true });
    const stage = el('div', { class: 'builder-stage' }, svgHost, handle);
    host.append(el('div', { class: 'graph-box' }, title, stage, info));

    handle.addEventListener('pointerdown', e => { handle.setPointerCapture(e.pointerId); e.preventDefault(); });
    handle.addEventListener('pointermove', e => {
      if (!handle.hasPointerCapture(e.pointerId)) return;
      const r = stage.getBoundingClientRect();
      const turn = (Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) * 180 / Math.PI + 360) % 360;
      const id = state.picked, room = 360 - (used() - state.angles[id]);
      let size = (turn - startOf(id) + 360) % 360;
      if (size > room) size = (size - room < 360 - size) ? room : 0;
      setAngle(id, size);
    });
    handle.addEventListener('keydown', e => {
      const d = { ArrowRight: STEP, ArrowUp: STEP, ArrowLeft: -STEP, ArrowDown: -STEP }[e.key];
      if (d) { e.preventDefault(); setAngle(state.picked, state.angles[state.picked] + d); }
    });

    function update() {
      title.textContent = state.title || 'Untitled graph';
      const slices = cats.map((c, i) => ({ id: c.id, label: c.label, color: colorOf(c.id, i), angle: state.angles[c.id],
        text: state.labels ? pct[c.id] : building ? state.angles[c.id] + '°' : '' }));
      svgHost.replaceChildren(pie.render({ slices, guides: building, names: building,
        selected: building ? [state.picked] : [], title: state.title || 'Graph being built',
        onSelect: building ? id => { state.picked = id; view.update(); if (onBuildChange) onBuildChange(); } : null }));
      handle.hidden = !building;
      if (building) {
        const id = state.picked, [x, y] = pie.point(50, 50, 45, startOf(id) + state.angles[id]);
        handle.style.left = x + '%';
        handle.style.top = y + '%';
        handle.setAttribute('aria-label', `Drag to resize ${lv.find(set, id).label}. Now ${state.angles[id]} degrees. Arrow keys also work.`);
      }
      info.replaceChildren(
        state.legend ? ui.legend(cats.map((c, i) => ({ label: c.label, color: colorOf(c.id, i) }))) : '',
        building ? el('p', { class: 'meter', role: 'status' }, `Used ${used()}° of 360° • ${360 - used()}° left`) : '');
    }
    host.append(ui.table(['Flavor', 'Votes'], cats.map(c => [c.label, String(c.value)]).concat([['Total', String(total)]]), { caption: set.title }));
    view = { update, build(on) { building = on; update(); } };
    update();
    return view;
  }

  const angleWork = cats.map(c => `${c.label}: (${c.value} ÷ ${total}) × 360° = ${lv.fmt(target[c.id])}°`).join('; ') + '. Total 360°.';

  function colorWidget() {
    const node = el('div', { class: 'color-picker' });
    function paint() {
      node.replaceChildren(...cats.map(c => el('div', { class: 'color-row', role: 'group', 'aria-label': 'Color for ' + c.label },
        el('b', {}, c.label),
        el('div', {}, CONFIG.palette.map(p => el('button', { type: 'button', class: 'swatch-btn', style: `background:${p.hex}`,
          'data-cat': c.id, 'data-color': p.id, 'aria-label': `${p.name} for ${c.label}`, 'aria-pressed': state.colors[c.id] === p.id,
          onclick: () => { state.colors[c.id] = p.id; PPQ.audio.play('click'); paint(); view.update(); } },
          state.colors[c.id] === p.id ? PPQ.icon('check') : ''))))));
    }
    paint();
    return { node,
      read() {
        const chosen = cats.map(c => state.colors[c.id]);
        if (chosen.some(x => !x)) return { invalid: 'Choose a color for every flavor.' };
        return { correct: new Set(chosen).size === cats.length, why: 'Two flavors share a color, so readers cannot tell them apart.' };
      },
      reveal() { cats.forEach((c, i) => { state.colors[c.id] = CONFIG.palette[i].id; }); paint(); view.update(); },
      lock() { W.lockAll(node); } };
  }

  function buildWidget() {
    const node = el('div', { class: 'builder' });
    let locked = false;
    function paint() {
      node.replaceChildren(...cats.map((c, i) => el('div', { class: 'build-row' + (state.picked === c.id ? ' picked' : ''), 'data-cat': c.id },
        el('button', { type: 'button', class: 'build-name', 'aria-pressed': state.picked === c.id, disabled: locked,
          onclick: () => { state.picked = c.id; view.update(); paint(); } },
          el('span', { class: 'swatch', style: `background:${colorOf(c.id, i)}` }), c.label),
        ui.button('−', () => setAngle(c.id, state.angles[c.id] - STEP), 'icon', { 'aria-label': `Make ${c.label} smaller`, disabled: locked, 'data-act': 'minus' }),
        el('output', {}, state.angles[c.id] + '°'),
        ui.button('+', () => setAngle(c.id, state.angles[c.id] + STEP), 'icon', { 'aria-label': `Make ${c.label} bigger`, disabled: locked, 'data-act': 'plus' }),
        ui.button('+30', () => setAngle(c.id, state.angles[c.id] + 30), 'icon', { 'aria-label': `Make ${c.label} 30 degrees bigger`, disabled: locked, 'data-act': 'plus30' }))));
    }
    view.build(true);
    onBuildChange = () => { paint(); PPQ.store.save(); };
    paint();
    return { node,
      read() {
        if (!used()) return { invalid: 'Your pizza has no slices yet. Tap + to cut one.' };
        const wrong = cats.filter(c => state.angles[c.id] !== target[c.id]).map(c => c.label);
        return { correct: !wrong.length && used() === 360,
          why: `You used ${used()}° of 360°. Adjust: ${wrong.join(', ')}.` };
      },
      reveal() { cats.forEach(c => { state.angles[c.id] = target[c.id]; }); view.update(); paint(); },
      lock() { locked = true; onBuildChange = null; view.build(false); paint(); } };
  }

  function titleWidget() {
    const input = el('input', { type: 'text', maxlength: 50, value: state.title, 'aria-label': 'Graph title', placeholder: 'Type your graph title' });
    input.addEventListener('input', () => { state.title = input.value.replace(/\s+/g, ' ').trimStart(); view.update(); });
    return { node: input,
      read() {
        const t = input.value.trim();
        if (!t) return { invalid: 'Type a title first.' };
        const about = /pizza|flavou?r|favou?rite|prefer|vote|survey|customer/i.test(t);
        return { correct: about && t.split(/\s+/).length >= 2,
          why: 'A good title uses at least two words and says what the data is about.' };
      },
      reveal() { input.value = state.title = set.title; view.update(); },
      lock() { input.disabled = true; } };
  }

  /* rows of drop-down matching */
  function matchWidget(rows, options, onDone) {
    const selects = rows.map(r => el('select', { 'aria-label': r.name, 'data-key': r.key },
      el('option', { value: '' }, 'Choose…'), ui.shuffle(options).map(o => el('option', { value: o.v }, o.label))));
    const node = el('div', { class: 'match' }, rows.map((r, i) => el('label', {}, el('span', {}, r.chip), selects[i])));
    return { node,
      read() {
        if (selects.some(s => !s.value)) return { invalid: 'Choose an answer in every box.' };
        let ok = true;
        selects.forEach((s, i) => { const good = s.value === rows[i].answer; s.className = good ? 'right' : 'wrong'; ok = ok && good; });
        if (ok) onDone();
        return { correct: ok, why: 'Look at the boxes marked in red with a dashed border.' };
      },
      reveal() { selects.forEach((s, i) => { s.value = rows[i].answer; s.className = 'right'; }); onDone(); },
      lock() { W.lockAll(node); } };
  }

  const items = [
    { step: 'Step 1: Calculate', prompt: 'Find the angle measure of each flavor.', hint: `Angle = (votes ÷ ${total}) × 360°. Each vote is ${lv.fmt(360 / total)}°.`,
      explain: angleWork, mount: () => W.numbers(cats.map(c => ({ label: c.label, unit: '°', answer: target[c.id] }))) },
    { step: 'Step 2: Colors', prompt: 'Choose a color for each flavor.', hint: 'Every flavor needs its own, different color.',
      explain: 'Different colors let readers tell the slices apart.', mount: colorWidget },
    { step: 'Step 3: Cut the slices', prompt: 'Build the pie graph. Make every slice the correct size.',
      hint: 'Tap a flavor, then use + and −, or drag the white dot. All slices together must fill 360°.',
      explain: angleWork, mount: buildWidget },
    { step: 'Step 4: Title', prompt: 'Give your graph a title.', hint: 'Say what the data shows, for example what customers like.',
      explain: 'A title tells readers what the graph is about.', mount: titleWidget },
    { step: 'Step 5: Legend', prompt: 'Complete the legend: which flavor does each color stand for?', hint: 'Remember the colors you chose, or compare slice sizes with the votes.',
      explain: 'The legend matches each color to its category.',
      mount: () => matchWidget(
        ui.shuffle(cats.map((c, i) => ({ key: c.id, name: `Legend color ${(CONFIG.palette.find(p => p.id === state.colors[c.id]) || {}).name || i + 1}`, answer: c.id,
          chip: el('span', {}, el('span', { class: 'swatch large', style: `background:${colorOf(c.id, i)}` }),
            (CONFIG.palette.find(p => p.id === state.colors[c.id]) || {}).name || `Color ${i + 1}`) }))),
        cats.map(c => ({ v: c.id, label: c.label })), () => { state.legend = true; view.update(); }) },
    { step: 'Step 6: Labels', prompt: 'Label each slice with its percentage.', hint: `Percentage = (votes ÷ ${total}) × 100. The labels must add to 100%.`,
      explain: cats.map(c => `${c.label}: (${c.value} ÷ ${total}) × 100 = ${pct[c.id]}`).join('; ') + '. Total 100%.',
      mount: () => matchWidget(cats.map(c => ({ key: c.id, name: 'Label for ' + c.label, answer: pct[c.id], chip: c.label })),
        [...new Set(Object.values(pct).concat(['25%', '15%']))].map(v => ({ v, label: v })), () => { state.labels = true; view.update(); }) }
  ];
  /* A skipped or missed step still leaves a correct graph for the next step */
  return {
    story: 'I need a clear graph of our customers’ favorite flavors to hang on the wall. Can you build it?',
    objective: 'construct a pie graph with correct slices, title, legend and labels.',
    items, visual
  };
});
