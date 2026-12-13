/* Opens every screen at the target sizes and reports sideways scrolling or small tap targets.
   node tests/responsive.js [screenshotFolder] */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const URL = 'file://' + path.join(__dirname, '..', 'index.html');
const shots = process.argv[2];
const SIZES = [[320, 640], [375, 667], [430, 932], [667, 375], [768, 1024], [1024, 768], [1366, 768], [1920, 1080]];
const full = { best: 100, stars: 3, passed: true, plays: 1, speedBest: 0 };
const save = extra => ({ profile: { name: 'Maria Clara Santos', avatar: 1 }, storySeen: true, tutorialDone: true,
  levels: { 1: full, 2: full, 3: full, 4: full, 5: full, 6: full },
  assessment: { best: 92, attempts: 1, last: { percent: 92, byCompetency: [2, 2, 2, 2, 2, 1], answers: Array(12).fill(null), correct: Array(12).fill(true) }, draft: null },
  settings: { sfx: false, music: false, reduced: true, textSize: 'normal' }, ...extra });
const play = (level, index) => ({ resume: { levelId: level, index, results: Array(index).fill({ score: 1, solved: true }), tries: 0,
  state: level === 2 && index > 1 ? { colors: { cheese: 'yellow', pepperoni: 'red', hawaiian: 'blue', vegetable: 'green' },
    angles: { cheese: 144, pepperoni: 108, hawaiian: 42, vegetable: 0 } } : {} } });
const go = (name, p) => ({ name, go: [name, p] });
const SCREENS = [
  go('splash'), go('menu'), go('profile'), go('story'), go('tutorial'), go('levels'), go('guide'), go('settings'), go('results'), go('assessment'), go('rewards'),
  ...[[1, 8], [2, 0], [2, 1], [2, 2], [2, 4], [3, 0], [4, 0], [4, 4], [5, 0], [6, 0]].map(([l, i]) => ({ name: `L${l}q${i + 1}`, play: [l, i] })),
  { name: 'levelResult', go: ['levelResult', { id: 1, pct: 100, missed: [], passedNow: true, newBadge: true, coinsEarned: 50, stars: 3 }] }
];

(async () => {
  const browser = await chromium.launch();
  const problems = [], errors = [];
  for (const text of ['normal', 'xlarge']) {
    for (const [w, h] of SIZES) {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(URL);
      await page.waitForSelector('.screen-menu');
      for (const s of SCREENS) {
        const data = save(s.play ? play(...s.play) : {});
        data.settings.textSize = text;
        await page.evaluate(([d, s]) => {
          localStorage.setItem('pizzaPieQuest.save.v1', JSON.stringify(d));
          PPQ.store.load(); PPQ.settings.apply();
          if (s.play) PPQ.levels.start(s.play[0], true); else PPQ.nav.go(...s.go);
        }, [data, s]);
        await page.waitForTimeout(60);
        const r = await page.evaluate(() => ({
          over: document.documentElement.scrollWidth - innerWidth,
          wide: [...document.querySelectorAll('#app *')].filter(e => !e.closest('svg,.sr-only') && e.getBoundingClientRect().right > innerWidth + 1)
            .slice(0, 3).map(e => e.tagName + '.' + e.className),
          small: [...document.querySelectorAll('#app button')].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.height < 36 || r.width < 36); })
            .slice(0, 3).map(b => b.className + ':' + b.textContent.slice(0, 10))
        }));
        if (r.over > 0 || r.wide.length || r.small.length) problems.push(`${w}x${h} ${text} ${s.name} ${JSON.stringify(r)}`);
        if (shots && text === 'normal' && [375, 667, 768, 1366].includes(w)) {
          fs.mkdirSync(shots, { recursive: true });
          await page.screenshot({ path: `${shots}/${w}-${s.name}.png`, fullPage: true });
        }
      }
      await page.close();
    }
  }
  console.log(problems.join('\n') || 'No overflow or tiny buttons.');
  console.log('Errors:', errors.length ? errors : 'none', `(${SCREENS.length} screens × ${SIZES.length} sizes × 2 text sizes)`);
  await browser.close();
})();
