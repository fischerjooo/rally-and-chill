'use strict';
// Use the same opt-in update path on every page. Standalone HTML builds and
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
  // This notice lives outside the canvas navigation that changes each page.
  const panel=document.getElementById?.('release');
  let dismissed,watch,failed='',quiet=0;
  const touches=new Set();
  function input(event){
    if(event.type==='pointerup'||event.type==='pointercancel')touches.delete(event.pointerId);
    if(event.composedPath().includes(panel))return;
    if(event.type==='pointerdown')touches.add(event.pointerId);

    quiet=performance.now()+550
  }
  function busy(){
    if(typeof Rally!=='undefined'&&Rally.running())return 'Finish the race to update';
    if(typeof Pit!=='undefined'&&Pit.busy())return 'Finish this gesture to update';
    if(panel&&!panel.hidden&&(touches.size||performance.now()<quiet))return 'Pause input to update';
    return ''
  }
  function refresh(){
    if(!panel)return;
    const worker=registration?.waiting;
    if(!registration?.active||!worker||worker===dismissed||worker.state!=='installed'){
      if(panel.open)panel.close();
      panel.hidden=true;
      if(watch){clearInterval(watch);watch=null}
      return
    }
    if(!watch){quiet=performance.now()+550;watch=setInterval(refresh,300)}
    if(document.readyState!=='complete'||typeof loaded!=='undefined'&&!loaded)return;
    panel.hidden=false;
    const reason=busy();
    const text=reason|| (updating?'Updating…':failed||'Save & reload now or update later in Settings');
    const status=document.getElementById('releaseStatus');
    if(panel.open&&panel.classList.contains('busy')!==!!reason)panel.close();
    panel.classList.toggle('busy',!!reason);
    if(!panel.open){
      if(reason)panel.show();
      else{panel.showModal();document.getElementById('later').focus()}
    }
    if(status.textContent!==text)status.textContent=text;
    document.getElementById('upgrade').disabled=updating
  }
  if(panel){
    for(const type of ['pointerdown','pointerup','pointercancel','keydown','keyup'])
      window.addEventListener(type,input,true);
    window.addEventListener('blur',()=>touches.clear());
    window.addEventListener('load',refresh);
    document.getElementById('later').onclick=()=>{dismissed=registration?.waiting;refresh()};
    document.getElementById('upgrade').onclick=()=>{if(registration?.waiting)apply()};
    panel.addEventListener('cancel',event=>{event.preventDefault();document.getElementById('later').click()});
    panel.addEventListener('keydown',event=>event.stopPropagation())
  }
  if (nav.serviceWorker) {
    nav.serviceWorker.register('./sw.js', {scope:'./', updateViaCache:'none'}).then(reg => {
      registration = reg;
      const observe=()=>{
        reg.installing?.addEventListener('statechange',refresh);
        refresh()
      };
      reg.addEventListener?.('updatefound',observe);
      nav.serviceWorker.addEventListener('controllerchange',refresh);
      observe();
      window.setInterval?.(()=>{
        if(!document.hidden&&!reg.waiting&&!reg.installing)reg.update().catch(()=>{})
      },300000);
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
      if(document.hidden||busy())return;
      if(!Trip.save()||!Trip.stored){
        failed='Save failed. Your game is still open.';dismissed=null;refresh();
        return
      }
      const worker = registration.waiting;
      if (!worker) return;
      updating = true;refresh();
      const sw=nav.serviceWorker;
      function finish(){
        sw.removeEventListener('controllerchange',finish);
        worker.removeEventListener?.('statechange',check);
        window.clearTimeout?.(timer);
        if(sw.controller===worker)return location.reload();
        updating=false;failed='Update interrupted. Try again.';refresh()
      }
      function check(){if(worker.state==='redundant')finish()}
      const timer=window.setTimeout?.(finish,20000);
      sw.addEventListener('controllerchange',finish);
      worker.addEventListener?.('statechange',check);
      try{worker.postMessage('activate')}catch{finish()}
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
  function pad(mask,idle){
    if(!panel||panel.hidden)return false;
    if(panel.classList.contains('busy')){
      if(!idle)quiet=performance.now()+550;
      return false
    }
    if(mask&2)document.getElementById('later').click();
    return true
  }
  return {action,apply,pad};
})();
