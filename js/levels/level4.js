/* LEVEL 4 — DIGITAL DATA DETECTIVE: tables, bar graph and a report on a tablet */
PPQ.levels.define(4, function () {
  const { el, ui, widgets: W, lv, DATA } = PPQ;
  const S = DATA.sales, O = DATA.online, br = DATA.branches;
  const V = (set, id) => lv.find(set, id).value;
  const hi = lv.max(S), lo = lv.min(S), top = lv.max(O);
  const weekTotal = lv.sum(S);
  const branch = br.columns.map((name, i) => ({ name, total: br.rows.reduce((n, r) => n + r[i + 1], 0) }));
  const win = branch[0].total >= branch[1].total ? branch[0] : branch[1], other = branch.find(b => b !== win);
  const TABS = { table: ':clipboard: Sales table', graph: ':chart: App orders', report: ':news: Branch report' };

  const tap = answer => ({ view }) => W.tap({ answer, paint: view.paint });
  const items = [
    { tab: 'table', prompt: 'Tap the day with the HIGHEST sales.', hint: 'Compare the numbers in the Pizzas Sold column.',
      explain: `${hi.label} sold ${hi.value} pizzas, the highest.`, mount: tap(hi.id) },
    { tab: 'table', prompt: 'Tap the day with the LOWEST sales.', hint: 'Look for the smallest number.',
      explain: `${lo.label} sold only ${lo.value} pizzas.`, mount: tap(lo.id) },
    { tab: 'table', prompt: 'How many pizzas were sold altogether?', hint: 'Add all four days.',
      explain: `${S.items.map(i => i.value).join(' + ')} = ${weekTotal} pizzas.`, mount: () => W.number({ answer: weekTotal, unit: 'pizzas' }) },
    { tab: 'table', prompt: 'How many more pizzas were sold on Tuesday than on Wednesday?', hint: 'Subtract Wednesday from Tuesday.',
      explain: `${V(S, 'tuesday')} − ${V(S, 'wednesday')} = ${V(S, 'tuesday') - V(S, 'wednesday')} pizzas.`,
      mount: () => W.number({ answer: V(S, 'tuesday') - V(S, 'wednesday'), unit: 'pizzas' }) },
    { tab: 'graph', prompt: 'Tap the tallest bar: which flavor was ordered the most online?', hint: 'The tallest bar has the most orders.',
      explain: `${top.label} has ${top.value} orders.`, mount: tap(top.id) },
    { tab: 'graph', prompt: 'How many online orders did Cheese and Hawaiian get together?', hint: 'Read both bar values, then add.',
      explain: `${V(O, 'cheese')} + ${V(O, 'hawaiian')} = ${V(O, 'cheese') + V(O, 'hawaiian')} orders.`,
      mount: () => W.number({ answer: V(O, 'cheese') + V(O, 'hawaiian'), unit: 'orders' }) },
    { tab: 'graph', prompt: 'A post says things about the app orders. Which statement is TRUE?', hint: 'Check each statement using the bar values.',
      explain: `Hawaiian ${V(O, 'hawaiian')} − Vegetable ${V(O, 'vegetable')} = ${V(O, 'hawaiian') - V(O, 'vegetable')} more orders. Always check online claims against the data.`,
      mount: () => W.choice({ answer: 'ok', options: [
        { v: 'ok', label: `Hawaiian had ${V(O, 'hawaiian') - V(O, 'vegetable')} more orders than Vegetable.` },
        { v: 'a', label: 'Cheese was ordered more than Pepperoni.' },
        { v: 'b', label: 'Pepperoni had twice as many orders as Cheese.' },
        { v: 'c', label: 'Vegetable had no orders.' }] }) },
    { tab: 'report', prompt: 'Which branch sold more pizzas over the whole weekend?', hint: 'Add Saturday and Sunday for each branch.',
      explain: `${branch.map((b, i) => `${b.name}: ${br.rows.map(r => r[i + 1]).join(' + ')} = ${b.total}`).join('; ')}. ${win.name} sold more.`,
      mount: () => W.choice({ answer: win.name, options: [...branch.map(b => ({ v: b.name, label: b.name })), { v: 'same', label: 'They sold the same.' }] }) },
    { tab: 'report', prompt: 'How many more pizzas did that branch sell than the other?', hint: 'Subtract the two weekend totals.',
      explain: `${win.total} − ${other.total} = ${win.total - other.total} pizzas.`, mount: () => W.number({ answer: win.total - other.total, unit: 'pizzas' }) }
  ];

  function visual(host, item) {
    const screen = el('div', { class: 'device-screen' });
    const tabs = el('div', { class: 'tabs', role: 'group', 'aria-label': 'Digital reports' });
    let tab = item.tab, selected = [], onToggle = null;
    const picker = (i, label) => onToggle && tab === item.tab
      ? el('button', { type: 'button', class: 'pick', 'data-id': i.id, 'aria-pressed': selected.includes(i.id) }, (selected.includes(i.id) ? ':check: ' : '') + label)
      : label;

    function draw() {
      tabs.replaceChildren(...Object.entries(TABS).map(([k, label]) => el('button', { type: 'button', 'data-tab': k, 'aria-pressed': k === tab,
        onclick: () => { tab = k; draw(); } }, label)));
      if (tab === 'table') {
        const t = ui.table(['Day', 'Pizzas Sold'], S.items.map(i => [picker(i, i.label), String(i.value)]), { caption: S.title });
        t.querySelectorAll('tbody tr').forEach((row, k) => {
          const id = S.items[k].id;
          row.classList.toggle('selected', selected.includes(id));
          if (onToggle && tab === item.tab) { row.classList.add('tappable'); row.addEventListener('click', () => onToggle(id)); }
        });
        screen.replaceChildren(t);
      } else if (tab === 'graph') {
        const ceil = Math.ceil(lv.max(O).value / 20) * 20;
        screen.replaceChildren(el('figure', {}, el('figcaption', { class: 'graph-title' }, O.title + ' (number of orders)'),
          el('div', { class: 'bars' }, O.items.map(i => {
            const active = onToggle && tab === item.tab;
            return el(active ? 'button' : 'div', { class: 'bar-col' + (selected.includes(i.id) ? ' selected' : ''), 'data-id': i.id,
              type: active ? 'button' : null, 'aria-label': `${i.label}: ${i.value} orders`, onclick: active ? () => onToggle(i.id) : null },
              el('span', { class: 'bar-track' }, el('span', { class: 'bar-fill', style: `height:${i.value / ceil * 100}%;background:${i.color}` }, el('b', {}, String(i.value)))),
              el('span', { class: 'bar-name' }, (selected.includes(i.id) ? ':check: ' : '') + i.label));
          }))));
      } else {
        screen.replaceChildren(ui.table(['Day', ...br.columns], br.rows.map(r => r.map(String)), { caption: br.title }),
          el('p', { class: 'muted' }, 'Source: Pizza Kingdom royal sales app'));
      }
    }
    draw();
    host.append(el('div', { class: 'device' }, tabs, screen));
    return { paint(sel, toggle) { selected = sel; onToggle = toggle; draw(); } };
  }

  return {
    story: 'My computer is full of survey results and sales reports. Can you read the digital data for me?',
    objective: 'interpret data from digital media shown in tables and graphs.',
    items, visual
  };
});
