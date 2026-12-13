/* LEVEL 3 — SLICE DETECTIVE: investigate a pie graph (tap slices, compare, combine) */
PPQ.levels.define(3, function () {
  const { widgets: W, lv, DATA } = PPQ;
  const set = DATA.detective, total = lv.sum(set);
  const pct = i => i.value / total * 100, P = id => pct(lv.find(set, id));
  const hi = lv.max(set), lo = lv.min(set), f = lv.fmt;
  const names = set.items.map(i => ({ v: i.id, label: i.label }));
  const tap = (answer, why) => ({ view }) => W.tap({ answer, why, paint: view.paint });

  const items = [
    { step: 'Clue 1', prompt: 'Tap the slice of the flavor with the HIGHEST number of votes.', hint: 'Look for the biggest slice and the biggest percentage.',
      explain: `${hi.label} has the largest slice: ${f(pct(hi))}%, which is ${hi.value} of ${total} votes.`, mount: tap(hi.id) },
    { step: 'Clue 2', prompt: 'Which flavor has the LOWEST percentage?', hint: 'Find the smallest slice.',
      explain: `${lo.label} is only ${f(pct(lo))}%, the smallest share.`, mount: () => W.choice({ answer: lo.id, options: names }) },
    { step: 'Clue 3', prompt: 'What percentage of customers prefer Hawaiian?', hint: 'Use the legend to find the Hawaiian color, then read its label.',
      explain: `The Hawaiian slice is labeled ${f(P('hawaiian'))}%.`,
      mount: () => W.choice({ answer: f(P('hawaiian')), options: lv.numberOptions(P('hawaiian'), [P('cheese'), P('pepperoni'), P('vegetable')], '%') }) },
    { step: 'Clue 4', prompt: `There are ${total} customers. How many votes did the most popular flavor get?`, hint: `Find ${f(pct(hi))}% of ${total}.`,
      explain: `${f(pct(hi))}% of ${total} = ${f(pct(hi) / 100)} × ${total} = ${hi.value} votes for ${hi.label}.`, mount: () => W.number({ answer: hi.value, unit: 'votes' }) },
    { step: 'Compare', prompt: 'How many percentage points more is Pepperoni than Hawaiian?', hint: 'Subtract the smaller percentage from the bigger one.',
      explain: `${f(P('pepperoni'))}% − ${f(P('hawaiian'))}% = ${f(P('pepperoni') - P('hawaiian'))} percentage points.`,
      mount: () => W.number({ answer: P('pepperoni') - P('hawaiian'), unit: 'points' }) },
    { step: 'Compare', prompt: 'Which comparison is TRUE?', hint: 'Check each sentence against the labels.',
      explain: `Cheese (${f(P('cheese'))}%) is ${f(P('cheese') / P('vegetable'))} times Vegetable (${f(P('vegetable'))}%).`,
      mount: () => W.choice({ answer: 'ok', options: [
        { v: 'ok', label: `Cheese got ${f(P('cheese') / P('vegetable'))} times as many votes as Vegetable.` },
        { v: 'a', label: 'Hawaiian got more votes than Cheese.' },
        { v: 'b', label: 'Vegetable and Hawaiian have equal shares.' },
        { v: 'c', label: 'Cheese got more votes than Pepperoni.' }] }) },
    { step: 'Combine', prompt: 'What is the combined percentage of Pepperoni and Vegetable?', hint: 'Add the two percentages.',
      explain: `${f(P('pepperoni'))}% + ${f(P('vegetable'))}% = ${f(P('pepperoni') + P('vegetable'))}%.`,
      mount: () => W.number({ answer: P('pepperoni') + P('vegetable'), unit: '%' }) },
    { step: 'Combine', prompt: `Tap TWO slices that together make ${f(P('cheese') + P('hawaiian'))}%.`, hint: 'Try adding pairs of labels.',
      explain: `Cheese ${f(P('cheese'))}% + Hawaiian ${f(P('hawaiian'))}% = ${f(P('cheese') + P('hawaiian'))}%.`, mount: tap(['cheese', 'hawaiian']) },
    { step: 'Evidence', prompt: 'The Chef says: “More than half of the customers chose Cheese or Pepperoni.” Which evidence proves it?', hint: 'More than half means more than 50%.',
      explain: `${f(P('cheese'))}% + ${f(P('pepperoni'))}% = ${f(P('cheese') + P('pepperoni'))}%, which is more than 50%.`,
      mount: () => W.choice({ answer: 'ok', options: [
        { v: 'ok', label: `${f(P('cheese'))}% + ${f(P('pepperoni'))}% = ${f(P('cheese') + P('pepperoni'))}%, more than 50%.` },
        { v: 'a', label: 'Pepperoni is red and Cheese is yellow.', why: 'Colors are not evidence about amounts.' },
        { v: 'b', label: `Pepperoni alone is ${f(P('pepperoni'))}%.`, why: 'That is less than half, and it leaves out Cheese.' },
        { v: 'c', label: 'There are four flavors on the graph.' }] }) }
  ];

  return {
    story: 'The survey results are in! Study my pie graph like a detective and answer from the clues you can see.',
    objective: 'interpret data presented in a pie graph.',
    timedOption: true, items,
    visual(host) {
      const g = lv.graph(set, { note: `${total} customers surveyed. Study the title, labels and legend.` });
      host.append(g.node);
      return { paint: g.paint };
    }
  };
});
