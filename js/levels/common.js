/* Shared helpers for level files */
window.PPQ = window.PPQ || {};
PPQ.lv = (function () {
  const { el, ui } = PPQ;
  const fmt = n => String(Math.round(n * 10) / 10);
  const approx = n => Math.abs(n * 10 - Math.round(n * 10)) > 1e-7 ? '≈' : '=';
  const sum = set => PPQ.pie.total(set.items.map(i => i.value));
  const find = (set, id) => set.items.find(i => i.id === id);
  const max = set => set.items.reduce((a, b) => (b.value > a.value ? b : a));
  const min = set => set.items.reduce((a, b) => (b.value < a.value ? b : a));
  /* Multiple choice made from numbers: correct answer + 3 different distractors */
  function numberOptions(answer, wrong, unit) {
    const seen = [fmt(answer)];
    wrong.concat([answer + 10, answer + 15, answer + 5, answer * 2]).forEach(w => {
      if (seen.length < 4 && w >= 0 && !seen.includes(fmt(w))) seen.push(fmt(w));
    });
    return seen.map(v => ({ v, label: v + unit }));
  }
  /* Titled pie graph with labels and legend. Returns { node, paint(selected, onToggle) } */
  function graph(set, { percentLabels = true, note } = {}) {
    const pct = PPQ.pie.percentages(set.items.map(i => i.value));
    const holder = el('div');
    const paint = (selected = [], onToggle = null) => holder.replaceChildren(PPQ.pie.render({
      title: set.title + ': ' + set.items.map((i, k) => `${i.label} ${pct[k]}%`).join(', '),
      slices: set.items.map((i, k) => ({ ...i, text: percentLabels ? pct[k] + '%' : '' })), selected, onSelect: onToggle }));
    paint();
    const node = el('figure', { class: 'graph-box' }, el('figcaption', { class: 'graph-title' }, set.title), holder,
      ui.legend(set.items), note && el('p', { class: 'muted' }, note));
    return { node, paint };
  }
  return { fmt, approx, sum, find, max, min, numberOptions, graph };
})();
