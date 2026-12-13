/* LEVEL 1 — PIZZA CALCULATOR: fill the order ticket and watch the pizza get sliced */
PPQ.levels.define(1, function (state = {}) {
  const { el, ui, widgets: W, lv, DATA, pie } = PPQ;
  const A = DATA.calcA, B = DATA.calcB, tA = lv.sum(A), tB = lv.sum(B);
  const [c, p, h] = A.items, [c2, p2, h2] = B.items;
  const pc = (i, t) => i.value / t * 100, an = (i, t) => i.value / t * 360;
  const round = n => Number.isInteger(n) ? '' : ' Round to 1 decimal place.';
  const workP = (i, t) => `(${i.value} ÷ ${t}) × 100 ${lv.approx(pc(i, t))} ${lv.fmt(pc(i, t))}%.`;
  const workA = (i, t) => `(${i.value} ÷ ${t}) × 360° ${lv.approx(an(i, t))} ${lv.fmt(an(i, t))}°.`;

  function mark(id) { state.done = state.done || {}; state.done[id] = true; }
  const items = [];
  const add = (id, order, prompt, make, hint, explain) => items.push({ id, order, prompt, hint, explain,
    step: order === 'A' ? 'Order #1' : 'Order #2 — a new order!', mount: make, after: () => mark(id) });
  const num = (answer, unit) => () => W.number({ answer, unit });
  const mc = (answer, wrong, unit) => () => W.choice({ answer: lv.fmt(answer), options: lv.numberOptions(answer, wrong, unit) });

  add('total', 'A', 'What is the total number of votes?', num(tA, 'votes'),
    'Add the votes of all the flavors.', `${A.items.map(i => i.value).join(' + ')} = ${tA} votes. This total is the whole pizza.`);
  add('pc', 'A', `What percentage voted for ${c.label}?${round(pc(c, tA))}`, num(pc(c, tA), '%'),
    'Percentage = (category votes ÷ total votes) × 100', `${c.label} is ${c.value} out of ${tA}: ${workP(c, tA)}`);
  add('ac', 'A', `What is the angle measure for ${c.label}?`, num(an(c, tA), '°'),
    'Angle = (category votes ÷ total votes) × 360°', `${c.label} represents ${c.value} out of ${tA} votes, so ${workA(c, tA)}`);
  add('pp', 'A', `What percentage voted for ${p.label}?`, mc(pc(p, tA), [p.value, 45, an(p, tA)], '%'),
    `How big a part of ${tA} is ${p.value}?`, workP(p, tA));
  add('ap', 'A', `What is the angle measure for ${p.label}?`, num(an(p, tA), '°'),
    'Half of the votes means half of the circle. Check with the angle formula.', workA(p, tA));
  add('ph', 'A', `What percentage voted for ${h.label}?${round(pc(h, tA))}`, num(pc(h, tA), '%'),
    'Percentage = (category votes ÷ total votes) × 100', `${workP(h, tA)} We rounded to one decimal place.`);
  add('ah', 'A', `What is the angle measure for ${h.label}?`, mc(an(h, tA), [h.value, pc(h, tA), 90], '°'),
    'Use 360°, not 100.', workA(h, tA));
  add('sum', 'A', 'Check the whole pizza: what must all the angles add up to?', mc(360, [100, 180, 400], '°'),
    'Think of one full turn.', `${A.items.map(i => lv.fmt(an(i, tA)) + '°').join(' + ')} = 360°. A full circle is 360° (and 100%).`);
  add('bc', 'B', `${tB} lunch orders arrived! What is the angle for ${c2.label}?`, mc(an(c2, tB), [72, 90, 120], '°'),
    `Divide ${c2.value} by ${tB}, then multiply by 360°.`, workA(c2, tB));
  add('bp', 'B', `What percentage of lunch orders were ${p2.label}?`, num(pc(p2, tB), '%'),
    'Percentage = (category orders ÷ total orders) × 100', workP(p2, tB));
  add('bh', 'B', `What is the angle for ${h2.label}?`, num(an(h2, tB), '°'),
    'Angle = (category orders ÷ total orders) × 360°', workA(h2, tB));

  function visual(host, item) {
    const isA = item.order === 'A', set = isA ? A : B, total = lv.sum(set);
    const ids = isA ? [['pc', 'ac'], ['pp', 'ap'], ['ph', 'ah']] : [[null, 'bc'], ['bp', null], [null, 'bh']];
    const box = el('div', { class: 'ticket' });
    host.append(box);
    function update() {
      const done = state.done || {};
      const cell = (id, text) => id && done[id] ? el('b', { class: 'filled' }, text) : '?';
      const slices = set.items.map((i, k) => ({ ...i, angle: done[ids[k][1]] ? an(i, total) : 0, text: lv.fmt(an(i, total)) + '°' }));
      box.replaceChildren(
        ui.table(['Flavor', 'Votes', 'Percent', 'Angle'], set.items.map((i, k) => [
          el('span', {}, el('span', { class: 'swatch', style: `background:${i.color}` }), i.label), String(i.value),
          cell(ids[k][0], lv.fmt(pc(i, total)) + '%'), cell(ids[k][1], lv.fmt(an(i, total)) + '°')
        ]).concat([['Total', isA ? cell('total', String(total)) : String(total), '100%', '360°']]), { caption: set.title }),
        el('div', { class: 'graph-box' }, pie.render({ slices, names: true, title: 'Your pizza: each solved angle becomes a slice' }),
          el('p', { class: 'muted' }, 'Solve an angle to cut that slice!')));
    }
    update();
    return { update };
  }

  return {
    story: 'My customers voted for their favorite flavors. Help me divide this pizza exactly the way they voted!',
    objective: 'find angle measures and percentages for a pie graph.',
    items, visual
  };
});
