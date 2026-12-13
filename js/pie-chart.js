/* ===== PIE GRAPH MATH + SVG RENDERER ===== */
window.PPQ = window.PPQ || {};
PPQ.pie = (function () {
  const NS = 'http://www.w3.org/2000/svg';
  const total = values => values.reduce((a, b) => a + b, 0);

  function validate(values) {
    if (!Array.isArray(values) || !values.length) throw new Error('No data for pie graph');
    if (values.some(v => typeof v !== 'number' || !isFinite(v) || v < 0)) throw new Error('Pie data must be numbers of 0 or more');
    if (total(values) <= 0) throw new Error('Pie data total must be greater than 0');
    return true;
  }

  /* Rounded shares that always add up to exactly `whole` (largest remainder method). */
  function shares(values, whole, decimals = 0) {
    validate(values);
    const f = Math.pow(10, decimals), t = total(values), target = Math.round(whole * f);
    const exact = values.map(v => (v * target) / t);
    const out = exact.map(Math.floor);
    let left = target - total(out);
    exact.map((x, i) => [x - out[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1])
      .forEach(([, i]) => { if (left > 0) { out[i]++; left--; } });
    return out.map(x => x / f);
  }
  const percentages = (values, d = 1) => shares(values, 100, d);
  const angles = (values, d = 1) => shares(values, 360, d);

  function point(cx, cy, r, deg) {                 // 0 degrees = 12 o'clock, clockwise
    const a = (deg - 90) * Math.PI / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  }
  function sectorPath(cx, cy, r, start, end) {
    if (end - start >= 359.999) return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`;
    const [x1, y1] = point(cx, cy, r, start), [x2, y2] = point(cx, cy, r, end);
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${end - start > 180 ? 1 : 0} 1 ${x2} ${y2} Z`;
  }
  function node(tag, attrs) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  /* options:
       slices: [{id,label,color,angle?,value?,text?}]  (use `angle` for partial/builder graphs)
       onSelect(id): makes slices tappable
       selected: [ids]    names: show category names on slices
       title: accessible description */
  function render(options) {
    const { slices, onSelect, selected = [], names = false } = options;
    let list = slices;
    if (!slices.every(s => typeof s.angle === 'number')) {
      const values = slices.map(s => s.value);
      validate(values);
      const t = total(values);
      list = slices.map(s => ({ ...s, angle: (s.value / t) * 360 }));
    }
    const svg = node('svg', { viewBox: '0 0 220 220', class: 'pie', role: onSelect ? 'group' : 'img',
      'aria-label': options.title || 'Pie graph' });
    svg.appendChild(node('circle', { cx: 110, cy: 110, r: 106, fill: '#d9933f' }));
    svg.appendChild(node('circle', { cx: 110, cy: 110, r: 100, fill: '#fff3cf' }));
    if (options.guides) {
      for (let d = 0; d < 360; d += 30) {
        const [x, y] = point(110, 110, 100, d);
        svg.appendChild(node('line', { x1: 110, y1: 110, x2: x, y2: y, class: 'pie-guide' }));
      }
    }
    let start = 0;
    const labels = [];
    list.forEach(s => {
      const end = Math.min(360, start + s.angle);
      if (end - start > 0.01) {
        const path = node('path', { d: sectorPath(110, 110, 100, start, end), fill: s.color, class: 'pie-slice', 'data-id': s.id });
        const title = node('title', {});
        title.textContent = s.label + (s.text ? ': ' + s.text : '');
        path.appendChild(title);
        if (selected.includes(s.id)) {
          const [dx, dy] = point(0, 0, 7, (start + end) / 2);
          path.setAttribute('transform', `translate(${dx} ${dy})`);
          path.classList.add('is-selected');
        }
        if (onSelect) {
          path.classList.add('is-tappable');
          path.setAttribute('tabindex', '0');
          path.setAttribute('role', 'button');
          path.setAttribute('aria-label', `${s.label} slice${s.text ? ', ' + s.text : ''}`);
          path.setAttribute('aria-pressed', selected.includes(s.id));
          path.addEventListener('click', () => onSelect(s.id));
          path.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(s.id); }
          });
        }
        svg.appendChild(path);
        const lines = [names ? s.label : null, s.text].filter(Boolean);
        if (lines.length && end - start >= 20) labels.push({ mid: (start + end) / 2, lines, span: end - start });
      }
      start = end;
    });
    labels.forEach(l => {
      const [x, y] = l.span >= 359 ? [110, 110] : point(110, 110, 62, l.mid);
      const text = node('text', { x, y: y - (l.lines.length - 1) * 7, class: 'pie-label' + (l.span < 50 ? ' small' : '') });
      l.lines.forEach((line, i) => {
        const span = node('tspan', { x, dy: i ? 14 : 4 });
        span.textContent = line;
        text.appendChild(span);
      });
      svg.appendChild(text);
    });
    return svg;
  }

  return { validate, shares, percentages, angles, sectorPath, point, node, render, total };
})();
