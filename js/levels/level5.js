/* LEVEL 5 — PIZZA INVESTIGATOR: a conclusion only counts when the evidence supports it */
PPQ.levels.define(5, function () {
  const { el, ui, widgets: W, lv, DATA } = PPQ;
  const set = DATA.investigate, V = id => lv.find(set, id).value;
  const top = lv.max(set), low = lv.min(set);

  /* conclusion + evidence must BOTH be right */
  function caseFile(conclusions, evidence) {
    return () => {
      const a = W.choice({ answer: 'ok', options: conclusions, legend: 'Conclusion' });
      const b = W.choice({ answer: 'ok', options: evidence, legend: 'Evidence' });
      return {
        node: el('div', {}, el('p', { class: 'field-label' }, '1. Choose the conclusion'), a.node,
          el('p', { class: 'field-label' }, '2. Choose the evidence that supports it'), b.node),
        read() {
          if (a.value() === null || b.value() === null) return { invalid: 'Choose a conclusion AND its evidence.' };
          const x = a.read(), y = b.read();
          const why = !x.correct ? 'Your conclusion is not supported. ' + (x.why || '') : !y.correct ? 'Good conclusion, but that evidence does not prove it. ' + (y.why || '') : '';
          return { correct: x.correct && y.correct, why };
        },
        reveal() { a.reveal(); b.reveal(); },
        lock() { a.lock(); b.lock(); }
      };
    };
  }
  const o = (v, label, why) => ({ v, label, why });

  function writeUp() {
    const input = el('textarea', { rows: 3, maxlength: 200, 'aria-label': 'Your recommendation', placeholder: 'We should promote … because …' });
    return {
      node: input,
      read() {
        const text = input.value.toLowerCase().trim();
        if (text.split(/\s+/).length < 5) return { invalid: 'Write a full sentence with a reason.' };
        const name = top.label.toLowerCase();
        const at = text.indexOf(name);
        if (at < 0) return { correct: false, why: 'Name the flavor that the data supports.' };
        if (set.items.some(i => i !== top && text.includes(i.label.toLowerCase()) && text.indexOf(i.label.toLowerCase()) < at))
          return { correct: false, why: 'Start with the flavor you recommend. It should be the one with the largest share.' };
        if (/\b(least|lowest|smallest|nobody|everyone|everybody|all (of the )?customers|always|best tasting|tastiest|healthy|healthiest|cheap|cheapest|money|profit|not)\b/.test(text))
          return { correct: false, why: 'That claim is not shown by the graph. Use only what the data tells you.' };
        const numbers = (text.match(/\d+/g) || []).map(Number);
        const known = set.items.map(i => i.value).concat([100]);
        if (numbers.length && (!numbers.includes(top.value) || numbers.some(n => !known.includes(n))))
          return { correct: false, why: 'Check your numbers against the graph.' };
        const reason = numbers.includes(top.value) || /\b(most|highest|largest|biggest|greatest|popular|top)\b/.test(text);
        return { correct: reason, why: reason ? '' : 'Add your evidence: its percentage, or that it is the most preferred.' };
      },
      reveal() { input.value = `We should promote ${top.label} because it has the highest percentage, ${top.value}%.`; },
      lock() { input.disabled = true; }
    };
  }

  const items = [
    { step: 'Case 1', prompt: `Which flavor is most preferred, and why might the restaurant promote it?`, hint: 'Find the biggest share, then choose the clue with that number.',
      explain: `${top.label} has the highest percentage at ${top.value}%, so it is the most preferred flavor in this survey.`,
      mount: caseFile(
        [o('ok', `${top.label} is the most preferred flavor, so promote it.`), o('p', 'Pepperoni is the most preferred, so promote it.', 'Another slice is bigger.'),
          o('h', 'Promote Hawaiian because tropical food is popular.', 'The graph says nothing about tropical food.'), o('v', 'Promote Vegetable because it is healthy.', 'The graph shows preferences, not health.')],
        [o('ok', `It has the largest share: ${top.value}%.`), o('t', 'Everyone says it tastes the best.', 'The survey does not show what everyone says.'),
          o('s', `Pepperoni has ${V('pepperoni')}%.`, 'That number is about a different flavor.'), o('n', 'There are four flavors in the survey.')]) },
    { step: 'Case 2', prompt: 'The kitchen has limited space. Which topping should it prepare the least of?', hint: 'Which category has the smallest percentage?',
      explain: `${low.label} has the smallest share (${low.value}%), so a smaller amount is reasonable. It does not mean nobody likes it.`,
      mount: caseFile(
        [o('ok', `Prepare the least ${low.label} topping.`), o('r', `Remove ${low.label} pizza because nobody likes it.`, `${low.value}% of customers still chose it.`),
          o('h', 'Prepare the least Hawaiian topping.'), o('p', 'Prepare the least Pepperoni topping.')],
        [o('ok', `Only ${low.value}% chose ${low.label}, the smallest share.`), o('z', 'Zero customers chose it.', 'The graph does not show zero.'),
          o('g', 'Green is the last color in the legend.'), o('c', `Cheese has ${V('cheese')}%.`)]) },
    { step: 'Case 3', prompt: 'What pattern can you find about Cheese and Pepperoni?', hint: 'Add their percentages and compare with 50%.',
      explain: `${V('cheese')}% + ${V('pepperoni')}% = ${V('cheese') + V('pepperoni')}%, so most customers chose one of these two.`,
      mount: caseFile(
        [o('ok', 'Most customers chose either Cheese or Pepperoni.'), o('h', 'More than half chose Cheese alone.', `Cheese is ${V('cheese')}%, which is less than half.`),
          o('d', 'Pepperoni is twice as popular as Cheese.', 'Pepperoni is actually smaller than Cheese.'), o('n', 'Nobody likes the other two flavors.')],
        [o('ok', `${V('cheese')}% + ${V('pepperoni')}% = ${V('cheese') + V('pepperoni')}%.`), o('m', `${V('cheese')}% − ${V('pepperoni')}% = ${V('cheese') - V('pepperoni')}%.`, 'The difference does not show what they cover together.'),
          o('w', `${V('hawaiian')}% + ${V('vegetable')}% = ${V('hawaiian') + V('vegetable')}%.`), o('f', 'Cheese and Pepperoni are listed first.')]) },
    { step: 'Case 4', prompt: 'A similar group of 50 customers will visit tomorrow. What is a reasonable inference?', hint: `Find ${V('cheese')}% of 50. A survey helps us estimate, not promise.`,
      explain: `${V('cheese')}% of 50 = ${V('cheese') / 2}. We can say “about”, because people may choose differently.`,
      mount: caseFile(
        [o('ok', `About ${V('cheese') / 2} of them will likely choose Cheese.`), o('e', `Exactly ${V('cheese')} of them will choose Cheese.`, `${V('cheese')}% is not the same as ${V('cheese')} people.`),
          o('a', 'All 50 will choose Cheese.', 'Not everyone chose Cheese in the survey.'), o('v', 'Most of them will choose Vegetable.')],
        [o('ok', `${V('cheese')}% of 50 is ${V('cheese') / 2}.`), o('s', `50 − ${V('cheese')} = ${50 - V('cheese')}.`, 'Subtracting a percentage from people does not make sense.'),
          o('y', 'Cheese is yellow.'), o('l', 'The restaurant likes Cheese.')]) },
    { step: 'Case 5', prompt: 'Which statement can we NOT conclude from this graph?', hint: 'Which sentence talks about something the survey never measured?',
      explain: 'The graph shows which flavor customers prefer. It has no prices or sales money, so we cannot say which earns the most.',
      mount: caseFile(
        [o('ok', `${top.label} pizza earns the restaurant the most money.`), o('a', `${top.label} is preferred more than Hawaiian.`, 'The graph does support that one.'),
          o('b', `${low.label} is the least preferred.`, 'The graph does support that one.'), o('c', 'Pepperoni is preferred more than Vegetable.', 'The graph does support that one.')],
        [o('ok', 'The graph has no information about prices or money.'), o('d', 'The slices are too colorful.'),
          o('e', 'The percentages add up to 100%.', 'True, but it does not explain what is missing.'), o('f', 'There are only four slices.')]) },
    { step: 'Final report', prompt: 'Write your own recommendation to the Chef: which flavor should be promoted, and why?',
      hint: `Use this frame: “We should promote ____ because it has the highest percentage, ____%.”`,
      explain: `A supported report: “We should promote ${top.label} because it has the highest percentage, ${top.value}%.”`, mount: writeUp }
  ];

  return {
    story: 'We want to promote one pizza flavor. Investigate the survey, but only trust conclusions the data can prove!',
    objective: 'draw conclusions and make inferences from a pie graph.',
    items,
    visual(host) {
      host.append(el('p', { class: 'case-tag' }, ':magnifier: CASE FILE'), lv.graph(set).node,
        ui.table(['Flavor', 'Percentage'], set.items.map(i => [i.label, i.value + '%'])));
    }
  };
});
