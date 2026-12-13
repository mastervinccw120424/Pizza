/* ===== START THE GAME ===== */
(function () {
  PPQ.store.load();
  PPQ.art.preload();
  document.body.prepend(PPQ.art.scenery());
  PPQ.settings.apply();
  PPQ.nav.go('splash');
  PPQ.orientation.init();
})();
