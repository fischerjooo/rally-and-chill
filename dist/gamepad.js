'use strict';
// Standard Gamepad layout. Poll in the render loop, even when the car has
// stopped. Browser Gamepad and GamepadButton objects can mutate in place.
const GamepadInput=(()=>{
  let owner=null,active=false,blocked=false,blurred=false,unavailable=false;
  let lastFrame=0,navClock=0;
  let previous=0,repeat='',next=0,focus=null,screen='',grab=null;
  let announced=false,waitForCenter=false;
  const seen=new Set();
  const gaze={x:0,y:0};
  const down=(mask,i)=>!!(mask&(1<<i));
  const axis=n=>Number.isFinite(n)?Math.sign(n)*clamp((Math.abs(n)-.16)/.84):0;
  function read(p){
    let mask=0;
    for(let i=0;i<16;i++){
      const b=p.buttons[i];
      // Analog triggers can report pressed on the first noisy sample.
      if(b?.value>.5||b?.pressed&&i!==6&&i!==7)mask|=1<<i
    }
    const trigger=i=>clamp(((p.buttons[i]?.value||0)-.04)/.96);
    return {mask,x:axis(p.axes[0]),y:axis(p.axes[1]),rx:axis(p.axes[2]),ry:axis(p.axes[3]),
      brake:trigger(6),gas:trigger(7)}
  }
  function stopGrab(commit=false){
    const held=grab;grab=null;
    held?.padGrab.end(commit&&buttons.includes(held))
  }
  function select(b){
    if(focus===b&&b)return;
    if(focus){
      focus.removeAttribute('data-pad');
      focus.blur();
      hot='';dirty=true
    }
    focus=b||null;
    if(focus){
      keyboard=true;
      focus.setAttribute('data-pad','');
      focus.focus({preventScroll:true});
      hot=focus.padBox.id;dirty=true
    }
  }
  function panel(){
    if(menu==='rally')return Rally.running()?Rally.state.paused?'pause':'race':Rally.receipt?'result':'courses';
    if(menu==='book')return controlById('cancel')?.title||'book'+Book.tab();
    if(menu==='pit')return 'pit'+Service.state.selected;
    return menu
  }
  function initial(){
    if(menu==='rally')return controlById(Rally.state?.paused?'rally-second':'rally-first')||controlById('rally-locked');
    if(menu==='pit')return buttons.find(b=>b.padGrab)||controlById('next')||controlById('slot'+Service.state.selected);
    if(menu==='book')return controlById('cancel')||controlById('claimStage')||controlById('scenic')||controlById('sponsor')||controlById('goal')||controlById('picker')||controlById(Book.selection())||controlById('part0')||controlById('skill0')||controlById('tab'+Book.tab())||controlById('close');
    return buttons[0]
  }
  // Match a rebuilt panel by action, never by the old numeric position.
  // Resume must be the default on pause, even after choosing a paid entry.
  function layout(){
    if(!active)return;
    if(grab&&!buttons.includes(grab))stopGrab();
    const page=panel(),keep=screen===page&&focus&&(controlById(focus.padBox.id)||focus.padBox.id==='fill'&&controlById('pit'));
    if(screen!==page){
      // Holding left into a pause must never select Retire. The same
      // rule keeps an exit turn from navigating the finish receipt.
      waitForCenter=screen==='race';
      repeat=''
    }
    screen=page;
    if(page!=='home'){steerPad(0);gaze.x=gaze.y=0}
    select(page==='race'?null:keep||(page==='home'?null:initial()))
  }
  function direction(p){
    const dx=+down(p.mask,15)-down(p.mask,14),dy=+down(p.mask,13)-down(p.mask,12);
    if(dx||dy)return dx?dx>0?'Right':'Left':dy>0?'Down':'Up';
    if(menu==='home'||max(Math.abs(p.x),Math.abs(p.y))<.52)return '';
    return Math.abs(p.x)>Math.abs(p.y)?p.x>0?'Right':'Left':p.y>0?'Down':'Up'
  }
  function move(dir){
    if(!focus){select(initial());return}
    const from=focus.padBox,vertical=dir==='Up'||dir==='Down',sign=dir==='Left'||dir==='Up'?-1:1;
    let best=null,score=Infinity;
    for(const b of buttons){
      const target=b.padBox;
      // When the book is still small the wide tabs can be further away
      // than the row below. Keep left/right on the same tab strip.
      if(!vertical&&from.id.startsWith('tab')&&!target.id.startsWith('tab'))continue;
      const dx=target.cx-from.cx,dy=target.cy-from.cy;
      const along=sign*(vertical?dy:dx),side=Math.abs(vertical?dx:dy);
      if(along<1)continue;
      // Prefer overlapping rows or columns, even when a wide button below
      // is farther away than the next tile in an adjacent column.
      const excess=max(0,side-(vertical?target.w+from.w:target.h+from.h)*.5);
      const cost=along+side*.44+excess*3;
      if(cost<score){score=cost;best=b}
    }
    if(best)select(best)
  }
  function cancel(){
    if(!active)return;
    active=false;blocked=true;previous=0;repeat='';
    stopGrab();select(null);keyboard=false;
    steerPad(0);gaze.x=gaze.y=0;
    if(Rally.running())RallyUI.pad(0,0,0);
    dirty=true
  }
  function disconnect(){
    const racing=active&&Rally.running();
    seen.delete(owner);owner=null;announced=false;
    cancel();
    if(racing)Rally.pause();
  }
  function turnPage(dir){
    if(menu==='book')Book.cycle(dir);
    else if(menu==='pit')Pit.change(dir);
    else if(screen==='courses')controlById(dir<0?'rally-prev':'rally-next')?.click();
    else if(menu==='home'){
      select(null);nextCamera(mod(drive.cam+dir,drive.cameras.length));updateMenu()
    }
  }
  function handle(p,stamp,dt){
    const mask=p.mask,pressed=mask&~previous;
    previous=mask;
    const edge=i=>down(pressed,i);
    if(waitForCenter&&!direction(p))waitForCenter=false;
    if(grab){
      if(edge(1)||!down(mask,0)){
        stopGrab(!edge(1));repeat='';waitForCenter=!!direction(p)
      }
      else step(direction(p),stamp);
      return
    }
    if(Rally.running()){
      if(edge(9)||Rally.state.paused&&edge(1)){Rally.pause(!Rally.state.paused);return}
      if(!Rally.state.paused){
        if(edge(3))Rally.camera();
        const d=+down(mask,15)-down(mask,14);
        RallyUI.pad(d||p.x,down(mask,1)||down(mask,13)?1:p.brake,down(mask,0)||down(mask,12)?1:p.gas);
        return
      }
    }
    if(menu==='welcome'&&(edge(1)||edge(9))){Guide.skip();return}
    if(menu==='pad'&&edge(11)){switchMenu('home');return}
    if(menu==='home'){
      if(edge(9)){setPause(!drive.pause);steerPad(0);return}
      if(screenMode||hidden){
        if(edge(1)||edge(0)||edge(8)||edge(11)){screenMode?fullScreen():toggleHUD();return}
      }
      if(edge(8)){RallyUI.open();return}
      if(edge(11)){switchMenu('pad');return}
      if(edge(3)){select(null);toggleCockpit();return}
      if(edge(2)){Trip.snap();return}
      if(edge(1)){
        if(focus)select(null);else Book.open(0);
        return
      }
      if(edge(7))quickBurst();
      if(edge(0)&&!focus){
        if(drive.pause)setPause(false);
        else if(Trip.career.has('boost')&&!Trip.boost()&&!Trip.follow())Trip.show('boost  '+floor(Trip.data.charge)+'%');
        return
      }
      if(!pointer&&!steer.keys){
        steerPad(p.x);
        gaze.x=drive.cam===5?p.rx:0;gaze.y=drive.cam===5?p.ry:0;
        if(p.rx||p.ry){
          interruptShot(true);
          if(drive.cam!==5)rotateView(look,p.rx*dt*.36,p.ry*dt*.67)
        }
      }
      if(screenMode||hidden)return
    }else if(edge(1)){
      if(menu==='book'&&controlById('cancel')){controlById('cancel').click();return}
      if(menu==='rally')Rally.dismiss();
      switchMenu('home');return
    }
    if(edge(4)||edge(5)){turnPage(edge(4)?-1:1);return}
    if(edge(0)&&focus){
      const b=focus;
      if(b.padGrab){
        if(b.padGrab.begin()){grab=b;repeat='';step(direction(p),stamp)}
      }else b.click();
      return
    }
    // Triggers also offer linear traversal of irregular grids.
    if(menu!=='home'&&(edge(6)||edge(7))&&buttons.length){
      select(buttons[mod(buttons.indexOf(focus)+(edge(6)?-1:1),buttons.length)]);return
    }
    step(direction(p),stamp)
  }
  function step(dir,stamp){
    if(waitForCenter)return;
    if(dir&&(repeat!==dir||stamp>=next)){
      next=stamp+(grab?108:repeat===dir?145:375);
      if(grab)grab.padGrab.move(dir);
      else move(dir)
    }
    repeat=dir
  }
  function poll(stamp){
    const dt=min(.12,max(0,(stamp-lastFrame)/1000));lastFrame=stamp;
    if(blurred||document.hidden||unavailable)return;
    let pads;
    try{pads=window.navigator?.getGamepads?.()}
    catch{unavailable=true}
    if(!pads){if(owner!==null)disconnect();return}
    let found=false;
    for(const pad of pads){
      if(!pad||pad.connected===false||pad.mapping!=='standard'||owner!==null&&owner!==pad.index)continue;
      const p=read(pad),idle=!(p.mask||p.x||p.y||p.rx||p.ry||p.gas||p.brake);
      if(typeof RallyApp!=='undefined'&&RallyApp?.pad?.(p.mask,idle)){cancel();blocked=true;return}
      if(owner===null){
        if(idle){seen.add(pad.index);continue}
        owner=pad.index;
        // A button pressed to reveal a device must not purchase anything.
        blocked=!seen.has(owner)
      }
      found=true;
      if(!announced){
        announced=true;
        if(menu==='home')Trip.show('gamepad  •  R3 controls',cyan,4)
      }
      if(blocked){if(idle)blocked=false;return}
      if(!active){
        if(idle||pointer||steer.keys||steer.held)return;
        active=true;dirty=true;layout()
      }
      // A stalled render must not count as a long D-pad hold.
      navClock+=dt*1000;
      handle(p,navClock,dt);
      break
    }
    if(owner!==null&&!found)disconnect()
  }
  function guide(ink){
    const w=min(402,hw-22),h=min(382,hh-16),x=(hw-w)/2,y=(hh-h)/2;
    if(!ink){
      button('Back to drive',x+14,y+h-56,w-28,42,()=>switchMenu('home'),'pad-back');return
    }
    shadow(false);
    rect(x,y,w,h,'#151222fa');rect(x,y,w*.32,3,cyan);
    type('gamepad',x+16,y+16,20,cyan);
    const visible=[
      ['L / R sticks','steer / look','camera'],['D-pad + A','move / choose'],['B','back / garage','garage'],
      ['View','open Rally','rally'],['RT / LT','gas / brake in Rally','rally'],['A / RT','boost / burst on tour','boost'],
      ['X / Y','photo / cockpit','photo'],['LB / RB','camera or tab','camera'],['hold A + pad','move a tool','pit'],['Start','pause / resume']
    ].filter(([, ,key])=>!key||Trip.career.has(key));
    const step=(h-108)/visible.length;
    visible.forEach(([a,b],i)=>{
      const v=y+49+step*i;
      type(a,x+16,v,min(14,step*.63),gold,(w-32)*.37);
      type(b,x+w-16,v,min(14,step*.63),white,(w-32)*.61,1)
    });
    rect(x+14,y+h-56,w-28,42,cyan);
    type('back to drive',x+w/2,y+h-42,14,'#140f21',w-44,.5)
  }
  function suspend(){cancel();seen.clear();blocked=true}
  window.addEventListener('blur',()=>{blurred=true;suspend()});
  window.addEventListener('focus',()=>{blurred=false;unavailable=false});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
  window.addEventListener('gamepadconnected',()=>{unavailable=false});
  window.addEventListener('gamepaddisconnected',e=>{
    seen.delete(e.gamepad.index);
    if(owner===e.gamepad.index)disconnect()
  });
  for(const name of ['keydown','pointerdown','wheel'])window.addEventListener(name,cancel,true);
  return {poll,layout,guide,gaze,get active(){return active}}
})();
