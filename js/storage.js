/* ===== SAVE / LOAD (localStorage with in-memory fallback) ===== */
window.PPQ = window.PPQ || {};
PPQ.store = (function () {
  let persistent = true, data = null;

  const defaults = () => ({
    version: 1,
    profile: { name: '', avatar: 0 },
    storySeen: false,
    tutorialDone: false,
    levels: {},                    // { "1": {best, stars, passed, plays, speedBest} }
    resume: null,                  // unfinished level
    assessment: { best: null, attempts: 0, last: null, draft: null },
    research: { pre: null, post: null },
    settings: { sfx: true, music: true, musicVol: 35, sfxVol: 70, textSize: 'normal',
      reduced: !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) }
  });

  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const num = (v, min, max, d) => typeof v === 'number' && isFinite(v) ? Math.min(max, Math.max(min, v)) : d;

  /* Rebuild a safe save object from anything (missing, old or damaged data). */
  function sanitize(raw) {
    const d = defaults();
    if (!isObj(raw)) return d;
    if (isObj(raw.profile)) {
      if (typeof raw.profile.name === 'string') d.profile.name = raw.profile.name.slice(0, 20);
      d.profile.avatar = Math.floor(num(raw.profile.avatar, 0, PPQ.CONFIG.avatars.length - 1, 0));
    }
    d.storySeen = raw.storySeen === true;
    d.tutorialDone = raw.tutorialDone === true;
    if (isObj(raw.levels)) {
      PPQ.CONFIG.levels.forEach(({ id }) => {
        const l = raw.levels[id];
        if (isObj(l)) d.levels[id] = {
          best: num(l.best, 0, 100, 0), stars: Math.floor(num(l.stars, 0, 3, 0)), passed: l.passed === true,
          plays: Math.floor(num(l.plays, 0, 1e6, 0)), speedBest: Math.floor(num(l.speedBest, 0, 50, 0))
        };
      });
    }
    const r = raw.resume;
    if (isObj(r) && PPQ.CONFIG.levels.some(l => l.id === r.levelId) && Array.isArray(r.results)
        && r.results.every(x => isObj(x) && typeof x.score === 'number') && r.index === Math.floor(r.index) && r.index >= 0) {
      d.resume = { levelId: r.levelId, index: r.index, results: r.results, tries: Math.floor(num(r.tries, 0, 10, 0)),
        timed: r.timed === true, speed: Math.floor(num(r.speed, 0, 50, 0)), state: isObj(r.state) ? r.state : {} };
    }
    const a = raw.assessment;
    if (isObj(a)) {
      d.assessment.best = a.best === null ? null : num(a.best, 0, 100, null);
      d.assessment.attempts = Math.floor(num(a.attempts, 0, 1e6, 0));
      if (isObj(a.last) && typeof a.last.percent === 'number' && Array.isArray(a.last.answers)) d.assessment.last = a.last;
      if (isObj(a.draft) && Array.isArray(a.draft.answers)) d.assessment.draft = a.draft;
    }
    if (isObj(raw.research)) ['pre', 'post'].forEach(k => {
      const x = raw.research[k];
      if (isObj(x) && typeof x.percent === 'number') d.research[k] = x;
    });
    const s = raw.settings;
    if (isObj(s)) {
      ['sfx', 'music', 'reduced'].forEach(k => { if (typeof s[k] === 'boolean') d.settings[k] = s[k]; });
      d.settings.musicVol = num(s.musicVol, 0, 100, 35);
      d.settings.sfxVol = num(s.sfxVol, 0, 100, 70);
      if (['normal', 'large', 'xlarge'].includes(s.textSize)) d.settings.textSize = s.textSize;
    }
    return d;
  }

  function load() {
    let raw = null;
    try {
      const probe = PPQ.CONFIG.saveKey + '.probe';
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
    } catch (e) { persistent = false; }
    try { raw = JSON.parse(localStorage.getItem(PPQ.CONFIG.saveKey)); } catch (e) { raw = null; }
    data = sanitize(raw);
    return data;
  }
  function save() {
    try { localStorage.setItem(PPQ.CONFIG.saveKey, JSON.stringify(data)); persistent = true; }
    catch (e) { persistent = false; }
  }
  function resetProgress() {
    const settings = data.settings;
    data = defaults();
    data.settings = settings;
    save();
  }
  return { load, save, resetProgress, sanitize, get data() { return data; }, get persistent() { return persistent; } };
})();
