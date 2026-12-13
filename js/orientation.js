/* ===== LANDSCAPE ON PHONES =====
   Android browsers: PLAY goes full screen and locks the screen sideways.
   iPhone and previews that do not allow locking: a "turn your phone" screen,
   which closes by itself once the phone is sideways. */
window.PPQ = window.PPQ || {};
PPQ.orientation = (function () {
  const query = s => !!(window.matchMedia && window.matchMedia(s).matches);
  const isPhone = () => query('(pointer: coarse)') && Math.min(screen.width, screen.height) <= 600;
  let allowUpright = false;

  async function goLandscape() {
    if (!isPhone()) return false;
    try {
      const root = document.documentElement;
      if (!document.fullscreenElement && root.requestFullscreen) await root.requestFullscreen({ navigationUI: 'hide' });
      await screen.orientation.lock('landscape');
      return true;
    } catch (e) { return false; }          // not supported here: the overlay explains what to do
  }

  function init() {
    const { el, ui } = PPQ;
    const note = el('p', { role: 'status' });
    const overlay = el('div', { id: 'rotate', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Turn your phone sideways' },
      el('div', { class: 'rotate-phone', 'aria-hidden': 'true' }, PPQ.icon('phone')),
      el('h2', {}, 'Turn your phone sideways'),
      el('p', {}, 'Pizza Pie Quest is played in landscape.'),
      ui.button('⟳ Rotate for me', async () => {
        if (!await goLandscape()) note.textContent = 'This phone cannot rotate by itself here. Turn off the rotation lock, then tilt your phone.';
      }, 'yellow'),
      note,
      el('button', { type: 'button', class: 'text-link', onclick: () => { allowUpright = true; update(); } }, 'Play upright instead'));
    const update = () => {
      const show = !allowUpright && isPhone() && query('(orientation: portrait)');
      overlay.hidden = !show;
      document.getElementById('app').inert = show || !!document.querySelector('.overlay');
    };
    document.body.append(overlay);
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    update();
  }
  return { init, goLandscape, isPhone };
})();
