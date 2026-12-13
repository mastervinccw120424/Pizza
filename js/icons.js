/* ===== ONE ICON SET (no emoji anywhere) =====
   Every icon is drawn the same way: dark-brown outline, flat color, white shine.
   Use PPQ.icon('lock') for an element, or write :lock: inside any text passed to PPQ.el / ui.button. */
window.PPQ = window.PPQ || {};
PPQ.icons = (function () {
  const O = '#4a2410';                       // outline color used by every icon
  const L = (w = 4) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const shine = d => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/>`;

  const ICONS = {
    lock: `<path d="M21 29V21a11 11 0 0 1 22 0v8" fill="none" ${L(9)}/><path d="M21 29V21a11 11 0 0 1 22 0v8" fill="none" stroke="#c9cfd6" stroke-width="4" stroke-linecap="round"/>
      <rect x="12" y="28" width="40" height="29" rx="7" fill="#ffc83d" ${L()}/><circle cx="32" cy="40" r="4.5" fill="${O}"/><rect x="30" y="42" width="4" height="8" rx="2" fill="${O}"/>${shine('M17 34h6')}`,
    check: `<path d="M12 34l14 14 26-30" fill="none" ${L(15)}/><path d="M12 34l14 14 26-30" fill="none" stroke="#3fb64f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
    cross: `<path d="M15 15l34 34M49 15L15 49" fill="none" ${L(15)}/><path d="M15 15l34 34M49 15L15 49" fill="none" stroke="#e8432f" stroke-width="8" stroke-linecap="round"/>`,
    retry: `<path d="M50 30a18 18 0 1 1-6-13" fill="none" ${L(13)}/><path d="M50 30a18 18 0 1 1-6-13" fill="none" stroke="#2f86c1" stroke-width="7" stroke-linecap="round"/>
      <path d="M36 8l14 2-3 14z" fill="#2f86c1" ${L(3.5)}/>`,
    bulb: `<path d="M32 6a19 19 0 0 1 11 34v6H21v-6A19 19 0 0 1 32 6z" fill="#ffd84a" ${L()}/><rect x="22" y="46" width="20" height="10" rx="4" fill="#c9cfd6" ${L()}/>${shine('M22 20a11 11 0 0 1 6-8')}`,
    clock: `<circle cx="32" cy="33" r="24" fill="#fff" ${L()}/><path d="M32 18v15l10 6" fill="none" ${L(5)}/><rect x="25" y="4" width="14" height="6" rx="2" fill="#e8432f" ${L(3)}/>`,
    fire: `<path d="M32 4c4 10 16 16 16 31a16 16 0 0 1-32 0c0-8 5-12 8-17 1 5 4 7 6 6-2-7-1-14 2-20z" fill="#ff8a1f" ${L()}/><path d="M32 30c3 5 8 8 8 14a8 8 0 0 1-16 0c0-5 5-8 8-14z" fill="#ffd84a" ${L(3)}/>`,
    bolt: `<path d="M36 4L14 36h14l-4 24 26-34H34z" fill="#ffd84a" ${L()}/>${shine('M34 12l-10 16')}`,
    book: `<path d="M6 14c9-4 18-3 26 3 8-6 17-7 26-3v36c-9-4-18-3-26 3-8-6-17-7-26-3z" fill="#4aa3e0" ${L()}/><path d="M32 17v36" ${L(3)} fill="none"/><path d="M12 22c6-2 12-1 16 2M12 31c6-2 12-1 16 2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
    map: `<path d="M6 14l16-6 20 6 16-6v42l-16 6-20-6-16 6z" fill="#f6dfa4" ${L()}/><path d="M22 8v42M42 14v42" fill="none" ${L(3)}/><path d="M28 28l10 10M38 28L28 38" fill="none" stroke="#e8432f" stroke-width="5" stroke-linecap="round"/>`,
    gear: `<g fill="#9aa4b0" ${L(3.5)}><rect x="27" y="3" width="10" height="58" rx="3"/><rect x="27" y="3" width="10" height="58" rx="3" transform="rotate(45 32 32)"/><rect x="27" y="3" width="10" height="58" rx="3" transform="rotate(90 32 32)"/><rect x="27" y="3" width="10" height="58" rx="3" transform="rotate(135 32 32)"/></g><circle cx="32" cy="32" r="19" fill="#b7c0cb" ${L()}/><circle cx="32" cy="32" r="8" fill="#4a2410"/>`,
    home: `<path d="M6 32L32 8l26 24" fill="none" ${L(13)}/><path d="M6 32L32 8l26 24" fill="none" stroke="#e8432f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 30v26h36V30L32 14z" fill="#ffe3a3" ${L()}/><rect x="26" y="38" width="12" height="18" rx="2" fill="#a8673a" ${L(3)}/>`,
    'arrow-r': `<path d="M6 24h28V10l24 22-24 22V40H6z" fill="#3fb64f" ${L()}/>${shine('M10 28h20')}`,
    'arrow-l': `<path d="M58 24H30V10L6 32l24 22V40h28z" fill="#3fb64f" ${L()}/>${shine('M54 28H34')}`,
    play: `<path d="M16 8l40 24-40 24z" fill="#3fb64f" ${L()}/>${shine('M22 18l12 7')}`,
    flag: `<path d="M16 58V6" fill="none" ${L(6)}/><path d="M16 8h38l-8 12 8 12H16z" fill="#e8432f" ${L()}/>${shine('M22 14h20')}`,
    sound: `<path d="M8 24h12l14-12v40L20 40H8z" fill="#ffc83d" ${L()}/><path d="M42 22a14 14 0 0 1 0 20M48 14a24 24 0 0 1 0 36" fill="none" ${L(4)}/>`,
    music: `<path d="M24 46V10l30-6v36" fill="none" ${L(5)}/><ellipse cx="16" cy="48" rx="10" ry="8" fill="#8e63c9" ${L()}/><ellipse cx="46" cy="42" rx="10" ry="8" fill="#8e63c9" ${L()}/>`,
    text: `<rect x="4" y="8" width="56" height="48" rx="9" fill="#fff" ${L()}/><text x="14" y="46" font-family="Fredoka,Arial,sans-serif" font-weight="700" font-size="34" fill="${O}">A</text><text x="36" y="46" font-family="Fredoka,Arial,sans-serif" font-weight="700" font-size="22" fill="#e8432f">a</text>`,
    turtle: `<ellipse cx="30" cy="36" rx="22" ry="16" fill="#3fb64f" ${L()}/><path d="M16 36h28M30 22v28" fill="none" ${L(3)}/><circle cx="56" cy="34" r="7" fill="#9bd66b" ${L()}/><circle cx="58" cy="32" r="1.8" fill="${O}"/><rect x="14" y="48" width="9" height="9" rx="3" fill="#9bd66b" ${L(3)}/><rect x="36" y="48" width="9" height="9" rx="3" fill="#9bd66b" ${L(3)}/>`,
    cap: `<path d="M32 10L2 24l30 14 30-14z" fill="#35527a" ${L()}/><path d="M16 32v12c8 8 24 8 32 0V32L32 39z" fill="#4a6fa5" ${L()}/><path d="M58 26v18" ${L(4)} fill="none"/><circle cx="58" cy="46" r="3" fill="#ffc83d" ${L(2.5)}/>`,
    medal: `<path d="M16 4l12 22M48 4L36 26" fill="none" ${L(11)}/><path d="M16 4l12 22" stroke="#2f86c1" stroke-width="6" fill="none"/><path d="M48 4L36 26" stroke="#e8432f" stroke-width="6" fill="none"/><circle cx="32" cy="42" r="17" fill="#ffc83d" ${L()}/><path d="M32 32l3.5 7 7.5 1-5.5 5.3 1.4 7.6-6.9-3.7-6.9 3.7 1.4-7.6-5.500-5.3 7.500-1z" fill="#fff3bd" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`,
    clipboard: `<rect x="10" y="8" width="44" height="52" rx="7" fill="#f6dfa4" ${L()}/><rect x="22" y="3" width="20" height="12" rx="4" fill="#9aa4b0" ${L(3.5)}/><path d="M20 28h24M20 38h24M20 48h14" fill="none" ${L(4)}/>`,
    chart: `<rect x="6" y="6" width="52" height="52" rx="8" fill="#fff" ${L()}/><rect x="14" y="34" width="9" height="16" fill="#2f86c1" ${L(3)}/><rect x="27" y="20" width="9" height="30" fill="#e8432f" ${L(3)}/><rect x="40" y="28" width="9" height="22" fill="#3fb64f" ${L(3)}/>`,
    news: `<rect x="6" y="10" width="46" height="46" rx="6" fill="#fff" ${L()}/><path d="M52 24h8v26a6 6 0 0 1-6 6H14" fill="#f6dfa4" ${L()}/><rect x="13" y="17" width="20" height="10" fill="#e8432f"/><path d="M13 36h32M13 45h32" fill="none" ${L(3.5)}/>`,
    magnifier: `<path d="M40 40l18 18" fill="none" ${L(14)}/><path d="M40 40l18 18" fill="none" stroke="#a8673a" stroke-width="8" stroke-linecap="round"/><circle cx="26" cy="26" r="19" fill="#bfe8ff" ${L()}/>${shine('M15 22a12 12 0 0 1 8-8')}`,
    phone: `<rect x="18" y="3" width="28" height="58" rx="7" fill="#35527a" ${L()}/><rect x="22" y="11" width="20" height="38" rx="2" fill="#bfe8ff"/><circle cx="32" cy="55" r="2.5" fill="#fff"/>`,
    warning: `<path d="M32 6L60 56H4z" fill="#ffd84a" ${L()}/><path d="M32 24v16" fill="none" ${L(6)}/><circle cx="32" cy="48" r="3.5" fill="${O}"/>`,
    bag: `<path d="M18 12a14 14 0 0 1 28 0" fill="none" ${L(5)}/><rect x="10" y="14" width="44" height="46" rx="14" fill="#e8892a" ${L()}/><rect x="18" y="38" width="28" height="16" rx="6" fill="#ffc83d" ${L(3.5)}/><path d="M18 30h28" ${L(3.5)} fill="none"/>`,
    chef: `<path d="M16 38V24a10 10 0 0 1 4-19 12 12 0 0 1 24 0 10 10 0 0 1 4 19v14z" fill="#fff" ${L()}/><rect x="16" y="38" width="32" height="16" rx="4" fill="#fff" ${L()}/><path d="M26 22v10M38 22v10" fill="none" stroke="#c9cfd6" stroke-width="3" stroke-linecap="round"/>`,
    pizza: `<circle cx="32" cy="32" r="26" fill="#f6b84a" ${L()}/><circle cx="32" cy="32" r="19" fill="#f4d27a"/><g fill="#d9372a" ${L(2.5)}><circle cx="24" cy="26" r="5"/><circle cx="40" cy="28" r="5"/><circle cx="30" cy="42" r="5"/></g>`,
    tomato: `<circle cx="32" cy="36" r="22" fill="#e8432f" ${L()}/><path d="M22 16c6 2 8 5 10 8 2-3 4-6 10-8-3 6-4 8-10 9-6-1-7-3-10-9z" fill="#3fb64f" ${L(3)}/>${shine('M18 32a14 14 0 0 1 6-10')}`,
    cheese: `<path d="M4 44L26 12l34 12v26a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#ffd84a" ${L()}/><circle cx="26" cy="38" r="4.5" fill="#f2a900" ${L(2.5)}/><circle cx="44" cy="40" r="3.5" fill="#f2a900" ${L(2.5)}/><circle cx="14" cy="46" r="3" fill="#f2a900" ${L(2.500)}/>`,
    sparkle: `<path d="M32 2c3 16 8 21 28 30-20 9-25 14-28 30-3-16-8-21-28-30C24 23 29 18 32 2z" fill="#ffd84a" ${L()}/>${shine('M26 24l-4 6')}`,
    party: `<path d="M8 58L22 20l22 22z" fill="#e8432f" ${L()}/><path d="M30 8v6M52 18l-5 3M54 40l-6-2M44 6l-2 5" fill="none" ${L(4)}/><circle cx="48" cy="28" r="3" fill="#2f86c1"/><circle cx="36" cy="14" r="3" fill="#3fb64f"/>`,
    person: `<circle cx="32" cy="22" r="13" fill="#f6c9a0" ${L()}/><path d="M8 60c2-18 14-22 24-22s22 4 24 22z" fill="#4aa3e0" ${L()}/>`,
    stop: `<path d="M20 6h24l14 14v24L44 58H20L6 44V20z" fill="#e8432f" ${L()}/><path d="M32 18v16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="45" r="3.5" fill="#fff"/>`,
    boss: `<path d="M12 22L6 4l16 8M52 22l6-18-16 8" fill="#ffd84a" ${L(3.5)}/><path d="M32 8c16 0 26 10 26 26 0 14-10 24-26 24S6 48 6 34C6 18 16 8 32 8z" fill="#8e63c9" ${L()}/><path d="M16 30l12 4M48 30l-12 4" fill="none" ${L(4.5)}/><circle cx="23" cy="37" r="5" fill="#fff" ${L(3)}/><circle cx="41" cy="37" r="5" fill="#fff" ${L(3)}/><circle cx="24" cy="38" r="2.200" fill="${O}"/><circle cx="40" cy="38" r="2.2" fill="${O}"/><path d="M18 48h28v6a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4z" fill="#fff" ${L(3)}/><path d="M26 48v10M32 48v10M38 48v10" ${L(2.500)} fill="none"/>`
  };

  /* Player avatars (picked on the profile screen). Order matches CONFIG.avatars. */
  const face = (bg, inner) => `<circle cx="32" cy="32" r="30" fill="${bg}" ${L()}/>${inner}`;
  const eyes = (y = 34) => `<circle cx="24" cy="${y}" r="3.200" fill="${O}"/><circle cx="40" cy="${y}" r="3.2" fill="${O}"/><circle cx="25" cy="${y - 1}" r="1" fill="#fff"/><circle cx="41" cy="${y - 1}" r="1" fill="#fff"/>`;
  const smile = (y = 44) => `<path d="M25 ${y}q7 7 14 0" fill="none" ${L(3)}/>`;
  const hat = `<path d="M16 24V16a8 8 0 0 1 4-14 10 10 0 0 1 24 0 8 8 0 0 1 4 14v8z" fill="#fff" ${L(3.500)}/>`;
  const AVATARS = [
    face('#9fd8ff', `<circle cx="32" cy="38" r="17" fill="#f6c9a0" ${L(3.5)}/><path d="M15 34c0-9 5-12 17-12s17 3 17 12c-4-5-10-7-17-7s-13 2-17 7z" fill="#5b3a29"/>${hat}${eyes(38)}${smile(47)}`),
    face('#ffc4dd', `<circle cx="32" cy="38" r="17" fill="#f6c9a0" ${L(3.5)}/><path d="M14 34c0-9 5-12 18-12s18 3 18 12v14c-3 3-6 4-8 4V36c-6-1-12-4-14-8-2 5-6 8-14 8v16c-2 0-5-1-8-4z" fill="#e0a31a"/>${hat}${eyes(38)}${smile(47)}`),
    face('#c6f0a8', `<circle cx="32" cy="38" r="17" fill="#c98f63" ${L(3.5)}/><path d="M15 34c0-9 5-12 17-12s17 3 17 12c-4-4-10-6-17-6s-13 2-17 6z" fill="#2c1a12"/>${hat}${eyes(38)}${smile(47)}`),
    face('#ffe2b0', `<path d="M10 8l14 12-8 14zM54 8L40 20l8 14z" fill="#ef7d1f" ${L(3.5)}/><ellipse cx="32" cy="38" rx="22" ry="19" fill="#ef7d1f" ${L(3.5)}/><path d="M32 40c10 0 18 6 18 12H14c0-6 8-12 18-12z" fill="#fff"/>${eyes(34)}<ellipse cx="32" cy="42" rx="4" ry="3" fill="${O}"/>`),
    face('#d6f0ff', `<circle cx="14" cy="14" r="8" fill="#2b2b2b" ${L(3)}/><circle cx="50" cy="14" r="8" fill="#2b2b2b" ${L(3)}/><circle cx="32" cy="36" r="21" fill="#fff" ${L(3.5)}/><ellipse cx="23" cy="34" rx="6" ry="8" fill="#2b2b2b" transform="rotate(20 23 34)"/><ellipse cx="41" cy="34" rx="6" ry="8" fill="#2b2b2b" transform="rotate(-20 41 34)"/><circle cx="23" cy="34" r="2.2" fill="#fff"/><circle cx="41" cy="34" r="2.2" fill="#fff"/><ellipse cx="32" cy="44" rx="4" ry="3" fill="${O}"/>`),
    face('#ffe9a8', `<path d="M10 10l12 10-6 12zM54 10L42 20l6 12z" fill="#f4a21e" ${L(3.5)}/><ellipse cx="32" cy="38" rx="22" ry="19" fill="#f4a21e" ${L(3.5)}/><path d="M14 30l8 3M50 30l-8 3M32 20v8" fill="none" ${L(4)}/>${eyes(36)}<ellipse cx="32" cy="45" rx="4" ry="3" fill="${O}"/>`),
    face('#e6d4ff', `<path d="M32 2l5 18h-10z" fill="#ffd84a" ${L(3)}/><circle cx="32" cy="38" r="19" fill="#fff" ${L(3.5)}/><path d="M13 30c-3 8-1 16 3 22 1-8 2-14 6-18zM51 30c3 8 1 16-3 22-1-8-2-14-6-18z" fill="#ff8fc7" ${L(3)}/>${eyes(38)}${smile(47)}`),
    face('#d9e2ea', `<rect x="12" y="18" width="40" height="34" rx="9" fill="#b7c0cb" ${L(3.5)}/><path d="M32 18V8" ${L(3.5)} fill="none"/><circle cx="32" cy="7" r="4" fill="#e8432f" ${L(3)}/><circle cx="23" cy="33" r="6" fill="#fff" ${L(3)}/><circle cx="41" cy="33" r="6" fill="#fff" ${L(3)}/><circle cx="23" cy="33" r="2.500" fill="${O}"/><circle cx="41" cy="33" r="2.5" fill="${O}"/><rect x="22" y="43" width="20" height="5" rx="2.5" fill="#fff" ${L(3)}/>`)
  ];

  function svg(inner, cls) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 64 64');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    s.setAttribute('class', cls);
    s.innerHTML = inner;
    return s;
  }
  /* Small inline icon, as tall as the text next to it */
  function icon(name, cls) {
    if (!ICONS[name]) return document.createTextNode('');
    const s = svg(ICONS[name], 'ico ico-' + name + (cls ? ' ' + cls : ''));
    return s;
  }
  function avatar(index) {
    const i = Number.isInteger(index) && AVATARS[index] ? index : 0;
    return svg(AVATARS[i], 'ico avatar-art');
  }
  /* Turns ":lock: Level 2" into nodes: [lock icon, " Level 2"]. Unknown :words: stay as text. */
  const TOKEN = /:([a-z][a-z-]*):/g;
  function rich(text) {
    const parts = [];
    let last = 0, m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(text))) {
      if (!ICONS[m[1]]) continue;
      if (m.index > last) parts.push(document.createTextNode(text.slice(last, m.index)));
      parts.push(icon(m[1]));
      last = m.index + m[0].length;
    }
    if (!parts.length) return null;
    if (last < text.length) parts.push(document.createTextNode(text.slice(last)));
    return parts;
  }
  return { icon, avatar, rich, has: n => !!ICONS[n], names: () => Object.keys(ICONS), count: AVATARS.length };
})();
PPQ.icon = PPQ.icons.icon;
