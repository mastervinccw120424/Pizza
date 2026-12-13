/* Full browser playthrough. Needs Playwright:  node tests/e2e.js [path/to/index.html]
   The answer key below was worked out by hand, separately from the game code. */
const path = require('path'), assert = require('assert');
const { chromium } = require('playwright');
const URL = 'file://' + path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));

const n = v => ({ t: 'num', v }), c = v => ({ t: 'choice', v }), tap = (...v) => ({ t: 'tap', v });
const pair = { t: 'pair' };
const KEY = {
  1: [n('30'), n('33.3'), n('120°'), c('50'), n('180'), n('16.7%'), c('60'), c('360'), c('108'), n('45'), n('90')],
  2: [{ t: 'nums', v: ['144', '108', '72', '36'] }, { t: 'colors' }, { t: 'build' }, { t: 'title' },
      { t: 'match', v: { cheese: 'cheese', pepperoni: 'pepperoni', hawaiian: 'hawaiian', vegetable: 'vegetable' } },
      { t: 'match', v: { cheese: '40%', pepperoni: '30%', hawaiian: '20%', vegetable: '10%' } }],
  3: [tap('pepperoni'), c('vegetable'), c('25'), n('21'), n('10'), c('ok'), n('45'), tap('cheese', 'hawaiian'), c('ok')],
  4: [tap('tuesday'), tap('wednesday'), n('100'), n('20'), tap('pepperoni'), n('75'), c('ok'), c('River Branch'), n('7')],
  5: [pair, pair, pair, pair, pair, { t: 'text', v: 'We should promote Cheese because it has the highest percentage, 40%.' }],
  6: [c('ok'), c('ok'), n('70'), n('30'), c('ok'), n('40'), c('ok'), n('180'), c('ok'), n('23'), c('ok'), n('390'), n('210'), n('180')]
};

async function answer(page, a) {
  const q = page.locator('.question');
  if (a.t === 'num') await q.locator('input').fill(a.v);
  if (a.t === 'choice') await q.locator(`.choice[data-value="${a.v}"]`).click();
  if (a.t === 'tap') for (const id of a.v) await page.locator(`.visual [data-id="${id}"]`).first().click();
  if (a.t === 'pair') { const g = q.locator('.choices'); for (let i = 0; i < 2; i++) await g.nth(i).locator('[data-value="ok"]').click(); }
  if (a.t === 'text') await q.locator('textarea').fill(a.v);
  if (a.t === 'nums') for (let i = 0; i < a.v.length; i++) await q.locator('input').nth(i).fill(a.v[i]);
  if (a.t === 'colors') for (const [cat, col] of [['cheese', 'yellow'], ['pepperoni', 'red'], ['hawaiian', 'blue'], ['vegetable', 'green']])
    await q.locator(`[data-cat="${cat}"][data-color="${col}"]`).click();
  if (a.t === 'build') await build(q, { cheese: 144, pepperoni: 108, hawaiian: 72, vegetable: 36 });
  if (a.t === 'title') await q.locator('input').fill('Favorite Pizza Flavors of Customers');
  if (a.t === 'match') for (const [k, v] of Object.entries(a.v)) await q.locator(`select[data-key="${k}"]`).selectOption(v);
}
async function build(scope, angles) {
  for (const [cat, angle] of Object.entries(angles)) {
    for (let i = 0; i < Math.floor(angle / 30); i++) await scope.locator(`.build-row[data-cat="${cat}"] [data-act="plus30"]`).click();
    for (let i = 0; i < (angle % 30) / 6; i++) await scope.locator(`.build-row[data-cat="${cat}"] [data-act="plus"]`).click();
  }
}
const submit = page => page.locator('.question .submit').click();
const next = page => page.locator('.question .next').click();
const btn = (page, name) => page.getByRole('button', { name }).first();
const saved = page => page.evaluate(() => JSON.parse(localStorage.getItem('pizzaPieQuest.save.v1')));
async function openLevel(page, id) {
  await page.locator(`button[data-level="${id}"]`).click();
}
async function playItems(page, id, from = 0) {
  for (let i = from; i < KEY[id].length; i++) {
    await answer(page, KEY[id][i]);
    await submit(page);
    const cls = await page.locator('.question .feedback').getAttribute('class');
    assert.ok(cls.includes('good'), `Level ${id} question ${i + 1} should be correct: ${await page.locator('.question .feedback').innerText()}`);
    await next(page);
  }
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1366, height: 800 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const step = s => console.log('✓ ' + s);

  await page.goto(URL);
  await page.waitForSelector('.screen-menu', { timeout: 8000 });
  assert.equal(await page.getByRole('button', { name: /CONTINUE/ }).count(), 0);
  step('splash → menu, no Continue on a new game');
  await btn(page, /GUIDE/).click(); await page.waitForSelector('.screen-guide'); await btn(page, 'Back').click();
  await btn(page, /SETTINGS/).click();
  await btn(page, 'Large text').click();
  await page.getByRole('switch', { name: 'Background music' }).click();
  await page.reload(); await page.waitForSelector('.screen-menu');
  assert.equal(await page.evaluate(() => document.documentElement.dataset.text), 'large');
  assert.equal((await saved(page)).settings.music, false);
  await btn(page, /SETTINGS/).click(); await btn(page, 'Normal text').click(); await btn(page, /Close/).click();
  step('guide, settings, settings persist');

  await btn(page, /REWARDS/).click(); await page.waitForSelector('.screen-rewards'); await btn(page, 'Main menu').click();
  assert.ok(await page.evaluate(() => [...document.images].every(i => i.complete && i.naturalWidth > 0)), 'all pictures load');
  await btn(page, /PLAY/).click();
  await page.waitForSelector('.map-stage');
  assert.ok(await page.locator('.node.open').count() === 1 && await page.locator('.node.locked').count() === 6);
  await page.locator('button[data-level="1"]').click();          // new player: goes to the profile first
  await page.waitForSelector('.screen-profile');
  await btn(page, /Save and play/).click();
  assert.match(await page.locator('.error').innerText(), /name/i);
  await page.fill('#player-name', 'Maya <b>');
  await btn(page, /Avatar 4/).click();
  await btn(page, /Save and play/).click();
  await page.waitForSelector('.map-stage');
  assert.match(await page.locator('.player-chip').innerText(), /Maya/);
  step('map: new player tapping level 1 goes to profile, then back to the map');
  await btn(page, /Meet the Chef/).click();
  for (let i = 0; i < 5; i++) await btn(page, /Next/).click();
  await btn(page, /Start Tutorial/).click();
  for (let i = 0; i < 6; i++) await btn(page, /Next/).click();
  assert.ok(await btn(page, /Go to Level Map/).isDisabled());
  await page.locator('.choice[data-value="25%"]').click();
  await page.locator('.choice[data-value="90°"]').click();
  await btn(page, /Go to Level Map/).click();
  step('empty name rejected, story, tutorial practice');

  await page.locator('button[data-level="3"]').click({ force: true });
  assert.equal(await page.locator('.modal').count(), 0);
  await page.evaluate(() => PPQ.levels.start(4));
  assert.equal(await page.locator('.screen-play').count(), 0);
  step('locked levels cannot be opened');

  // fail Level 1 on purpose
  await openLevel(page, 1);
  await submit(page);
  assert.match(await page.locator('.question .feedback').innerText(), /number/);
  for (let i = 0; i < KEY[1].length; i++) {
    for (let t = 0; t < 3; t++) {
      const a = KEY[1][i];
      if (a.t === 'num') await page.locator('.question input').fill('1');
      else await page.locator(`.question .choice:not([data-value="${a.v}"])`).first().click();
      await submit(page);
    }
    await next(page);
  }
  let data = await saved(page);
  assert.ok(!data.levels['1'].passed && data.levels['1'].best === 0);
  assert.equal(await page.locator('.result>.badge').count(), 0);
  step('3 wrong tries show solutions; a failed level gives no badge and no unlock');

  // retry, with a refresh in the middle and one second-try answer
  await btn(page, /Retry/).click();
  await page.locator('.question input').fill('31'); await submit(page);
  await page.reload(); await page.waitForSelector('.screen-menu');
  await btn(page, /CONTINUE/).click();
  assert.match(await page.locator('.question').innerText(), /Tries left: 2/);
  await playItems(page, 1);
  data = await saved(page);
  assert.equal(data.levels['1'].best, 97);
  assert.ok(data.levels['1'].passed && data.levels['1'].stars === 2);
  step('retry, refresh + Continue resumes, second try = partial credit (97%)');

  for (let id = 2; id <= 6; id++) {
    await page.getByRole('button', { name: 'Level map' }).click();
    await openLevel(page, id);
    if (id === 3) { await answer(page, KEY[3][0]); await submit(page); await next(page);
      await page.reload(); await page.waitForSelector('.screen-menu'); await btn(page, /CONTINUE/).click(); await playItems(page, 3, 1); }
    else await playItems(page, id);
    data = await saved(page);
    assert.equal(data.levels[id].best, 100, 'level ' + id);
    step(`level ${id} played to 100%`);
  }
  const coins = () => page.evaluate(() => PPQ.rewards.totalCoins());
  const before = await coins();
  await btn(page, /Retry/).click(); await playItems(page, 6);
  assert.equal(await coins(), before);
  step('replay does not pay rewards twice');

  await btn(page, /To Final Assessment/).click();
  const A = ['180', '33.3', 'build', 'ok', 'pepperoni', '70', '165', '17', 'ok', 'ok', '48', '6'];
  for (let i = 0; i < A.length; i++) {
    if (i === 2) await build(page.locator('.screen-assessment'), { mushroom: 180, ham: 108, pineapple: 72 });
    else if (i === 3 || i === 8 || i === 9) await page.locator(`.choice[data-value="${A[i]}"]`).click();
    else if (i === 4) await page.locator(`.screen-assessment [data-id="${A[i]}"]`).click();
    else await page.locator('.screen-assessment input').fill(A[i]);
    assert.equal(await page.locator('.choice.right, .choice.wrong, .feedback').count(), 0);
    if (i === 5) { await page.reload(); await page.waitForSelector('.screen-menu'); await btn(page, /CONTINUE/).click(); }
    if (i < A.length - 1) await btn(page, /Next/).click();
  }
  await btn(page, /Submit all/).click();
  await page.locator('.modal').getByRole('button', { name: 'Submit' }).click();
  data = await saved(page);
  assert.equal(data.assessment.last.percent, 100, JSON.stringify(data.assessment.last.correct));
  assert.match(await page.locator('.screen-results').innerText(), /GAME COMPLETED[\s\S]*Maya <b>[\s\S]*Final Score: 100%/);
  await btn(page, /Review Results/).click();
  assert.equal(await page.locator('.modal .card').count(), 12); await page.locator('.modal').getByRole('button', { name: 'Close' }).click();
  step('assessment hides answers, survives refresh, scores 100%, results + review');

  await btn(page, /Main Menu/).click();
  await btn(page, /SETTINGS/).click();
  await btn(page, /Reset game progress/).click();
  await page.locator('.modal').getByRole('button', { name: 'Cancel' }).click();
  assert.equal((await saved(page)).profile.name, 'Maya <b>');
  await btn(page, /Reset game progress/).click();
  await btn(page, /Yes, erase/).click();
  data = await saved(page);
  assert.ok(!data.profile.name && !Object.keys(data.levels).length && data.settings.music === false);
  step('reset needs confirmation, keeps settings');

  await page.evaluate(() => localStorage.setItem('pizzaPieQuest.save.v1', '{broken'));
  await page.reload(); await page.waitForSelector('.screen-menu');
  step('corrupted save loads safely');

  const blocked = await browser.newPage();
  blocked.on('pageerror', e => errors.push(e.message));
  await blocked.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }));
  await blocked.goto(URL); await blocked.waitForSelector('.screen-menu');
  assert.match(await blocked.locator('.notice').innerText(), /progress may be lost/);
  step('works with storage blocked');

  for (const name of ['menu', 'guide', 'tutorial', 'story', 'profile', 'levels']) {
    await page.evaluate(s => PPQ.nav.go(s), name);
    assert.doesNotMatch(await page.locator('#app').innerText(), /\b(false|undefined|null|NaN)\b/, name);
  }
  step('no stray "false/undefined" text');

  // Level 5 short answer must reject unsupported claims
  const verdicts = await page.evaluate(() => [
    'We should promote Vegetable because it is healthy and good.', 'Pepperoni is the most popular, more than Cheese.',
    'We should promote Cheese because everyone loves it.', 'Cheese has the least votes so promote it.',
    'Promote Cheese because it got 70% of the votes.', 'We should promote Cheese pizza next week.',
    'Promote cheese since it is the most preferred flavor.', 'Cheese is best to promote because 40% chose it.'
  ].map(text => {
    PPQ.nav.go('menu');
    const item = PPQ.test.level(5).items[5], w = item.mount({});
    w.node.value = text;
    return !!w.read().correct;
  }));
  assert.deepEqual(verdicts, [false, false, false, false, false, false, true, true]);
  step('short-answer checker rejects unsupported conclusions');

  // file previewers sandbox the page: the name screen must still work there
  const box = await browser.newPage({ reducedMotion: 'reduce' });
  const single = require('fs').readFileSync(path.join(__dirname, '..', 'pizza-pie-quest-single.html'), 'utf8');
  await box.setContent('<iframe id="f" sandbox="allow-scripts" style="width:900px;height:600px"></iframe>');
  await box.evaluate(h => { document.getElementById('f').srcdoc = h; }, single);
  const frame = box.frameLocator('#f');
  await frame.getByRole('button', { name: 'PLAY' }).click();
  await frame.locator('button[data-level="1"]').click();
  await frame.locator('#player-name').fill('Ana');
  await frame.getByRole('button', { name: /Save and play/ }).click();
  await frame.locator('.map-stage').waitFor({ timeout: 5000 });
  step('works inside a sandboxed preview (no form submission needed)');

  // phones: turn-your-phone screen upright, gone when sideways
  const phone = await browser.newContext({ viewport: { width: 390, height: 780 }, screen: { width: 390, height: 780 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const m = await phone.newPage();
  m.on('pageerror', e => errors.push(e.message));
  await m.goto(URL); await m.waitForSelector('.screen-menu');
  assert.ok(await m.locator('#rotate').isVisible());
  await m.setViewportSize({ width: 780, height: 360 });
  await m.locator('#rotate').waitFor({ state: 'hidden' });
  await m.getByRole('button', { name: 'PLAY' }).tap();
  await m.waitForSelector('.map-stage');
  await m.waitForFunction(() => !!document.fullscreenElement);   // PLAY asked for full screen
  await m.evaluate(() => document.exitFullscreen());
  await m.setViewportSize({ width: 390, height: 780 });
  await m.getByRole('button', { name: 'Play upright instead' }).tap();
  await m.locator('button[data-level="1"]').tap();
  await m.fill('#player-name', 'Ben'); await m.press('#player-name', 'Enter');
  await m.waitForSelector('.map-stage');
  step('phone: rotate screen shows upright, hides sideways, can be skipped; Enter saves name');

  assert.deepEqual(errors, []);
  step('no JavaScript errors');
  await browser.close();
})().catch(e => { console.error('FAIL:', e.message); process.exit(1); });
