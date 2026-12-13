/* ===== FINAL RESULTS + GAME COMPLETION ===== */
window.PPQ = window.PPQ || {};
(function () {
  const { el, ui, store, nav, rewards, CONFIG } = PPQ;

  nav.register('results', (screen, params) => {
    const d = store.data, last = d.assessment.last;
    if (!last) { setTimeout(() => nav.go('levels')); return; }
    const passed = PPQ.scoring.passed(last.percent), done = rewards.completed().length;
    const questions = PPQ.assessment.build('formA');
    const say = passed ? `Wonderful, ${d.profile.name}! Pizza Kingdom has a true Pizza Scientist!`
      : `Well done for finishing, ${d.profile.name}! Review the explanations, replay a level, and try again.`;

    const answerText = (q, a) => {
      if (a === null || a === undefined || a === '') return 'No answer';
      if (q.type === 'num') return `${a} ${q.unit}`;
      if (q.type === 'build') return a.map((x, i) => `${q.set.items[i].label} ${x}°`).join(', ');
      if (q.type === 'tap') return (q.set.items.find(i => i.id === a) || {}).label || a;
      if (q.type === 'mc') return (q.options.find(o => o.v === a) || {}).label || a;
      return a === 'ok' ? 'The correct graph' : 'A different graph';
    };
    const review = el('div', { class: 'review-box' },
      el('h2', {}, 'Answer review'),
      questions.map((q, i) => el('div', { class: 'card ' + (last.correct[i] ? 'good' : 'try') },
        el('h3', {}, `${i + 1}. ${q.prompt}`),
        el('p', {}, el('b', {}, last.correct[i] ? ':check: Correct. ' : ':retry: Not yet. '), 'Your answer: ' + answerText(q, last.answers[i])),
        el('p', { class: 'explain' }, q.explain))));

    screen.append(
      el('div', { class: 'panel center result' },
        PPQ.art.image('trophy', '', 'hero-trophy'),
        el('h1', { class: 'ribbon' }, 'Congratulations!'),
        el('p', { class: 'completed' }, rewards.allLevelsDone() ? ':party: GAME COMPLETED :party:' : 'Results'),
        el('p', { class: 'bubble solo' }, say),
        el('p', { class: 'player with-ico' }, PPQ.icons.avatar(d.profile.avatar), d.profile.name),
        el('p', { class: 'big-score' }, `Final Score: ${last.percent}%`),
        el('p', { class: 'muted' }, `Best: ${d.assessment.best}% • Attempts: ${d.assessment.attempts}`),
        el('div', { class: 'stats' },
          el('div', {}, el('b', {}, PPQ.art.icon('star'), ` ${rewards.totalStars()}`), 'Total stars'),
          el('div', {}, el('b', {}, PPQ.art.icon('coin'), ` ${rewards.totalCoins()}`), 'Pizza coins'),
          el('div', {}, el('b', {}, `${done} / 6`), 'Levels completed'),
          el('div', {}, el('b', {}, `${rewards.progress()}%`), 'Overall completion')),
        el('div', { class: 'badge-row' }, CONFIG.levels.map(l => el('figure', {},
          PPQ.art.badge(l.icon, rewards.isPassed(l.id), l.badge), el('figcaption', {}, l.badge)))),
        el('div', { class: 'actions' },
          ui.button(':retry: Replay Game', () => nav.go('levels'), 'green'),
          ui.button(':clipboard: Review Results', () => ui.modal('Learning summary', [
            ui.table(['Learning competency', 'Level best', 'Assessment'], CONFIG.levels.map((l, i) =>
              [l.competency, rewards.level(l.id).best + '%', `${last.byCompetency[i]} / 2 ${last.byCompetency[i] === 2 ? ':check: Got it' : ':retry: Practice'}`]), { class: 'summary' }),
            ...review.children], [{ label: 'Close', variant: 'green' }]), 'yellow'),
          ui.button(':cap: Retake assessment', () => nav.go('assessment'), 'orange', { disabled: !rewards.allLevelsDone() }),
          ui.imageButton('home', 'Main Menu', () => nav.go('menu'))),
        el('p', { class: 'muted' }, 'Replaying keeps your badges and best scores.')));
    if (params.celebrate) { PPQ.audio.play('win'); ui.confetti(); }
  });
})();
