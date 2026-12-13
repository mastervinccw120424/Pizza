/* LEVEL 6 — ULTIMATE PIZZA QUEST: multi-step festival problems (boss battle) */
PPQ.levels.define(6, function () {
  const { el, ui, widgets: W, lv, DATA, pie } = PPQ;
  const set = DATA.festival, V = id => lv.find(set, id).value;
  const N = DATA.festivalCustomers, M = DATA.festivalVisitors, S = DATA.slicesPerPizza;
  const c = V('cheese') * N / 100, v = V('vegetable') * N / 100;
  const pv = V('pepperoni') * M / 100, boxes = Math.ceil(pv / S - 1e-9);
  const g1 = V('cheese') + V('pepperoni'), g2 = V('hawaiian') + V('vegetable');
  const dec = n => String(n / 100);
  const solution1 = `Cheese: ${dec(V('cheese'))} × ${N} = ${c}. Vegetable: ${dec(V('vegetable'))} × ${N} = ${v}. Difference: ${c} − ${v} = ${c - v} customers.`;
  const solution2 = `Pepperoni visitors: ${dec(V('pepperoni'))} × ${M} = ${pv}. Pizzas: ${pv} ÷ ${S} = ${lv.fmt(pv / S)}, so bake ${boxes} pizzas.`;
  const solution3 = `Cheese or Pepperoni: ${g1}% of ${M} = ${g1 * M / 100}. Hawaiian or Vegetable: ${g2}% of ${M} = ${g2 * M / 100}. Difference: ${g1 * M / 100 - g2 * M / 100} visitors.`;

  const P1 = `Problem 1 of 3 — ${N} customers answered a survey.`;
  const P2 = `Problem 2 of 3 — ${M} visitors are coming. Each gets 1 slice; a pizza has ${S} slices.`;
  const P3 = `FINAL BOSS — ${M} visitors. Cheese/Pepperoni tent vs Hawaiian/Vegetable tent.`;
  const choose = options => () => W.choice({ answer: 'ok', options: options.map((label, i) => ({ v: i ? 'x' + i : 'ok', label })) });
  const num = (answer, unit, why) => () => W.number({ answer, unit, why });
  const q = (step, prompt, mount, hint, explain) => ({ step, prompt, mount, hint, explain });

  const items = [
    q(P1, 'Which information do you need to find how many customers prefer Cheese?', choose([
      `The total (${N}) and the Cheese percentage (${V('cheese')}%)`, `Only the Cheese percentage (${V('cheese')}%)`,
      `The total (${N}) and the Pepperoni percentage`, 'The number of flavors']),
      'A percentage is a part OF a total.', `You need the whole (${N}) and the part (${V('cheese')}%).`),
    q(P1, 'Which operation finds the number of Cheese fans?', choose([
      `${dec(V('cheese'))} × ${N}`, `${N} ÷ ${V('cheese')}`, `${N} − ${V('cheese')}`, `${N} + ${V('cheese')}`]),
      'Change the percentage to a decimal, then think “of” means multiply.', `${V('cheese')}% of ${N} means ${dec(V('cheese'))} × ${N}.`),
    q(P1, 'How many customers prefer Cheese?', num(c, 'customers'), `${dec(V('cheese'))} × ${N}`, `${dec(V('cheese'))} × ${N} = ${c}.`),
    q(P1, 'How many customers prefer Vegetable?', num(v, 'customers'), `Find ${V('vegetable')}% of ${N}.`, `${dec(V('vegetable'))} × ${N} = ${v}.`),
    q(P1, 'Which operation answers “How many MORE prefer Cheese than Vegetable?”', choose([
      `${c} − ${v}`, `${c} + ${v}`, `${c} × ${v}`, `${N} − ${c}`]), '“How many more” compares two amounts.', 'Subtract to find a difference.'),
    q(P1, 'How many more customers prefer Cheese than Vegetable?', num(c - v, 'customers'), `${c} − ${v}`, solution1),
    q(P1, 'Why does your answer make sense?', choose([
      `Cheese is ${V('cheese') - V('vegetable')} percentage points more, and ${V('cheese') - V('vegetable')}% of ${N} is ${c - v}.`,
      `Cheese is the first flavor in the legend.`, `${V('cheese')} − ${V('vegetable')} is ${V('cheese') - V('vegetable')} customers.`, `All ${N} customers chose Cheese or Vegetable.`]),
      'Check using the difference of the percentages.', solution1),
    q(P2, 'How many visitors will likely want a Pepperoni slice?', num(pv, 'visitors'), `Find ${V('pepperoni')}% of ${M}.`, `${dec(V('pepperoni'))} × ${M} = ${pv}.`),
    q(P2, 'Which operation finds the number of Pepperoni pizzas to bake?', choose([
      `${pv} ÷ ${S}`, `${pv} × ${S}`, `${pv} − ${S}`, `${M} ÷ ${S}`]), 'Split the slices into groups of one pizza.', `Each pizza serves ${S}, so divide ${pv} by ${S}.`),
    q(P2, 'How many whole Pepperoni pizzas must the Chef bake?', num(boxes, 'pizzas', x => Math.abs(x - pv / S) < 0.01 ? 'You cannot bake part of a pizza here. Think about the leftover visitors.' : ''),
      'Everyone needs a slice, so round UP to a whole pizza.', solution2),
    q(P2, 'Why do we choose that number of pizzas?', choose([
      `${boxes} pizzas give ${boxes * S} slices, enough for all ${pv} visitors.`, `We always round down to save cheese.`,
      `${boxes} is the Pepperoni percentage.`, `Each visitor needs ${S} slices.`]), `How many slices do ${boxes} pizzas make?`, solution2),
    q(P3, 'How many visitors will go to the Cheese or Pepperoni tent?', num(g1 * M / 100, 'visitors'), 'Add the two percentages first.', `${g1}% of ${M} = ${g1 * M / 100}.`),
    q(P3, 'How many visitors will go to the Hawaiian or Vegetable tent?', num(g2 * M / 100, 'visitors'), 'Add the two percentages first.', `${g2}% of ${M} = ${g2 * M / 100}.`),
    q(P3, 'FINAL ANSWER: how many more visitors go to the first tent than the second?', num((g1 - g2) * M / 100, 'visitors'), 'Subtract your two tent totals.', solution3)
  ];

  const meter = el('div', { class: 'bar boss-bar' }, el('i'));
  const label = el('b');
  const banner = el('div', { class: 'boss', role: 'status' }, el('span', { class: 'boss-face', 'aria-hidden': 'true' }, PPQ.icon('boss')),
    el('div', {}, label, meter));

  return {
    story: 'The Pizza Festival is tonight and the Hungry Dragon wants a perfect plan. Solve every step to fill its tummy!',
    objective: 'solve problems using data from a pie graph.',
    items, banner,
    onResolve(results) {
      const hunger = Math.round(100 - results.filter(r => r && r.solved).length / items.length * 100);
      label.textContent = `Festival boss: Hungry Dragon — hunger ${hunger}%`;
      meter.firstChild.style.width = hunger + '%';
    },
    visual(host) {
      const info = el('p', { class: 'readout', role: 'status' }, 'Tap a slice to inspect it.');
      const holder = el('div');
      let picked = [];
      const draw = () => holder.replaceChildren(pie.render({ title: set.title, selected: picked,
        slices: set.items.map(i => ({ ...i, text: i.value + '%' })),
        onSelect: id => { picked = [id]; const i = lv.find(set, id); info.textContent = `${i.label}: ${i.value}% of the whole = ${lv.fmt(i.value * 3.6)}° of the circle.`; draw(); } }));
      draw();
      host.append(el('figure', { class: 'graph-box' }, el('figcaption', { class: 'graph-title' }, set.title), holder, ui.legend(set.items), info));
    }
  };
});
