/* ===== QUESTION ENGINE: reusable answer widgets =====
   A widget is { node, read(), reveal(), lock() }.
   read() returns { invalid: 'message' }  (does not use up a try)
   or     { correct: true|false, why: 'extra explanation' } */
window.PPQ = window.PPQ || {};
PPQ.widgets = (function () {
  const { el, ui, scoring } = PPQ;
  const lockAll = node => node.querySelectorAll('button, input, select, textarea').forEach(c => { c.disabled = true; });

  function numberInput(label, unit) {
    const input = el('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': label, maxlength: 12 });
    const row = el('label', { class: 'num' }, el('span', {}, label), el('span', { class: 'num-box' }, input, unit && el('b', {}, unit)));
    return { row, input };
  }

  function number({ answer, unit = '', label = 'Your answer', why }) {
    const { row, input } = numberInput(label, unit);
    return {
      node: row,
      read() {
        const parsed = scoring.parseNumber(input.value);
        if (!parsed) return { invalid: 'Please type a number, like 25 or 12.5.' };
        return { correct: scoring.numberMatches(parsed, answer), why: why && why(parsed.value) };
      },
      reveal() { input.value = String(Math.round(answer * 100) / 100); input.classList.add('right'); },
      lock() { input.disabled = true; }
    };
  }

  /* Several number boxes answered together. fields: [{label, unit, answer}] */
  function numbers(fields) {
    const boxes = fields.map(f => ({ ...f, ...numberInput(f.label, f.unit) }));
    const node = el('div', { class: 'num-grid' }, boxes.map(b => b.row));
    return {
      node,
      read() {
        const parsed = boxes.map(b => scoring.parseNumber(b.input.value));
        if (parsed.some(p => !p)) return { invalid: 'Please fill in every box with a number.' };
        const wrong = [];
        boxes.forEach((b, i) => {
          const ok = scoring.numberMatches(parsed[i], b.answer);
          b.input.classList.toggle('right', ok);
          b.input.classList.toggle('wrong', !ok);
          if (!ok) wrong.push(b.label);
        });
        return { correct: !wrong.length, why: wrong.length ? 'Check again: ' + wrong.join(', ') + '.' : '' };
      },
      reveal() { boxes.forEach(b => { b.input.value = String(b.answer); b.input.className = 'right'; }); },
      lock() { lockAll(node); }
    };
  }

  /* options: [{ v, label, why }] — checked by value, shown in random order */
  function choice({ options, answer, legend, onChange }) {
    let picked = null;
    const node = el('div', { class: 'choices' + (options.some(o => o.label.length > 18) ? ' long' : ''), role: 'group', 'aria-label': legend || 'Choose one answer' });
    ui.shuffle(options).forEach(o => node.append(el('button', { type: 'button', class: 'choice', 'data-value': o.v, 'aria-pressed': 'false',
      onclick: e => {
        picked = o.v;
        PPQ.audio.play('click');
        [...node.children].forEach(c => { c.setAttribute('aria-pressed', c === e.currentTarget); c.classList.remove('wrong', 'right'); });
        if (onChange) onChange(o.v);
      } }, o.label)));
    const button = v => [...node.children].find(c => c.dataset.value === String(v));
    return {
      node,
      read() {
        if (picked === null) return { invalid: 'Tap one choice first.' };
        const correct = picked === answer;
        button(picked).classList.add(correct ? 'right' : 'wrong');
        return { correct, why: (options.find(o => o.v === picked) || {}).why };
      },
      reveal() { [...node.children].forEach(c => c.classList.remove('wrong')); button(answer).classList.add('right'); },
      lock() { lockAll(node); },
      value: () => picked,
      set(v) { if (button(v)) button(v).click(); }
    };
  }

  /* Tap one or more things. `paint(selectedIds, onToggle, locked)` draws the tappable view. */
  function tap({ answer, paint, why }) {
    const want = [].concat(answer);
    let selected = [], locked = false;
    const status = el('p', { class: 'tap-status', role: 'status' });
    const refresh = () => {
      paint(selected, locked ? null : toggle);
      status.textContent = selected.length ? 'Selected: ' + selected.map(s => s[0].toUpperCase() + s.slice(1)).join(' + ')
        : (want.length > 1 ? `Tap ${want.length} items.` : 'Tap your answer.');
    };
    function toggle(id) {
      if (locked) return;
      PPQ.audio.play('click');
      if (want.length === 1) selected = [id];
      else selected = selected.includes(id) ? selected.filter(s => s !== id) : [...selected, id];
      refresh();
    }
    refresh();
    return {
      node: status,
      read() {
        if (selected.length < want.length) return { invalid: want.length > 1 ? `Select ${want.length} items first.` : 'Tap your answer first.' };
        const correct = selected.length === want.length && want.every(w => selected.includes(w));
        return { correct, why: why && why(selected) };
      },
      reveal() { selected = [...want]; refresh(); },
      lock() { locked = true; refresh(); }
    };
  }
  return { number, numbers, choice, tap, lockAll };
})();
