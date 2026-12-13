/* ===== BADGES, STARS, COINS, UNLOCKING (all calculated from saved results) ===== */
window.PPQ = window.PPQ || {};
PPQ.rewards = (function () {
  const level = id => PPQ.store.data.levels[id] || { best: 0, stars: 0, passed: false, plays: 0, speedBest: 0 };
  const isPassed = id => level(id).passed;
  const isUnlocked = id => id === 1 || isPassed(id - 1);
  const completed = () => PPQ.CONFIG.levels.filter(l => isPassed(l.id));
  const totalStars = () => PPQ.CONFIG.levels.reduce((n, l) => n + level(l.id).stars, 0);
  const coinsFor = l => (l.passed ? PPQ.CONFIG.coinsPerPass : 0) + l.stars * PPQ.CONFIG.coinsPerStar
    + l.speedBest * PPQ.CONFIG.coinsPerSpeedAnswer;
  const totalCoins = () => PPQ.CONFIG.levels.reduce((n, l) => n + coinsFor(level(l.id)), 0);
  const allLevelsDone = () => completed().length === PPQ.CONFIG.levels.length;
  /* 6 levels + final assessment = 7 steps */
  const progress = () => Math.round((completed().length + (PPQ.store.data.assessment.last ? 1 : 0))
    / (PPQ.CONFIG.levels.length + 1) * 100);
  const nextLevel = () => (PPQ.CONFIG.levels.find(l => !isPassed(l.id)) || {}).id || null;

  /* Record a finished level. Best results are kept, so replays never remove badges
     and never pay the same reward twice. */
  function record(id, pct, speed) {
    const before = { ...level(id) };
    const coinsBefore = totalCoins();
    const passedNow = PPQ.scoring.passed(pct);
    PPQ.store.data.levels[id] = {
      best: Math.max(before.best, pct),
      stars: Math.max(before.stars, PPQ.scoring.stars(pct)),
      passed: before.passed || passedNow,
      plays: before.plays + 1,
      speedBest: passedNow ? Math.max(before.speedBest, speed || 0) : before.speedBest
    };
    PPQ.store.data.resume = null;
    PPQ.store.save();
    return { passedNow, newBadge: passedNow && !before.passed, coinsEarned: totalCoins() - coinsBefore,
      stars: PPQ.scoring.stars(pct) };
  }
  return { level, isPassed, isUnlocked, completed, totalStars, totalCoins, allLevelsDone, progress, nextLevel, record };
})();
