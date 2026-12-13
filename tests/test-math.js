/* Run:  node tests/test-math.js   — checks the datasets, pie math, scoring and saves */
const fs = require('fs'), path = require('path'), assert = require('assert');
global.window = global;
for (const f of ['config', 'questions', 'pie-chart', 'scoring', 'storage'])
  eval(fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8'));
const { DATA, pie, scoring, store, CONFIG } = global.PPQ;
let checks = 0;
const ok = (v, msg) => { assert.ok(v, msg); checks++; };
const sum = a => Math.round(a.reduce((x, y) => x + y, 0) * 1000) / 1000;

const sets = [];
(function walk(o, name) {
  if (o && Array.isArray(o.items)) sets.push([name, o]);
  else if (o && typeof o === 'object' && !Array.isArray(o)) Object.entries(o).forEach(([k, v]) => walk(v, name ? `${name}.${k}` : k));
})(DATA, '');
for (const [name, set] of sets) {
  const values = set.items.map(i => i.value);
  ok(pie.validate(values), name);
  ok(values.every(Number.isInteger), name + ': whole numbers');
  ok(sum(pie.percentages(values)) === 100, name + ': percentages total 100');
  ok(sum(pie.angles(values)) === 360, name + ': angles total 360');
  if (set.unit === '%') ok(sum(values) === 100, name + ': percent data totals 100');
  pie.angles(values).forEach((a, i) => ok(Math.abs(a - values[i] / sum(values) * 360) <= 0.1, name + ': sector matches data'));
}
const total = DATA.builder.items.reduce((n, i) => n + i.value, 0);
ok(DATA.builder.items.every(i => (i.value * 360 / total) % 6 === 0), 'builder angles are multiples of 6');

// rounding correction
for (const v of [[1, 1, 1], [1, 1, 1, 1, 1, 1, 1], [10, 15, 5], [999, 1]]) {
  ok(sum(pie.angles(v)) === 360); ok(sum(pie.percentages(v)) === 100); ok(sum(pie.percentages(v, 0)) === 100);
}
for (const bad of [[], [0, 0], [-1, 2], [NaN], ['3']]) assert.throws(() => pie.validate(bad));

// sample calculations from the lesson plan
ok(10 / 30 * 360 === 120); ok(.35 * 200 === 70 && .15 * 200 === 30 && 70 - 30 === 40);

const match = (text, answer) => scoring.numberMatches(scoring.parseNumber(text), answer);
for (const t of ['120', '120°', ' 120 degrees ', '120.0']) ok(match(t, 120), t);
for (const t of ['33.3', '33.33%', '33', '33 1/3', '100/3', '33,3', '33.333']) ok(match(t, 100 / 3), t);
for (const t of ['34', '33.4', '33.2', '', 'abc', '1e2', '1/0']) ok(!match(t, 100 / 3), 'reject ' + t);
ok(!match('22.5', 23)); ok(!match('121', 120)); ok(match('16.7', 50 / 3));

ok(scoring.percent([1, 1, 1], 3) === 100); ok(scoring.percent([.7, .7], 2) === 70 && scoring.passed(70));
ok(!scoring.passed(69)); ok(scoring.stars(69) === 0 && scoring.stars(70) === 1 && scoring.stars(85) === 2 && scoring.stars(100) === 3);

// damaged save data never crashes
for (const raw of [null, 5, 'x', [], {}, { profile: 7, levels: 'no', resume: { levelId: 99 }, settings: { musicVol: 'loud' } }]) {
  const d = store.sanitize(raw);
  ok(d.profile.name === '' && d.resume === null && d.settings.musicVol === 35);
}
store.load();                       // no localStorage here: must fall back safely
ok(store.persistent === false && store.data.version === 1);
store.save();
ok(CONFIG.passingScore > 0 && CONFIG.passingScore <= 100);
console.log(`PASS — ${checks} checks on ${sets.length} datasets`);
