'use strict';

const test = require('node:test');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {game, near} = require('./fixtures/game.cjs');

for (const [width,height] of [[320,568],[390,844],[600,320],[844,390],[1280,720]]) {
  test(width + 'x' + height + ': cockpit toggle shares the toolbar without covering the shutter', () => {
    const g = game({unlocked:true,width,height});
    g.nextCamera(2);
    g.placeButtons();
    const [shutter, seat, full] = ['Take postcard','Cockpit view','Full screen'].map(g.button);
    const x = el => parseFloat(el.style.cssText.match(/left:([.\d]+)/)[1]);
    const w = el => parseFloat(el.style.cssText.match(/width:([.\d]+)/)[1]);
    const above=seat.padBox.cy+seat.padBox.h/2<=shutter.padBox.cy-shutter.padBox.h/2;
    assert.ok(above||x(shutter)+w(shutter) <= x(seat)+.01);
    if(width===320){
      assert(above&&w(shutter)>=40);
      assert.ok(x(full)-x(seat)-w(seat)>=6);
    }
    assert.ok(x(seat)+w(seat) <= x(full)+.01);
    assert.ok(w(seat) >= 32);
    seat.emit('click');
    const cam = g.camera();
    assert.equal(cam.cockpit, true);
    assert.ok(cam.eye > 1 && cam.eye < 1.3);
    near(cam.z,.352);
    near(cam.uni[2][2],-1);
    assert.ok(cam.uni.flat().every(Number.isFinite));
    const geometry = () => {
      const mesh = vm.runInContext('new Mesh()',g.window);
      vm.runInContext('Cockpit',g.window).draw(cam,mesh);
      return mesh.vertices.slice(0,mesh.length);
    };
    cam.steering = 0;
    const initial = geometry();
    assert.ok(initial.length > 10000 && initial.every(Number.isFinite));
    cam.steering = .72;
    const turn = geometry();
    assert.equal(initial.length,turn.length);
    assert.ok(initial.some((v,i)=>turn[i]!==v));
    g.button('Exterior view').emit('click');
    assert.equal(g.drive.cam,2);
    assert.equal(!!g.camera().cockpit,false);
  });
}

test('legacy passenger requests recover to driver view, preserving zoom through cockpit', () => {
  const g = game({unlocked:true});
  g.Trip.data.level[1]=1;
  g.nextCamera(3);
  g.placeButtons();
  g.window.emit('keydown',{key:'n'});
  assert.equal(g.drive.cam,3);
  g.nextCamera(4,true);
  assert.equal('reader' in g.look,false);
  assert.equal('occupant' in g.look,false);
  g.camera();
  assert(g.look.yaw>0);
  g.zoomCamera(1);
  g.camera();
  const before = {...g.look};
  g.placeButtons();
  g.button('Cockpit view').emit('click');
  g.camera();
  g.button('Exterior view').emit('click');
  assert.equal(g.drive.cam,4);
  assert.deepEqual({...g.look},before);
});

test('first-person drag steers on the road, taps on the dash boost, and the tour resumes', () => {
  const g = game({unlocked:true,width:390,height:844});
  g.nextCamera(5);g.camera();
  const finger = (type,x,y) => g.view.emit(type,{pointerId:1,button:0,clientX:x,clientY:y});
  finger('pointerdown',180,410);
  finger('pointerup',180,410);
  assert.equal(g.drive.burst,0);
  finger('pointerdown',180,650);
  finger('pointerup',180,650);
  near(g.drive.burst,2.4);
  finger('pointerdown',180,420);
  finger('pointermove',90,420);
  g.play(.4);
  assert.ok(g.steer.held && g.steer.x > .5);
  finger('pointercancel',90,420);
  g.play(5);
  near(g.steer.x,0);
  assert.equal(g.tourShot(29),null);
  assert.ok(g.tourShot(1.1));
  assert.notEqual(g.drive.cam,5);
  g.button('Cockpit view');
});

test('manual cameras stay inside with reduced motion and can zoom independently', () => {
  const g = game({unlocked:true,reducedMotion:true});
  g.nextCamera(5);
  const initial = g.camera();
  g.zoomCamera(1);
  assert.ok(g.camera().focal > initial.focal);
  assert.equal(g.tourShot(120),null);
  assert.equal(g.drive.cam,5);
});

// Hold the same line twice. Subtract the quiet run to exclude the normal
// curve of the road from the measured windshield motion.
function trace(width,height,hz,input,noise) {
  const g=game({unlocked:true,width,height});
  g.nextCamera(5);g.camera();
  const dt=1/hz,x=width*.65,y=height*.64;
  const touch=(type,X)=>g.view.emit(type,{pointerId:6,button:0,clientX:X,clientY:y});
  const pad={index:0,mapping:'standard',axes:[0,0,0,0],buttons:[]};
  const poll=()=>g.GamepadInput.poll(g.window.performance.now());
  const yaw=vm.runInContext(`dt=>{
    t=drive.time;m=drive.meters;
    return courseCamera(lens(dt,performance.now())).yaw
  }`,g.window);
  if(input==='touch')touch('pointerdown',x);
  if(input==='keys')g.window.emit('keydown',{key:'j'});
  if(input==='pad'){g.window.navigator={getGamepads:()=>[pad]};poll()}
  const frames=[];
  for(let i=0;i<3*hz;i++){
    const n=noise && i>=hz?(i%2?1:-1):0;
    if(input==='touch')touch('pointermove',x-Math.min(width*.142,130)*.85+n*2);
    if(input==='pad'){pad.axes[0]=-.38+n*.01;poll()}
    g.play(dt,hz);
    frames.push({x:g.steer.x,wheel:g.steer.wheel,yaw:yaw(dt)});
  }
  if(input==='touch')touch('pointerup',x);
  if(input==='keys')g.window.emit('keyup',{key:'j'});
  if(input==='pad'){pad.axes[0]=0;poll()}
  g.play(5);
  near(g.steer.x,0);
  return frames;
}

for(const [width,height,hz] of [[320,568,20],[390,844,60],[844,390,30],[1280,720,60]]){
  test(width+'x'+height+' at '+hz+' Hz keeps steering responsive and the cockpit steady',()=>{
    for(const input of ['keys','touch','pad']){
      const clean=trace(width,height,hz,input,false);
      assert.ok(clean[hz/10-1].x>(input==='keys'?.04:.2),input+' initial response');
      assert.ok(clean.every(f=>f.wheel>=0),input+' wheel reversal during a steady hold');
      if(input==='keys')continue;
      const noisy=trace(width,height,hz,input,true);
      for(const [key,limit] of [['wheel',.02],['yaw',.001]]){
        const diff=noisy.map((v,i)=>v[key]-clean[i][key]).slice(2*hz);
        assert.ok(Math.max(...diff)-Math.min(...diff)<limit,input+' '+key+' shake');
      }
    }
  });
}

test('the 3D cabin keeps its physical geometry across zoom and aspect ratios', () => {
  function mesh(tab){
    const cam=tab.camera(), batch=vm.runInContext('new Mesh()',tab.window);
    vm.runInContext('Cockpit',tab.window).draw(cam,batch);
    return Float32Array.from(batch.vertices.subarray(0,batch.length));
  }
  const landscape=game({unlocked:true,width:1280,height:720}),portrait=game({unlocked:true,width:390,height:844});
  landscape.nextCamera(5);
  portrait.nextCamera(5);
  const car=mesh(landscape);
  assert.deepEqual(car,mesh(portrait),'a narrow display crops the same scene');
  const before=landscape.camera().focal;
  landscape.zoomCamera(1);
  assert.ok(landscape.camera().focal>before);
  assert.deepEqual(car,mesh(landscape),'zoom only changes the lens');
  const depth=new Set();
  for(let i=2;i<car.length;i+=10)depth.add(Math.round((.352-car[i])*100));
  assert.ok(depth.size>60 && Math.max(...depth)>200,'dashboard, seat, controls, glass and bonnet occupy distinct depths');
});

test('a top-window drag turns the eye without steering, then smoothly returns to the road', () => {
  const tab=game({unlocked:true,width:844,height:390});
  tab.nextCamera(5);
  const base=tab.camera();
  const finger=(type,x,y)=>tab.view.emit(type,{pointerId:6,button:0,clientX:x,clientY:y});
  finger('pointerdown',423,63);
  finger('pointermove',188,20);
  const side=tab.camera();
  assert.ok(side.yaw<base.yaw-.35 && side.st>.08);
  assert.ok(!tab.steer.held);
  // A real head movement changes the viewing angle between points that
  // used to line up, with larger motion at the wheel than on the bonnet.
  const projected=(cam,d)=>{
    const rel=[-cam.x,1.145-cam.eye,.352-d-cam.z];
    const along=axis=>rel.reduce((sum,v,i)=>sum+axis[i]*v,0);
    return along(cam.uni[0])/along(cam.uni[2]);
  };
  near(projected(base,.51),projected(base,2.38));
  assert.ok(Math.abs(projected(side,.51)-projected(side,2.38))>.12);
  finger('pointerup',188,20);
  const easing=vm.runInContext('Cockpit.lens(.05,false)',tab.window);
  assert.ok(easing.yaw>side.yaw && easing.yaw<base.yaw);
  tab.nextCamera(0);
  tab.nextCamera(5);
  const returned=vm.runInContext('Cockpit.lens(0,false)',tab.window);
  near(returned.yaw,base.yaw);
  near(returned.st,0);
  near(tab.camera().yaw,base.yaw);
  assert.equal(tab.drive.burst,0);
});

test('rally steering drives the column and the camera while the windshield stays forward', () => {
  const tab=game({unlocked:true});
  tab.nextCamera(5);
  assert.equal(vm.runInContext('Rally.start(0,false)',tab.window),true);
  const mesh=()=>{
    const cam=tab.camera(),batch=vm.runInContext('new Mesh()',tab.window);
    vm.runInContext('Cockpit',tab.window).draw(cam,batch);
    return {cam,vertices:batch.vertices.slice(0,batch.length)};
  };
  const still=mesh();
  vm.runInContext('Rally.control.turn=1',tab.window);
  tab.play(2.95);
  const turn=mesh();
  assert.ok(turn.cam.yaw<Math.PI && turn.cam.yaw>Math.PI-.07);
  assert.ok(turn.vertices.every(Number.isFinite));
  assert.ok(turn.vertices.some((v,i)=>v!==still.vertices[i]));
  assert.equal(tab.drive.cam,5);
});

test('hitting a shoulder eases the Rally seat without changing the race',()=>{
  const race=view=>{
    const g=game({unlocked:true});
    g.nextCamera(view);
    assert.ok(g.Rally.start(0,false));
    g.Rally.control.turn=1;g.play(2.5,60);
    let peak=0;
    for(let i=0;i<180;i++){
      const before=g.steer.heading;
      g.play(1/60,60);
      peak=Math.max(peak,Math.abs(g.steer.heading-before));
    }
    const {distance,x,time,speed,hits}=g.Rally.state;
    return {peak,result:{distance,x,time,speed,hits}};
  };
  const chase=race(2),seat=race(5);
  assert.ok(seat.result.hits>0);
  assert.deepEqual(seat.result,chase.result);
  assert.ok(seat.peak<chase.peak*.3);
});

test('moving finger noise stays damped through changes of direction at 20–90 Hz',()=>{
  for(const [width,hz] of [[320,20],[390,60],[844,30],[1280,90]]){
    const g=game({unlocked:true,width,height:844});
    g.nextCamera(5);g.camera();
    const x=width*.6,scale=Math.min(width*.142,130);
    const finger=(kind,X)=>g.view.emit(kind,{pointerId:6,button:0,clientX:X,clientY:410});
    const projected=vm.runInContext(
      'dt=>{t=drive.time;m=drive.meters;return courseCamera(lens(dt,performance.now())).yaw}',g.window);
    const yaw=[],hands=[];
    finger('pointerdown',x);
    for(let i=0;i<5*hz;i++){
      finger('pointermove',x-scale*(.8+.43*Math.sin(4*i/hz))+2*Math.sin(i*1.1));
      g.play(1/hz,hz);
      yaw.push(projected(1/hz));hands.push(g.steer.wheel);
    }
    // Exclude the initial grab. A disconnected column would also have
    // low acceleration, so require a full response in both directions.
    function rms(samples){
      const error=samples.slice(hz).map((v,i)=>v-2*samples[i+hz-1]+samples[i+hz-2]);
      return Math.sqrt(error.reduce((sum,n)=>sum+n*n,0)/error.length)*hz*hz;
    }
    assert(Math.max(...hands)>.55 && Math.min(...hands)<-.36);
    assert(rms(yaw)<.95 && rms(hands)<16,hz+' Hz acceleration');
  }
});

test('compact advanced driving controls fit thumb targets without crossing into boost',()=>{
  for(const width of [320,360,375,390,412,430,440,452,468,568]){
    const g=game({unlocked:true,width,height:width===568?320:800});
    g.placeButtons();
    const row=['Rally','Garage','Pit stop','Radio stations','Take postcard','Cockpit view','Full screen','Boost'].map(g.button);
    const boxes=row.map(b=>b.padBox);
    for(const [i,a] of boxes.entries()){
      assert.ok(a.w>=44&&a.h>=44,width+' '+row[i].title+' '+a.w);
      for(const b of boxes.slice(i+1))
        assert.ok(Math.abs(a.cx-b.cx)*2+.01>=a.w+b.w||Math.abs(a.cy-b.cy)*2+.01>=a.h+b.h,width+' overlap');
    }
  }
});

test('long radio titles clear the fuel warning and stacked camera controls',()=>{
  for(const [width,height] of [[320,568],[360,800],[390,844],[568,320],[768,1024],[1280,720]]){
    const g=game({unlocked:true,width,height});
    g.Trip.data.fuel=0;g.placeButtons();
    const [pit,seat]=['Pit stop','Cockpit view'].map(g.button).map(b=>b.padBox);
    const {x,y,w,h}=vm.runInContext('songBox(homeBoxes(),17)',g.window);
    assert(y+h<=pit.cy-pit.h/2-24);
    assert(x>=0&&w>=176);
    if(seat.cy<pit.cy)assert(x+w<=seat.cx-seat.w/2-4);
  }
});
