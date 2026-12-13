/* ===== SCORING + ANSWER CHECKING ===== */
window.PPQ = window.PPQ || {};
PPQ.scoring = (function () {
  const C = () => PPQ.CONFIG;

  /* Accepts "120", "120°", "33.3 %", "33,3", "33 1/3", "100/3". Returns null if not a number. */
  function parseNumber(raw) {
    if (typeof raw !== 'string') return null;
    let s = raw.trim().toLowerCase().replace(/(degrees?|deg|percent|°|%)/g, '').trim();
    if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
    else s = s.replace(/^(-?\d+),(\d{1,2})$/, '$1.$2');
    let m = s.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
    if (m) return +m[3] ? { value: +m[1] + m[2] / m[3], decimals: null } : null;
    m = s.match(/^(\d+)\s*\/\s*(\d+)$/);
    if (m) return +m[2] ? { value: m[1] / m[2], decimals: null } : null;
    if (!/^-?(\d+(\.\d*)?|\.\d+)$/.test(s)) return null;
    return { value: Number(s), decimals: (s.split('.')[1] || '').length };
  }

  /* Correct if equal, or if the exact answer rounds to what was typed. */
  function numberMatches(parsed, answer) {
    if (!parsed) return false;
    if (Math.abs(parsed.value - answer) < 0.005) return true;
    const isRepeating = Math.abs(answer * 100 - Math.round(answer * 100)) > 1e-7;
    if (!isRepeating || parsed.decimals === null) return false;
    const f = Math.pow(10, parsed.decimals);
    return Math.abs(Math.round(answer * f) / f - parsed.value) < 1e-9;
  }

  const itemScore = (tries, solved) => solved ? (C().attemptScores[tries - 1] ?? C().attemptScores.at(-1)) : 0;
  const percent = (scores, count) => count ? Math.round(scores.reduce((a, b) => a + b, 0) / count * 100 + 1e-9) : 0;
  const passed = pct => pct >= C().passingScore;
  function stars(pct) {
    if (!passed(pct)) return 0;
    return 1 + C().starScores.filter(s => pct >= s).length;
  }
  return { parseNumber, numberMatches, itemScore, percent, passed, stars };
})();
