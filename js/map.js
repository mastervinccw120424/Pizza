/* ===== ADVENTURE MAP: the home screen of the game =====
   Tap a level to play it. New players are sent to the profile first. */
window.PPQ = window.PPQ || {};
(function () {
  const { el, ui, store, nav, rewards } = PPQ;
  // x / y are percent of the map. Edit to move a stop.
  const STOPS = [[9, 64], [22, 84], [39, 68], [31, 40], [49, 20], [66, 44]];
  const CHEST = [86, 62];

  const svgNode = (tag, attrs, ...kids) => { const n = PPQ.pie.node(tag, attrs); kids.forEach(k => n.append(k)); return n; };

  function mapArt() {
    const pts = STOPS.concat([CHEST]).map(([x, y]) => [x * 8, y * 4]);
    const d = pts.map(([x, y], i) => {
      if (!i) return `M ${x} ${y}`;
      const [px, py] = pts[i - 1], mx = (px + x) / 2;
      return `C ${mx} ${py}, ${mx} ${y}, ${x} ${y}`;
    }).join(' ');
    const palm = (x, y, s) => svgNode('g', { transform: `translate(${x} ${y}) scale(${s})` },
      svgNode('path', { d: 'M0 0 Q6 -40 -4 -80', stroke: '#8a5a34', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }),
      ...[[-50, -80], [-30, -105], [10, -100], [40, -78], [-8, -60]].map(([lx, ly]) =>
        svgNode('path', { d: `M-4 -80 Q${lx} ${ly - 20} ${lx * 1.2} ${ly + 8} Q${lx * .5} ${ly + 5} -4 -80`, fill: '#3f9e45', stroke: '#2a7a34', 'stroke-width': 2 })));
    const svg = svgNode('svg', { viewBox: '0 0 800 400', class: 'island', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' },
      svgNode('defs', {}, svgNode('linearGradient', { id: 'sea', x1: 0, y1: 0, x2: 0, y2: 1 },
        svgNode('stop', { offset: 0, 'stop-color': '#35b7e8' }), svgNode('stop', { offset: 1, 'stop-color': '#1b8fd0' }))),
      svgNode('rect', { width: 800, height: 400, fill: 'url(#sea)' }),
      ...[[60, 30], [300, 370], [620, 20], [740, 330], [150, 200]].map(([x, y]) =>
        svgNode('path', { d: `M${x} ${y} q12 -10 24 0 t24 0 t24 0`, stroke: '#bff0ff', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', opacity: .8 })),
      svgNode('path', { d: 'M-20 260 Q60 200 110 250 Q170 330 230 390 L-20 420Z', fill: '#f6d98e' }),
      svgNode('path', { d: `M-30 230 Q80 170 180 280 Q260 380 420 330 Q560 240 700 200 Q820 170 860 260 L860 440 L-30 440Z`, fill: '#f6d98e' }),
      svgNode('path', { d, stroke: '#f6d98e', 'stroke-width': 130, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
      svgNode('path', { d, stroke: '#7cc94f', 'stroke-width': 96, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
      svgNode('path', { d, stroke: '#ff9d2e', 'stroke-width': 54, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
      svgNode('path', { d, stroke: '#ffc26b', 'stroke-width': 10, fill: 'none', 'stroke-dasharray': '2 22', 'stroke-linecap': 'round' }),
      palm(690, 170, 1), palm(120, 120, .8), palm(560, 330, .7),
      svgNode('ellipse', { cx: 235, cy: 215, rx: 30, ry: 14, fill: '#e08c4d' }), svgNode('path', { d: 'M215 215 L235 175 L260 215Z', fill: '#e8a066' }));
    return svg;
  }

  nav.register('levels', screen => {
    const d = store.data, named = !!d.profile.name;
    const done = rewards.completed().length, pct = rewards.progress();
    const who = el('button', { type: 'button', class: 'player-chip', onclick: () => nav.go('profile'),
      'aria-label': named ? `Profile: ${d.profile.name}` : 'Make your profile' },
      el('span', { class: 'avatar' }, named ? PPQ.icons.avatar(d.profile.avatar) : PPQ.icon('person')),
      el('span', { class: 'who' }, el('b', {}, named ? d.profile.name : 'New player'), el('small', {}, named ? `${pct}% done` : 'Tap to make profile')));
    const hud = el('header', { class: 'map-hud' },
      ui.imageButton('home', 'Main menu', () => nav.go('menu')), who,
      el('div', { class: 'map-stats', role: 'group', 'aria-label': 'Rewards' },
        el('span', { class: 'stat-chip' }, PPQ.art.icon('coin'), el('b', {}, String(rewards.totalCoins())), el('small', {}, 'coins')),
        el('span', { class: 'stat-chip' }, PPQ.art.icon('shield'), el('b', {}, `${done}/6`), el('small', {}, 'badges')),
        el('span', { class: 'stat-chip' }, PPQ.art.icon('star'), el('b', {}, String(rewards.totalStars())))));

    const stage = el('div', { class: 'map-stage' }, mapArt());
    PPQ.CONFIG.levels.forEach((l, i) => {
      const open = rewards.isUnlocked(l.id), data = rewards.level(l.id), [x, y] = STOPS[i];
      const state = data.passed ? 'done' : open ? 'open' : 'locked';
      stage.append(el('div', { class: `node ${state}`, style: `left:${x}%;top:${y}%` },
        data.passed ? ui.stars(data.stars) : '',
        el('button', { type: 'button', 'data-level': l.id, 'aria-label': `Level ${l.id}: ${l.name}. ${data.passed ? 'Completed' : open ? 'Open' : 'Locked'}`,
          onclick: () => {
            if (!named) return nav.go('profile');
            if (!open) return ui.toast(`:lock: Pass Level ${l.id - 1} first.`);
            PPQ.audio.play('click');
            const r = store.data.resume;
            PPQ.levels.start(l.id, !!(r && r.levelId === l.id));
          } }, open ? String(l.id) : PPQ.icon('lock')),
        el('span', { class: 'node-name' }, l.name)));
    });
    const ready = rewards.allLevelsDone();
    stage.append(el('div', { class: 'node chest ' + (ready ? 'open' : 'locked'), style: `left:${CHEST[0]}%;top:${CHEST[1]}%` },
      el('button', { type: 'button', 'data-final': '1', 'aria-label': 'Final Assessment treasure' + (ready ? '' : ', locked'),
        onclick: () => { if (!named) return nav.go('profile'); if (!ready) return ui.toast(':lock: Finish all 6 levels to open the treasure!'); nav.go('assessment'); } },
        PPQ.art.icon('trophy'), ready ? '' : el('i', { class: 'lock' }, PPQ.icon('lock'))),
      el('span', { class: 'node-name' }, 'Final Test')));

    screen.append(el('h1', { class: 'sr-only' }, 'Adventure map'), hud, stage,
      el('footer', { class: 'map-foot' },
        ui.button(':chef: Meet the Chef', () => nav.go(named ? 'story' : 'profile'), 'cream'),
        ui.button(':book: Tutorial', () => nav.go(named ? 'tutorial' : 'profile'), 'cream'),
        store.data.assessment.last && ui.button(':medal: Results', () => nav.go('results'), 'yellow'),
        ui.button(':bag: Rewards', () => nav.go('rewards'), 'cream')));
  });
})();
