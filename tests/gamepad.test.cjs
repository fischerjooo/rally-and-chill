'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {game,near} = require('./fixtures/game.cjs');

// Mutate one persistent Gamepad in a sparse array, just like a browser
// with its first controller unplugged. Use only the public poll path.
function session(options={}, connected=true) {
  const tab=game({unlocked:true,...options});
  const {window,GamepadInput:input}=tab;
  const device={index:1,connected:true,mapping:'standard',axes:[0,0,0,0],
    buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
  const devices=[null,connected?device:null];
  window.navigator={getGamepads:()=>devices};
  function frames(n=1) {
    for(let i=0;i<n;i++){
      input.poll(window.performance.now());
      tab.play(.05);
    }
  }
  function hold(i,value=1){
    Object.assign(device.buttons[i],{pressed:value>.5,value});
  }
  function press(i){
    hold(i);frames();hold(i,0);frames();
  }
  const focus=()=>window.document.activeElement?.title;
  tab.placeButtons();frames();
  return {...tab,input,frames,hold,press,focus,device,devices};
}

test('drift does not claim control, sticks work in both cameras and release recenters',()=>{
  const {device,input,frames,steer,press,drive,camera}=session();
  device.axes=[.13,.14,-.12,.1];
  frames(10);
  assert(!input.active && !steer.held);
  device.axes[0]=.58;
  frames(22);
  near(steer.target,3.21*.5);
  assert(steer.x>1.5 && steer.pad);
  device.axes[0]=0;
  frames(100);
  near(steer.x,0,.001);
  press(3);
  assert.equal(drive.cam,5);
  device.axes[0]=.58;device.axes[2]=1;
  frames(10);
  near(steer.target,-.69*.5);
  assert(camera().yaw < Math.PI-.6);
  device.axes.fill(0);
  frames(5);
  assert(Math.abs(camera().yaw-Math.PI)<.18);
  press(3);
  assert.equal(drive.cam,0);
  press(4);
  assert.equal(drive.cam,5);
  press(5);
  assert.equal(drive.cam,0);
});

test('the touring stick can earn a manual road challenge, and RT has a real cooldown',()=>{
  const {frames,hold,Service,Trip,drive,device}=session();
  Service.state.event={kind:'rain',left:20,duration:20,hold:0,phase:0,won:false};
  device.axes[0]=.4;
  frames(48);
  assert(Service.event().won && Trip.data.bolts===1);
  hold(7);frames(100);
  assert.equal(drive.burstCooldown,0,'held trigger must not repeat a burst');
  hold(7,0);frames();hold(7,.85);frames();
  assert(drive.burst>2 && drive.burstCooldown>3);
});

test('help, garage, tab cycling and a purchase use the same live buttons as the HUD',()=>{
  const {frames,hold,focus,Trip,press,placeButtons,drive}=session({data:{earned:800,wallet:800,cup:1}});
  press(11);
  assert.equal(focus(),'Back to drive');
  press(1);
  assert.equal(focus(),undefined);
  press(15);
  assert.equal(focus(),'Rally');
  press(15);
  assert.equal(focus(),'Garage');
  press(0);
  press(5);
  assert.equal(focus(),'torque');
  press(0);
  assert.equal(focus(),'torque');
  press(4);
  for(let i=0;i<30 && focus()!=='Buy engine';i++)press(7);
  assert.equal(focus(),'Buy engine');
  hold(0);frames(20);
  assert.equal(Trip.data.level[0],1);
  placeButtons();
  assert.equal(focus(),'Buy engine');
  frames(12);
  assert.equal(Trip.data.level[0],1);
  hold(0,0);frames();press(1);
  press(9);assert(drive.pause);
});

test('paid run responds to separate triggers and stops safely on controller loss',()=>{
  const {press,hold,frames,focus,device,devices,Rally,drive,Trip}=session({data:{bolts:3}});
  press(8);
  assert.equal(focus(),'Free practice');
  press(5);
  assert.equal(focus(),'Previous Rally');
  press(4);
  press(15);
  assert.equal(focus(),'Enter Rally for 1 bolt');
  press(0);
  assert(Rally.running());
  assert.equal(Trip.data.bolts,2);
  assert.equal(focus(),undefined);
  frames(50);
  hold(7,.52);device.axes[0]=-.58;
  frames(5);
  near(Rally.control.turn,-.5);
  near(Rally.control.push,.5);
  assert(Rally.state.x<0);
  hold(7,0);hold(6,.28);frames();
  near(Rally.control.brake,.25);
  press(3);assert.equal(drive.cam,5);
  devices[1]=null;
  frames();
  assert(Rally.state.paused);
  assert(!Rally.control.turn && !Rally.control.brake && !Rally.control.push);
  const clock=Rally.state.time;
  devices[1]=device;hold(9);frames(12);
  assert.equal(Rally.state.time,clock);
  hold(9,0);hold(6,0);device.axes.fill(0);frames();
  press(9);
  assert(!Rally.state.paused);
  device.axes[0]=-1;
  press(9);frames(16);
  assert.equal(focus(),'Resume Rally');
  device.axes[0]=0;frames();
  press(0);
  assert(!Rally.state.paused);
  hold(14);press(9);frames(10);
  assert.equal(focus(),'Resume Rally');
  hold(14,0);frames();
  press(14);assert.equal(focus(),'Retire from Rally');
  press(0);
  assert(!Rally.running());
  assert.equal(Trip.data.bolts,2);
});

test('one continuous gamepad save can earn, stake and win on the first three roads',()=>{
  const {press,frames,hold,device,Rally,Special,focus,Trip,Service}=session();
  press(8);
  for(const i of [-1,0,1,2]){
    if(i>0)press(5);
    if(i>=0)press(15);
    assert.equal(focus(),i<0?'Free practice':'Enter Rally for '+(i+1)+(i?' bolts':' bolt'));
    press(0);
    const course=Math.max(i,0);
    assert.equal(Rally.state.i,course);
    for(let n=0;n<550 && Rally.running();n++){
      // Plan from the visible corner and hazards, then drive through
      // the normal stick dead zone, independent triggers and buttons.
      const s=Rally.state;
      const {turn,brake,push}=require('./fixtures/rally-driver.cjs')(Special,s,{analog:true,attack:2});
      device.axes[0]=turn?Math.sign(turn)*(.16+.84*Math.abs(turn)):0;
      hold(7,push?1:0);
      hold(6,brake?1:0);
      if(s.distance>Rally.tracks[course].length-50)hold(0);
      frames(3);
    }
    frames(12);
    assert(Rally.receipt?.win && Rally.receipt.clean);
    assert.equal(focus(),'Back to Rally','holding gas must not dismiss the receipt');
    device.axes[0]=0;
    for(const key of [0,6,7])hold(key,0);
    frames();press(0);
  }
  assert.deepEqual([...Trip.data.rallyWins],Array.from(Rally.tracks).map((_,i)=>+(i<3)));
  assert.equal(Trip.data.bolts,16);
  assert.equal(Service.state.kits,3);
});

test('tool holds need movement, cancel safely, and advance to the next tool after release',()=>{
  const {Pit,frames,hold,press,focus,Service,window,device}=session();
  frames(330);
  press(15);press(15);press(15);
  assert.equal(focus(),'Pit stop');
  press(0);
  assert.equal(Service.state.selected,0);
  assert(Pit.path().ey<Pit.path().y);
  const label=focus();
  press(0);
  assert.equal(Service.record().bits,0);
  hold(0);hold(12);frames(10);
  window.emit('gamepaddisconnected',{gamepad:device});
  hold(12,0);hold(0,0);frames();
  assert.equal(Service.record().bits,0);
  hold(0);frames();hold(12);frames(12);
  assert.equal(Service.record().bits,0);
  hold(12,0);hold(0,0);frames();
  assert.equal(Service.record().bits,1);
  assert.notEqual(focus(),label);
  assert(window.document.activeElement.padGrab);
});

test('hidden pages, stale presses and local input never leak into a later action',()=>{
  const {window,press,hold,frames,drive,steer,input,device,hide,devices,Rally}=session({},false);
  devices[1]=device;
  hold(9);frames(5);assert(!drive.pause);
  hold(9,0);frames();press(9);
  assert(drive.pause);press(9);assert(!drive.pause);
  hold(9);hide(true);frames();hide(false);frames(8);
  assert(!drive.pause);
  hold(9,0);frames();
  device.axes[0]=.8;frames();
  assert(steer.pad);
  window.emit('pointerdown');frames(6);
  assert(!input.active && !steer.held);
  device.axes[0]=0;frames();
  press(8);press(0);
  hold(7);frames();
  window.emit('keydown',{key:'ArrowRight'});
  assert(!input.active && !Rally.control.push);
});

test('unmapped or unavailable gamepads leave normal driving alone',()=>{
  const {device,window,frames,input,drive}=session();
  device.mapping='';
  device.axes[0]=1;
  frames(5);
  assert(!input.active);
  let queries=0;
  window.navigator.getGamepads=()=>{queries++;throw new Error('Access denied')};
  frames(20);
  assert.equal(queries,1);assert(!drive.pause);
  delete window.navigator.getGamepads;
  frames();
});

test('revoking Gamepad API access mid-race releases the controls and protects the entry',()=>{
  const {press,frames,hold,window,Rally}=session();
  press(8);press(0);hold(7);frames(70);
  assert(Rally.control.push);
  Object.defineProperty(window.navigator,'getGamepads',{get(){throw new Error('Access revoked')}});
  frames(10);
  assert(Rally.state.paused && !Rally.control.push && !Rally.control.turn);
});

test('a single stalled frame cannot turn a short D-pad tap into a second move',()=>{
  const {input,hold,frames,focus,wait}=session();
  hold(15);frames();
  assert.equal(focus(),'Rally');
  wait(.7);
  frames();
  assert.equal(focus(),'Rally');
  frames(6);
  assert.equal(focus(),'Garage');
  assert(input.active);
});

test('a controller opens both resets on Cancel and a held A cannot spend or erase',()=>{
  const g=session({data:{paused:true,season:3,cup:8,model:3,medals:8,won:true}});
  const {focus,button,press,hold,frames,Trip}=g;
  press(15);
  for(const [path,cancel] of [
    [['Ascension','Review New Game+'],'Cancel New Game+'],
    [['Ascension','Legacy tuning','Upgrade power'],'Cancel tuning'],
    [['Review reset','Review full reset'],'Cancel erase']
  ]){
    button('Drive settings').click();
    for(const name of path)button(name).click();
    assert.equal(focus(),cancel);
    hold(0);frames(15);hold(0,0);frames();
    assert.deepEqual([Trip.data.medals,Trip.data.season,Trip.data.cup,Trip.data.perks[0]],[8,3,8,0]);
    button('Back to drive').click()
  }
});

test('B cancels Recall in Crew before leaving the book',()=>{
  const g=session({data:{run:2,left:50}});
  g.press(15);
  g.button('Garage').click();g.button('crew').click();g.button('recall').click();
  assert.equal(g.focus(),'Cancel recall');
  g.press(1);
  g.button('recall');
  assert.equal(g.Trip.data.run,2);
  g.press(1);
  g.button('Garage')
});

test('entering a paid Cup quest selects navigation, never the fee',()=>{
  const g=session({data:{earned:1200,wallet:1200,km:10,bolts:1,jobs:[1],level:[1]}});
  assert(g.Trip.eligible());
  g.press(15);
  g.button('Open quests').click();
  assert.equal(g.focus(),'Career');
  g.button('buy rookie cup');
  g.press(0);
  assert.equal(g.Trip.data.cup,0);
  assert.equal(g.Trip.data.bolts,1);
  g.press(1);
  assert.equal(g.Trip.data.cup,0)
});

test('claiming the crate cannot leave controller focus on the next Recon',()=>{
  const g=session({data:{cup:2,earned:1e6,km:90,level:[2,2,1],crate:2,haul:100,skillTip:true,trips:1}});
  const d=g.Trip.data;
  d.newRun=true;
  g.press(15);g.button('Open quests').click();
  assert.equal(g.focus(),'collect crate');
  g.press(0);
  assert.equal(d.bolts,2);
  g.button('send recon');
  assert.equal(g.focus(),'Career');
  g.press(0);
  assert.equal(d.run,-1);
  assert.equal(d.bolts,2);
  g.button('send recon').click();
  assert.equal(d.run,0)
});

test('held collection input cannot Boost or send Crew after the payout',()=>{
  const g=session({data:{cup:3,km:80,earned:1e6,level:[4,1,1],progress:[7,9,3],charge:100,crate:2,haul:100}});
  const d=g.Trip.data,total=d.bolts+g.Trip.career.rewards().bolts;
  g.press(15);g.button('Open quests').click();g.button('Tasks').click();
  for(let i=0;i<40&&g.focus()!=='Collect all';i++)g.press(7);
  assert.equal(g.focus(),'Collect all');
  g.hold(0);g.frames(20);
  assert.equal(d.bolts,total);
  assert.equal(d.run,-1);
  assert.equal(d.boost,0);
  assert.notEqual(g.focus(),'Boost');
  assert.notEqual(g.focus(),'View crew')
});

test('Sprint arrival keeps Quest controller focus and does not consume Boost',()=>{
  const g=session({width:1280,height:720,data:{cup:3,earned:1e6,km:120,charge:100,level:[4,1,1]}});
  g.press(15);
  for(let i=0;i<12&&g.focus()!=='Boost';i++)g.press(15);
  g.press(12);
  const name=g.focus();
  assert.match(name,/quest/i);
  Object.assign(g.Service.state,{next:.5,trips:0,event:null});g.Service.tick(.5);
  g.placeButtons();g.button('Sprint boost');
  assert.equal(g.focus(),name);
  g.press(0);g.button('Tasks');
  assert.equal(g.Trip.data.boost,0)
});

test('parked cargo is reachable by controller without activating the adjacent Quest',()=>{
  const g=session({width:1280,height:720,data:{cup:3,earned:1e6,km:120,charge:100,crate:4,haul:120}});
  g.wait(60);g.placeButtons();
  for(let i=0;i<12&&g.focus()!=='Boost';i++)g.press(15);
  g.press(12);
  assert.equal(g.focus(),'Review crew cargo');
  g.press(0);g.button('Collect trip');
  assert.equal(g.Trip.data.crate,4);
  g.press(1);g.button('Open quests');g.button('Review crew cargo')
});

test('an expired fill shortcut keeps the controller on the Pit instead of triggering Boost',()=>{
  const g=session({width:1280,height:720,now:2000000,data:{time:1400000,cup:3,km:120,earned:1e6,charge:100,fuel:1}});
  g.button('Refuel free');
  for(let i=0;i<12&&g.focus()!=='Boost';i++)g.press(15);
  g.press(12);
  g.press(13);
  assert.equal(g.focus(),'Refuel free');
  g.wait(30);g.placeButtons();
  assert.equal(g.focus(),'Pit stop');
  g.press(0);g.button('Refuel');
  assert.equal(g.Trip.data.boost,0)
});
