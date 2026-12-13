/* ===== ARTWORK. Image files are in assets/images (swap a file, keep the name). ===== */
window.PPQ = window.PPQ || {};
PPQ.art = (function () {
  const IMAGES = {
    chef: 'assets/images/chef.webp', logo: 'assets/images/logo.webp', kingdom: 'assets/images/kingdom.webp',
    play: 'assets/images/btn-play.webp', guide: 'assets/images/btn-guide.webp', settings: 'assets/images/btn-settings.webp',
    rewards: 'assets/images/btn-rewards.webp', next: 'assets/images/btn-next.webp', back: 'assets/images/btn-back.webp',
    home: 'assets/images/btn-home.webp', retry: 'assets/images/btn-retry.webp', pause: 'assets/images/btn-pause.webp',
    cloud1: 'assets/images/cloud1.webp', cloud2: 'assets/images/cloud2.webp', cloud3: 'assets/images/cloud3.webp',
    cloud4: 'assets/images/cloud4.webp', cloud5: 'assets/images/cloud5.webp', cloud6: 'assets/images/cloud6.webp',
    star: 'assets/images/icon-star.webp', coin: 'assets/images/icon-coin.webp',
    continue: 'assets/images/btn-continue.webp', profile: 'assets/images/btn-profile.webp',
    hint: 'assets/images/btn-hint.webp', submit: 'assets/images/btn-submit.webp',
    shield: 'assets/images/icon-shield.webp', trophy: 'assets/images/icon-trophy.webp'
  };
  function image(name, alt, cls) {
    const img = document.createElement('img');
    img.src = IMAGES[name]; img.alt = alt || ''; img.draggable = false;
    if (cls) img.className = cls;
    return img;
  }
  const icon = name => image(name, { star: 'Stars', coin: 'Pizza coins', shield: 'Badges', trophy: 'Trophy' }[name], 'icon');

  /* The mascot. `pose` changes how he moves (wave, cheer, think, oops).
     Different pictures per pose can be set with CONFIG.chefImages. */
  function chef(pose = 'wave') {
    const wrap = document.createElement('div');
    wrap.className = 'chef pose-' + pose;
    const img = image('chef', 'Pizza Chef');
    if (PPQ.CONFIG.chefImages[pose]) img.src = PPQ.CONFIG.chefImages[pose];
    wrap.append(img);
    return wrap;
  }

  const GLYPHS = {
    calc: '<rect x="30" y="24" width="40" height="52" rx="6" fill="#fff"/><rect x="36" y="30" width="28" height="12" rx="2" fill="#54352c"/><g fill="#f05b45"><circle cx="40" cy="52" r="4"/><circle cx="50" cy="52" r="4"/><circle cx="60" cy="52" r="4"/><circle cx="40" cy="64" r="4"/><circle cx="50" cy="64" r="4"/><circle cx="60" cy="64" r="4"/></g>',
    pie: '<circle cx="50" cy="50" r="27" fill="#fff"/><path d="M50 50 V23 A27 27 0 0 1 76 58Z" fill="#f05b45"/><path d="M50 50 L76 58 A27 27 0 0 1 31 69Z" fill="#68b96b"/>',
    lens: '<circle cx="45" cy="45" r="20" fill="#bfe8ff" stroke="#fff" stroke-width="8"/><path d="M60 60 L75 75" stroke="#fff" stroke-width="11" stroke-linecap="round"/>',
    tablet: '<rect x="24" y="28" width="52" height="42" rx="6" fill="#fff"/><g fill="#2f86c1"><rect x="32" y="50" width="8" height="12"/><rect x="46" y="38" width="8" height="24"/><rect x="60" y="45" width="8" height="17"/></g>',
    bulb: '<path d="M50 22 a21 21 0 0 1 11 39 v6 H39 v-6 a21 21 0 0 1 11 -39z" fill="#fff"/><rect x="40" y="70" width="20" height="8" rx="3" fill="#54352c"/><path d="M42 46 l8 8 l8 -8" fill="none" stroke="#ff9d42" stroke-width="4"/>',
    crown: '<path d="M24 68 L20 32 L37 47 L50 24 L63 47 L80 32 L76 68Z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><rect x="26" y="70" width="48" height="8" rx="3" fill="#fff"/><circle cx="50" cy="56" r="6" fill="#f05b45"/>'
  };
  const TINT = { calc: '#f05b45', pie: '#43a047', lens: '#8e63c9', tablet: '#2f86c1', bulb: '#e8890c', crown: '#d4a017' };

  function badge(icon, earned, label) {
    const wrap = document.createElement('div');
    wrap.className = 'badge' + (earned ? '' : ' locked');
    wrap.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#ffd451" stroke="#c88a12" stroke-width="3"/>
      <circle cx="50" cy="50" r="39" fill="${TINT[icon]}" stroke="#fff3bd" stroke-width="3"/>${GLYPHS[icon]}</svg>`;
    wrap.setAttribute('role', 'img');
    wrap.setAttribute('aria-label', (label || 'Badge') + (earned ? ' (earned)' : ' (not earned yet)'));
    return wrap;
  }

  /* Pizza Kingdom background */
  function scenery() {
    const div = document.createElement('div');
    div.id = 'scenery';
    div.setAttribute('aria-hidden', 'true');
    div.append(image('kingdom'));
    // drifting clouds: [picture, top %, width %, seconds, start delay]
    [[1, 2, 24, 95, 0], [2, 9, 15, 70, -30], [3, 16, 12, 85, -55], [4, 5, 11, 120, -80], [5, 22, 10, 100, -15], [6, 12, 14, 60, -45]].forEach(([n, top, w, secs, delay]) => {
      const c = image('cloud' + n, '', 'cloud');
      c.style.cssText = `top:${top}%;width:${w}%;animation-duration:${secs}s;animation-delay:${delay}s`;
      div.append(c);
    });
    return div;
  }
  const preload = () => Object.keys(IMAGES).forEach(name => image(name));
  return { chef, badge, scenery, image, icon, preload };
})();
