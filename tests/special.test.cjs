'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../dist/special.js'), 'utf8');
const model = vm.runInNewContext(source + '\nSpecial');
const {tracks, create, line, slope, step, grade, height, surface, note} = model;
const plan = require('./fixtures/rally-driver.cjs');

// A test driver can only look down the road and tap the steering buttons.
// Sample a point just over half a second ahead and estimate where the car
// will be when it gets there. Delay commands to approximate reaction time.
function attempt(i, {interval = 18, lag = 0, mode = 'cruise', grip = 0} = {}) {
  const s = create(i), track = tracks[i];
  s.grip = grip;
  let next, keys = [0, false, false];
  for (let frame = 0; frame < (track.limit+1)*60; frame++) {
    const d = s.distance;
    if (frame % interval === 0) {
      const ahead = s.speed * .55;
      const error = line(i, d+ahead) - line(i, d) - slope(i, d)*ahead - s.x - s.heading*ahead;
      const side = Math.abs(error) > .55 ? Math.sign(error) : 0;
      if (mode === 'coast') next = [0, false, false];
      if (mode === 'gasOnly') next = [0, false, true];
      if (mode === 'lock') next = [1, false, true];
      if (mode === 'cruise') next = [side, false, false];
      if (mode === 'push') next = [side, false, true];
      if (mode === 'assist' || mode === 'notes' || mode === 'quick') {
        const {turn,brake,push}=plan(model,s,{quick:mode!=='notes'});
        next=[turn,brake,mode!=='assist'&&push]
      }
    }
    if (frame % interval === lag) keys = next;
    step(s, 1/60, ...keys);
    assert.ok(Math.abs(s.x) <= model.edge(i,s.distance)+.25);
    if (s.distance === track.length || s.time === track.limit) return s;
  }
  assert.fail('stage did not terminate');
}

test('the drawn line and the tangent used by tyres agree at every bend and both approaches', () => {
  for (const [i, track] of tracks.entries()) {
    assert.equal(line(i, -150), line(i, 0));
    assert.equal(line(i, track.length), line(i, track.length+150));
    for (let d = 0; d <= track.length; d++) {
      const derivative = (line(i,d+.001)-line(i,d-.001))/.002;
      assert.ok(Math.abs(derivative-slope(i,d)) < 1e-8);
      assert.ok(Math.abs(derivative) < .62);
      const vertical=(height(i,d+.001)-height(i,d-.001))/.002;
      assert.ok(Math.abs(vertical-grade(i,d))<1e-8);
      assert.ok(Math.abs(vertical)<.16);
    }
  }
});

test('narrow sections leave room to evade every marked obstacle and recover before a gate',()=>{
  const counts={};
  for(const [i,t] of tracks.entries()){
    let minWidth=Infinity;
    for(let d=0;d<t.length;d++){
      const width=model.edge(i,d);
      assert(width>=1.6&&width<=model.zone.outer);
      assert(Math.abs(width-model.edge(i,d+1))<.03);
      minWidth=Math.min(minWidth,width);
    }
    if(i>=7)assert(minWidth<1.75);
    for(const f of [1,2])assert.equal(model.edge(i,t.length*f/3),model.zone.outer);
    let last=-Infinity;
    for(const h of t.hazards){
      counts[h.type]=(counts[h.type]||0)+1;
      assert(h.d-last>=110);
      for(const f of [0,1,2,3])assert(Math.abs(t.length*f/3-h.d)>=75);
      last=h.d;
      if(h.type==='dip'){
        assert(h.speed>=65&&h.speed<=95);
        assert(!model.unsafe(h,1,(h.speed+.4)/3.6));
        assert(model.unsafe(h,-1,(h.speed+.6)/3.6));
        assert(grade(i,h.d-2)<grade(i,h.d-2,true)-.04);
        assert(grade(i,h.d+2)>grade(i,h.d+2,true)+.04);
        for(const edge of [h.d-5,h.d+5])assert.equal(grade(i,edge),grade(i,edge,true));
      }else{
        assert(model.unsafe(h,h.x,1));
        assert(!model.unsafe(h,-Math.sign(h.x),40));
      }
    }
  }
  for(const type of ['hole','bump','rock','dip'])assert(counts[type]>=10);
});

test('every obstacle uses the same swept crossing at 10 and 120 Hz, charges once and recovers',()=>{
  for(const [i,t] of tracks.entries())for(const [j,h] of t.hazards.entries()){
    function crossing(hz,avoid){
      const s=create(i);
      s.hazard=j;
      s.distance=h.d-.02;
      s.speed=avoid&&h.speed?h.speed/3.6:34;
      s.x=avoid?-Math.sign(h.x):h.x;
      for(let f=0;f<hz/10;f++)step(s,1/hz);
      assert.equal(s.hazard,j+1);
      assert.equal(s.hits,avoid?0:1);
      assert.equal(s.penalty,s.hits);
      assert.equal(s.impact>0,!avoid);
      assert(Math.abs(s.time-s.hits-.1)<1e-8);
      return s;
    }
    for(const avoid of [true,false]){
      const slow=crossing(10,avoid),fast=crossing(120,avoid);
      for(const key of ['speed','x','heading','impact'])assert(Math.abs(slow[key]-fast[key])<1e-8);
      if(!avoid){
        if(h.type==='dip')assert(fast.speed<=h.speed/3.6+1);
        else{
          assert(Math.abs(fast.speed-34*({bump:.86,hole:.8,rock:.66})[h.type])<1);
          const direction=h.type==='hole'?1:-1;
          assert.equal(Math.sign(fast.yaw),direction*Math.sign(h.x));
        }
        step(fast,.6);
        assert.equal(fast.impact,0);
      }
    }
  }
});

test('each rally requires steering, even with full tyres and the accelerator pinned', () => {
  for (const [i, track] of tracks.entries()) {
    for (const mode of ['coast', 'gasOnly', 'lock']) {
      const s = attempt(i, {mode, grip:1});
      assert.equal(s.time, track.limit);
      assert.ok(s.distance < track.length);
      if (mode!=='coast'||track.assist) assert.ok(s.hits>0);
      else assert.equal(s.speed,0);
      const stopped = {...s};
      step(s, .1, -1, false, true);
      assert.deepEqual({...s}, stopped);
    }
  }
});

test('three rolling starts teach steering and braking before nine stages require throttle', () => {
  for (const [i, track] of tracks.entries()) {
    const s = attempt(i,{mode:'assist',interval:9,lag:3});
    if(i>2){
      assert.ok(s.distance<track.length && s.time===track.limit);
      const fast=attempt(i,{mode:'quick',interval:9,lag:3});
      assert.equal(fast.distance,track.length);
      assert.ok(fast.time<track.limit);
      continue;
    }
    assert.equal(s.distance, track.length);
    assert.equal(s.hits, 0);
    assert.ok(s.time > 45 && s.time < track.limit);
    const stopped = {...s};
    step(s, .1, -1, false, true);
    assert.deepEqual({...s}, stopped);
  }
});

test('reading hazards and braking before the snow bends beat flat out steering with delayed inputs', () => {
  // Decisions every 400 ms take 250 ms to reach the car.
  const delayed = {interval:24, lag:15};
  const beginner = attempt(0, {...delayed, mode:'push'});
  assert.equal(beginner.distance, tracks[0].length);
  assert.ok(beginner.hits > 0 && beginner.time < tracks[0].limit);
  const push = attempt(2, {...delayed, mode:'push'});
  const pace = attempt(2, {...delayed, mode:'notes'});
  assert.ok(pace.hits < push.hits);
  assert.equal(pace.distance, tracks[2].length);
  assert.ok(pace.time < push.time);
});

test('an excursion costs one second once, with less speed loss on upgraded tyres', () => {
  const stock = create(0), tuned = create(0);
  tuned.grip = 1;
  for (const s of [stock, tuned]) {
    step(s, .12, 1);
    assert.ok(s.input > 0 && s.input < 1 && s.x > 0);
    for (let k=0; k<20; k++) step(s, .1, 1);
    assert.equal(s.hits, 1);
    assert.equal(s.penalty, 1);
    assert.ok(Math.abs(s.time-3.12) < 1e-8);
    assert.equal(s.off, true);
  }
  assert.ok(tuned.speed > stock.speed);
  for (let k=0; k<30 && stock.off; k++) step(stock, .1, -1);
  assert.equal(stock.off, false);
  assert.ok(Math.abs(stock.x) < 1.96);
});

test('a slower display yields the same steering response and released offset', () => {
  for (const hz of [10, 20, 30, 60]) {
    const slow = create(0), fast = create(0);
    for (const [s, rate] of [[slow,hz],[fast,120]]) {
      for (let j=0; j<rate; j++) step(s, 1/rate, j < rate*.2 ? .72 : 0);
    }
    for (const key of ['distance', 'x', 'speed', 'heading', 'input']) {
      assert.ok(Math.abs(slow[key]-fast[key]) < 1e-8);
    }
    assert.ok(slow.x > .25 && slow.input < .001);
  }
});

test('triggers modulate both the response and target speed, and the brake takes priority', () => {
  function speed(dt,brake,push) {
    const s = create(0);
    s.speed=23.5;
    step(s,dt,0,brake,push);
    assert(!s.off);
    return s.speed;
  }
  for (const dt of [.1,1.5]) {
    const levels = [0,.25,.5,.75,1];
    const incoming = levels.map(n=>speed(dt,n,0));
    const outgoing = levels.map(n=>speed(dt,0,n));
    for (let i=1; i<levels.length; i++) {
      assert(incoming[i]<incoming[i-1]);
      assert(outgoing[i]>outgoing[i-1]);
    }
    assert.equal(speed(dt,.5,1),incoming[2]);
    assert.equal(speed(dt,true,false),incoming[4]);
    assert.equal(speed(dt,false,true),outgoing[4]);
    assert.equal(speed(dt,false,false),23.5);
  }
});

test('keyboard and touch take precedence on the corresponding gamepad axis, then release it', () => {
  const {game} = require('./fixtures/game.cjs');
  const tab=game({unlocked:true}), {Rally,RallyUI}=tab;
  const state=()=>({...Rally.control});
  const neutral={turn:0,brake:false,push:false};
  Rally.start(0,false);
  RallyUI.pad(.42,.35,0);
  assert.deepEqual(state(),{turn:.42,brake:.35,push:false});
  RallyUI.key({key:'ArrowLeft',preventDefault(){}});
  assert.deepEqual(state(),{turn:-1,brake:.35,push:false});
  const gas=tab.button('Accelerate');
  gas.emit('pointerdown',{button:0,pointerId:22,clientX:240});
  RallyUI.pad(.62,.44,0);
  assert.deepEqual(state(),{turn:-1,brake:false,push:true});
  tab.window.emit('keyup',{key:'ArrowLeft'});
  gas.emit('pointerup',{pointerId:22});
  assert.deepEqual(state(),{turn:.62,brake:.44,push:false});
  RallyUI.pad();
  assert.deepEqual(state(),neutral);
  RallyUI.pad(-.8,0,.7);
  tab.play(2.8);
  assert(Rally.state.x<0);
  Rally.pause();
  RallyUI.pad(1,1,1);
  assert.deepEqual(state(),neutral);
  Rally.pause(false);
  assert.deepEqual(state(),neutral);
  RallyUI.pad(1,0,1);
  Rally.retire();
  assert.deepEqual(state(),neutral);
});

test('precision gates alternate, count the centre exactly once and use road side at each split',()=>{
  for (const [i,t] of tracks.entries()){
    for(const direction of [0,1,-1,2.4]){
      const car=create(i);
      for(const gate of [1,2]){
        car.x=direction*t.side*(gate===1?1:-1);
        car.distance=t.length*gate/3-.01;
        step(car,.05);
        assert.equal(car.gate,gate);
        assert.equal(car.hit,direction===1);
        assert.equal(car.miss,direction===1?0:(direction===2.4?1:-1)*model.side(i,gate));
        step(car,.1);
        assert.equal(car.marks,direction===1?gate:0);
      }
    }
  }
});

test('every note agrees with the bend, changes in road grip, and the navigator lead',()=>{
  let earlier=0;
  for(const [i,t] of tracks.entries()){
    const s=create(i);
    assert.equal(t.assist,i<3);
    for(const hint of t.notes){
      s.distance=hint.apex-1;
      const n=note(s);
      assert.equal(n.distance,1);
      assert.equal(n.surface,surface(i,hint.apex));
      assert.equal(n.heading,Math.sign(slope(i,hint.apex+2)-slope(i,hint.apex-2)));
      assert(n.speed>=40&&n.speed<=150&&n.severity>=1&&n.severity<=6);
    }
    for(let d=0;d<t.length;d+=2){
      s.distance=d;
      if(note(s,true)&&!note(s))earlier++;
    }
    s.distance=t.length;
    assert.equal(note(s,true),null);
  }
  assert(earlier>100);
  const finale=tracks.length-1;
  assert.equal(surface(finale,539.9),'snow');
  assert.equal(surface(finale,540),'ice');
  assert.equal(surface(finale,880),'tarmac');
  assert.equal(surface(finale,2100),'ice');
  assert(tracks[10].rain)
});

test('lifting coasts, holding the brake stops the car, then throttle pulls through gears',()=>{
  const gas=create(3),lift=create(3),stop=create(3);
  step(gas,1,0,false,true);
  step(lift,1);
  step(stop,1,0,true,true);
  assert(gas.speed>18&&lift.speed<18&&lift.speed>stop.speed);
  assert(gas.pitch>0&&stop.pitch<0&&gas.throttle>.95&&stop.brake>.95);
  step(stop,2,0,true);
  assert.equal(stop.speed,0);
  assert.equal(stop.gear,1);
  const at=stop.distance;
  step(stop,.2,0,true);
  assert.equal(stop.distance,at);
  let interrupted=false;
  for(let f=0;f<200;f++){
    step(stop,1/60,0,false,true);
    if(stop.shift>0)interrupted=true;
    assert(stop.revs>=.12&&stop.revs<=1);
  }
  assert(interrupted&&stop.gear>=2&&stop.distance>at)
});

test('at the same entry speed a crest, a slick surface or hard braking leaves less grip',()=>{
  function arc(i,d,brake=0){
    const s=create(i);
    s.speed=32;s.distance=d;
    step(s,.35,1,brake);
    assert(s.roll>0&&s.drift<0&&s.yaw>0&&s.slip>0);
    return s
  }
  const dry=arc(3,0),ice=arc(5,0),braking=arc(3,0,1);
  assert(dry.yaw>ice.yaw&&dry.slip<ice.slip);
  assert(dry.yaw>braking.yaw&&dry.speed>braking.speed);
  const crest=arc(9,tracks[9].length/10),dip=arc(9,0);
  assert(crest.yaw<dip.yaw&&crest.slip>dip.slip)
});

test('a late stage punishes full gas, a paced stock driver can still win on digital controls',()=>{
  for (const i of [9,10,11]){
    const flat=attempt(i,{mode:'push'}),paced=attempt(i,{mode:'quick',interval:9,lag:3});
    assert(flat.hits>paced.hits);
    assert.equal(paced.distance,tracks[i].length);
    assert(paced.time<flat.time)
  }
});

test('extra grip indicator follows loaded cornering and clears after the turn',()=>{
  for(const grip of [0,1/6,1]){
    const car=create(3);
    car.speed=32;car.grip=grip;
    step(car,.05,0);
    assert.equal(car.bite,0);
    step(car,.25,1,1);
    assert.equal(car.bite>0,grip>0);
    step(car,1,0);
    assert.equal(car.bite,0)
  }
});
