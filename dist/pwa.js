'use strict';
// All PWA controls stay in Drive settings. Standalone HTML builds and
// browsers that disable workers can still play the game.
const RallyApp = (() => {
  // Serve editable files directly during development. Only a built copy
  // has a release-specific cache key and should register a worker.
  if (document.documentElement?.hasAttribute?.('data-development')) return null;
  const nav = window.navigator;
  if (!nav || !window.isSecureContext || !/^https?:$/.test(window.location?.protocol)) {
    return null;
  }
  let installed = !!nav.standalone || !!window.matchMedia?.('(display-mode: standalone)').matches;
  let installEvent, registration, updating = false;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installEvent = event;
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    installEvent = null;
  });
  if (nav.serviceWorker) {
    nav.serviceWorker.register('./sw.js', {scope:'./', updateViaCache:'none'}).then(reg => {
      registration = reg;
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) reg.update().catch(() => {});
      });
    }).catch(() => console.warn('Rally & Chill offline mode unavailable'));
  }
  function action() {
    if (registration?.waiting) return 'update';
    if (!installed) return 'install';
    return '';
  }
  function instructions() {
    const apple = /iPhone|iPad|iPod/.test(nav.userAgent) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
    const guide = apple ? 'In Safari, choose Share → Add to Home Screen.' :
      /Android/.test(nav.userAgent) ? 'In Chrome, open ⋮ → Add to Home screen → Install.' :
        'Open the browser menu and choose Install Rally & Chill if available.';
    window.alert(guide);
  }
  async function apply() {
    if (updating) return;
    if (registration?.waiting) {
      // Only restart the tab that requested the update. Never interrupt a
      // repair, change the pause setting or silently discard unsaved CR.
      Trip.save();
      if (!Trip.stored && !window.confirm('Progress could not be saved. Reload anyway?')) return;
      const worker = registration.waiting;
      if (!worker) return;
      updating = true;
      nav.serviceWorker.addEventListener('controllerchange', () => location.reload(), {once:true});
      worker.postMessage('activate');
    } else if (installEvent) {
      const offer = installEvent;
      installEvent = null;
      try {
        await offer.prompt();
        const choice = await offer.userChoice;
        if (choice?.outcome === 'accepted') installed = true;
      } catch {
        instructions();
      }
    } else if (!installed) instructions();
  }
  return {action, apply};
})();
