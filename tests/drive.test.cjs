'use strict';

const test = require('node:test');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {game, near} = require('./fixtures/game.cjs');

for (const [width, height] of [[390, 844], [844, 390], [1280, 720]]) {
  test(width + 'x' + height + ': drag the car, bound the turn and coast back to center', () => {
    const {view, steer, play, camera} = game({width, height});
    const {focusX, focusY} = camera();
    const move = (event, x) => view.emit(event, {
      pointerId: 2, button: 0, clientX: x * width, clientY: focusY * height
    });
    move('pointerdown', focusX);
    move('pointermove', focusX + .4);
    play(.2);
    assert.ok(steer.held && steer.wheel > .4 && steer.heading > .05);
    play(.9);
    assert.ok(steer.x > 1.8 && steer.x <= 3.21);
    move('pointerup', focusX + .4);
    const previous = steer.x;
    play(.8);
    assert.ok(!steer.held && steer.x < previous && steer.x > 0);
    play(5);
    near(steer.x, 0);
    near(steer.wheel, 0);
  });
}

test('menus and background tabs clear held controls and cannot steer', () => {
  const {window, Pit, steer, play, hide, switchMenu} = game({unlocked:true});
  const turn = () => window.emit('keydown', {key: 'l'});
  turn();
  play(.5);
  assert.ok(steer.x > .5);
  Pit.open();
  play(.1);
  turn();
  assert.equal(steer.keys, 0);
  switchMenu('home');
  turn();
  hide(true);
  turn();
  assert.equal(steer.keys, 0);
  hide(false);
  play(5);
  near(steer.x, 0);
});

for (const reversed of [false, true]) {
  test('six challenges in ' + (reversed ? 'chase' : 'front') + ' view give six prizes and two kits', () => {
    const tab = game({unlocked:true});
    const {Service, Trip, look, play, window} = tab;
    const kinds = new Set();
    const outward = reversed ? 'j' : 'l';
    const inward = reversed ? 'l' : 'j';
    const down = key => window.emit('keydown', {key});
    const up = key => window.emit('keyup', {key});
    look.yaw = reversed ? Math.PI : 0;
    for (let i = 1; i <= 6; i++) {
      Service.tick(Service.state.next);
      const event = Service.event();
      kinds.add(event.kind);
      tab.placeButtons();
      if (event.kind === 'sprint') {
        tab.button('Sprint boost').emit('click');
      } else if (event.kind === 'night') {
        tab.button('Night photo').emit('click');
      } else {
        down(outward);
        if (event.kind === 'gravel' || event.kind === 'heat') {
          for (let frame = 0; frame < 90 && !event.phase; frame++) play(.05);
          assert.equal(event.phase, 1, event.kind);
          up(outward);
          if (event.kind === 'gravel') down(inward);
        }
        play(4);
        up(inward);
        up(outward);
      }
      assert.equal(event.won, true, event.kind);
      assert.ok(event.prize > 0);
      assert.equal(Trip.data.bolts, i);
      assert.equal(Service.state.kits, Math.floor(i / 3));
      const action = event.kind === 'night' ? 'photo' : event.kind === 'sprint' ? 'boost' : 'line';
      assert.equal(Service.challenge(action), false);
      play(6);
    }
    assert.deepEqual([...kinds].sort(), ['dust', 'gravel', 'heat', 'night', 'rain', 'sprint']);
    assert.equal(Service.pending(), 5);
  });
}

test('neither automatic boosts nor automatic photos collect a manual prize', () => {
  const {Service, Trip} = game({unlocked:true});
  Service.tick(15);
  assert.ok(Trip.boost(true));
  assert.equal(Service.event().won, false);
  for (let i = 0; i < 5 && Service.event().kind !== 'night'; i++) Service.tick(Service.state.next);
  assert.equal(Service.event().kind, 'night');
  assert.ok(Trip.snap(true));
  Service.tick(21);
  assert.equal(Service.event(), null);
  assert.equal(Service.state.wins, 0);
  assert.equal(Service.challenge('photo'), false);
});

test('ten landscapes blend continuously through a full automatic loop', () => {
  const {drive, play} = game({unlocked:true, data: {earned: 2000000}});
  const visited = new Set();
  for (let i = 0; i < 3600; i++) {
    const previous = drive.weights.slice();
    play(.1, 10);
    near(drive.weights.reduce((a, b) => a + b), 1);
    assert.ok(drive.weights.every((n, j) => n >= 0 && n <= 1 && Math.abs(previous[j] - n) < .04));
    if (drive.weights[drive.scene] === 1) visited.add(drive.scene);
  }
  assert.equal(visited.size, 10);
});

test('a fresh drive keeps the classic camera and first valley through every input path', () => {
  const {window,view,nextCamera,look,drive,Trip,camera,tourShot,zoomCamera} = game();
  camera();
  const {yaw,tilt} = look;
  Trip.data.earned = 2e6;
  assert.equal(window.nextRoad(),0);
  assert.equal(window.nextRoad(-1),0);
  assert.equal(tourShot(60),null);
  window.location = {hash:'#driver'};
  vm.runInContext('loaded=true',window);
  window.emit('hashchange');
  assert.equal(drive.cam,0);
  nextCamera(2);
  window.toggleCockpit();
  assert.equal(drive.cam,0);
  const touch = (type,id,x) => view.emit(type,{pointerId:id,button:0,clientX:x,clientY:20});
  touch('pointerdown',1,10);
  touch('pointermove',1,60);
  touch('pointerdown',2,80);
  touch('pointermove',2,240);
  touch('pointerup',2,240);
  touch('pointerup',1,60);
  window.rotateView(look,.4,.3);
  view.emit('wheel',{deltaY:240});
  near(look.yaw,yaw);
  near(look.tilt,tilt);
  near(look.zoom,1);
  near(zoomCamera(1),1);
  Trip.data.level[0]=1;
  Trip.data.jobs[0]=1;
  Trip.data.explored=1.8;
  window.emit('hashchange');
  assert.equal(drive.cam,4);
  assert.equal(window.nextRoad(),0);
  Trip.data.cup=1;
  Trip.data.explored=6;
  assert.equal(window.nextRoad(),1);
});

test('camera tour yields to manual zoom, then rejoins after a 14s idle window', () => {
  const {tourShot, zoomCamera, nextCamera, look, drive} = game({unlocked:true});
  assert.ok(tourShot(.1));
  assert.equal(zoomCamera(20), 2.3);
  assert.equal(tourShot(13), null);
  assert.ok(tourShot(1.1));
  assert.equal(look.zoom, 1);
  nextCamera(4, true);
  assert.equal(drive.cam, 4);
  assert.equal('reader' in look,false);
  assert.equal(zoomCamera(-20), .7);
  assert.equal(game({unlocked:true, reducedMotion: true}).tourShot(60), null);
});

test('new and existing drives default to music on, then remember an explicit mute', async () => {
  assert.equal(game().Radio.playing, true);
  const drive = game({data:{station:10, house:false}});
  assert.equal(drive.Radio.playing, true);
  assert.equal(drive.Radio.station, 10);
  assert.equal(drive.Radio.index, 0);
  await drive.window.toggleRadio();
  assert.equal(drive.saved().music, false);
  const next = drive.reload();
  next.hide(true);
  next.hide(false);
  next.window.emit('pointerup');
  assert.equal(next.Radio.playing, false);
  assert.equal(next.saved().music, false);
});

test('a blocked audio start can retry on input without overriding pause or mute', async () => {
  const drive = game({data:{paused:true}});
  let attempts = 0;
  drive.window.AudioContext = class {
    constructor() { attempts++; throw Error('Playback blocked'); }
  };
  drive.window.emit('pointerdown');
  assert.equal(attempts, 0);
  drive.setPause(false);
  assert.equal(attempts, 1);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(drive.Radio.playing, true);
  drive.window.emit('keydown', {key:'l'});
  assert.equal(attempts, 2);
  await drive.window.toggleRadio();
  drive.window.emit('touchend');
  assert.equal(attempts, 2);
  assert.equal(drive.Radio.playing, false);
});

test('every FM preset starts a recording and the saved dial keeps its postcard ID', () => {
  const tab = game({unlocked:true, data:{earned:3e6}});
  const {Radio, Trip} = tab;
  const featured = new Set();
  assert.equal(Trip.stations.length, 16);
  for (let i = 0; i < Trip.stations.length; i++) {
    assert.ok(Trip.tune(i));
    assert.equal(Radio.station, i);
    assert.equal(Radio.index, Radio.featured(i));
    assert.match(Radio.tracks[Radio.index].file,/^music\/[a-z0-9-]+\.mp3$/);
    featured.add(Radio.index);
  }
  assert.equal(featured.size, 10);
  const restored = tab.reload().Radio;
  assert.equal(restored.station, 15);
  assert.equal(restored.index, Radio.featured(15));
  assert.equal(restored.bpm, Radio.bpm);
});

test('tapping the car gives a short, rate-limited kick without using the charged boost', () => {
  const {view,camera,drive,Trip,play} = game({unlocked:true});
  const tap = (offset = 0, end = 'pointerup') => {
    const {focusX,focusY} = camera();
    const point = {pointerId:1,button:0,clientX:focusX*390+offset,clientY:focusY*844};
    view.emit('pointerdown',point);
    view.emit(end,point);
  };
  tap(-390);
  tap(0,'pointercancel');
  assert.equal(drive.burst,0);
  const beforeKick=Trip.data.charge;
  tap();
  near(drive.burst,2.4);
  near(Trip.data.charge,beforeKick);
  play(.7);
  assert(drive.speed>Trip.cruiseSpeed()+17);
  const duringKick=Trip.data.charge;
  near(duringKick,Math.min(100,beforeKick+.7*(Trip.recharge()+4/2.4)));
  tap();
  near(drive.burst,1.7);
  near(Trip.data.charge,duringKick);
  assert.equal(Trip.data.boost,0);
  assert.equal(Trip.data.progress[2],0);
  play(4);
  near(drive.burst,0);
  assert(drive.speed<Trip.cruiseSpeed()+11);
});

test('tapping the car can win a boost event after events unlock', () => {
  const {view,camera,Service,Trip} = game({unlocked:true});
  Service.tick(Service.state.next);
  const {focusX,focusY} = camera();
  const point = {pointerId:1,button:0,clientX:focusX*390,clientY:focusY*844};
  view.emit('pointerdown',point);
  view.emit('pointerup',point);
  assert.equal(Service.state.wins,1);
  assert.equal(Trip.data.charge,100);
  assert.equal(Trip.data.boost,0);
});

test('a five-pixel diagonal wobble counts as a tap, but dragging back does not',()=>{
  for(const [dx,expected] of [[4,2.4],[9,0]]){
    const {view,camera,drive}=game({unlocked:true});
    const {focusX,focusY}=camera();
    const p={pointerId:1,button:0,clientX:focusX*390,clientY:focusY*844};
    view.emit('pointerdown',p);
    view.emit('pointermove',{...p,clientX:p.clientX+dx,clientY:p.clientY+3});
    view.emit('pointerup',p);
    near(drive.burst,expected);
  }
});

test('valley reflection follows the eye on the water plane without moving its banks',()=>{
  const g=game({unlocked:true,reducedMotion:true});
  const river=vm.runInContext(`x=>{
    const B=new Mesh(),cam=courseCamera(lens(0,0,true));
    cam.x=x;
    roadCourse(B,new Mesh(),new Mesh(),cam);
    const samples=[],v=B.vertices;
    for(let i=0;i<B.length;i+=10)
      if(v[i+9]===3&&v[i+8]<0)samples.push([v[i],v[i+2],v[i+4]]);
    return samples
  }`,g.window);
  const a=river(0),b=river(2);
  assert.ok(a.length>0);
  assert.equal(a.length,b.length);
  a.forEach(([x,z,u],i)=>{
    near(x,b[i][0]);near(z,b[i][1]);near(u-b[i][2],2,.0001);
  });
});

test('manual boost eases into a modest wider view and respects reduced motion',()=>{
  for(const reducedMotion of [false,true]){
    const g=game({unlocked:true,reducedMotion,data:{charge:100}});
    const focal=()=>g.camera().focal,base=focal();
    assert(g.Trip.boost());
    near(focal(),base);
    g.Trip.data.boost-=1;
    if(reducedMotion)near(focal(),base);
    else assert(focal()<base*.99&&focal()>base*.97);
    g.Trip.data.boost=0;
    near(focal(),base);
  }
});

test('the valley landing stays off the road and fades with the shore',()=>{
  const g=game({unlocked:true});
  const sample=vm.runInContext(`(z,weight)=>{
    const B=new Mesh();
    B.cover=.8;
    landing(B,-1,z,weight);
    let edge=-Infinity,opacity=0;
    for(let i=0;i<B.length;i+=10){
      edge=Math.max(edge,B.vertices[i]);
      opacity=Math.max(opacity,B.vertices[i+8])
    }
    return {edge,opacity,cover:B.cover,count:B.length}
  }`,g.window);
  const full=sample(0,1);
  assert(full.count>0&&full.count<25000);
  assert(full.edge<=-6);
  near(full.cover,.8);
  near(sample(0,.5).opacity,.5);
  assert(sample(119,1).opacity<1);
  assert.equal(sample(-140,1).count,0);
  assert.equal(sample(0,0).count,0);
});

test('software rendering follows adaptive quality once and restores full detail',()=>{
  const buffers=[];
  const context={
    drawImage(){},clearRect(){},putImageData(){},getImageData(){return {data:[]}},
    createImageData(w,h){buffers.push([w,h]);return {data:new Uint8ClampedArray(w*h*4)}}
  };
  const canvas=()=>({getContext:()=>context});
  const env={document:{createElement:canvas},window:{},skyAtlas:{},resolution:1};
  vm.runInNewContext(require('node:fs').readFileSync('dist/soft.js','utf8'),env);
  const surface=canvas(),render=env.window.cpuRenderer(surface,{});
  function draw(width,height,quality){
    env.resolution=quality;
    surface.width=Math.round(width*quality);
    surface.height=Math.round(height*quality);
    const empty={length:0};
    render(Array(6).fill([0,0,0,0]),empty,empty,empty);
  }
  draw(1280,720,1);
  draw(1280,720,.65);
  draw(1280,720,.65);
  draw(1280,720,1);
  draw(320,560,.65);
  assert.deepEqual(buffers,[[640,360],[416,234],[640,360],[208,364]]);
});

test('sprint strip offers a quick burst during boost without stacking or paying twice',()=>{
  const g=game({width:320,height:568,unlocked:true});
  const {Trip:t,Service:s,drive}=g;
  t.data.boost=7;
  s.tick(15);
  g.placeButtons();
  const button=g.button('Sprint boost');
  assert(button.padBox.h>=44);
  const charge=t.data.charge;
  drive.burstCooldown=1;
  button.click();
  assert(!s.event().won);
  drive.burstCooldown=0;
  s.tick(19.8);
  button.click();
  assert(s.event().won);
  assert.equal(drive.burst,2.4);
  assert.equal(t.data.boost,7);
  assert.equal(t.data.charge,charge);
  assert.match(g.window.document.getElementById('receipt').textContent,/Sprint.*1 bolt/);
  s.tick(.3);
  g.wait(.3);
  assert.equal(s.event(),null);
  assert(s.roadResult());
  button.click();
  assert.equal(t.data.bolts,1);
  assert.equal(g.reload().Trip.data.bolts,1);
  g.wait(3.4);
  assert(!s.roadResult());
});

test('desert turbines stay clear of the road and respect reduced motion',()=>{
  for(const reducedMotion of [true,false]){
    const g=game({unlocked:true,reducedMotion});
    const sample=vm.runInContext(`(time,z,weight)=>{
      const B=new Mesh();B.cover=.8;
      turbine(B,-22,0,z,weight,time);
      return {v:B.vertices.slice(0,B.length),cover:B.cover}
    }`,g.window);
    const a=sample(0,0,1),b=sample(2,0,1);
    assert(a.v.length>0&&a.v.length<=3000);
    near(a.cover,.8);
    for(let i=0;i<a.v.length;i+=10)assert(a.v[i]<-14);
    if(reducedMotion)assert.deepEqual(a.v,b.v);
    else assert.notDeepEqual(a.v,b.v);
    assert.equal(sample(0,140,1).v.length,0);
    assert.equal(sample(0,0,0).v.length,0);
    near(sample(0,0,.5).v[8],.5);
  }
});

test('the High Desert cluster follows the road bend outside the driving lane',()=>{
  const g=game({unlocked:true});
  const offsets=vm.runInContext(`(()=>{
    drive.weights.fill(0);drive.weights[3]=1;
    const seen=[],draw=turbine;
    turbine=(B,x,y,z,...args)=>{
      const start=B.length;
      draw(B,x,y,z,...args);
      for(let k=start;k<B.length;k+=10){
        const bank=pathX(B.vertices[k+2]-m)-trackFrame(m).x;
        if(B.vertices[k]>bank-20)throw Error('turbine too close to road')
      }
      if(B.length>start)seen.push(z)
    };
    m=185;
    roadCourse(new Mesh(),new Mesh(),new Mesh(),courseCamera(lens(0,0,true)));
    return seen
  })()`,g.window);
  assert.deepEqual([...offsets],[0,-43,-86]);
});

test('cruise roads have distinct bends, matched steering and stable pace-note frequency',()=>{
  const g=game({unlocked:true});
  const sample=vm.runInContext(`i=>{
    drive.weights.fill(0);drive.weights[i]=1;drive.scene=i;
    const signature=[],step=.01;
    let notes=0,last=0,peak=0,error=0;
    for(let m=0;m<2000*Math.PI;m+=2){
      const yaw=trackFrame(m).yaw,bend=yaw-trackFrame(m+34).yaw;
      if(m%100===0){
        signature.push(Math.round(bend*1000));
        const slope=(pathX(-m+step)-pathX(-m-step))/(2*step);
        error=max(error,Math.abs(Math.tan(yaw)-slope))
      }
      peak=max(peak,Math.abs(bend));
      if(Math.abs(bend)<.012)last=0;
      if(Math.abs(bend)>.038&&Math.sign(bend)!==last){last=Math.sign(bend);notes++}
    }
    return {signature:signature.join(),notes,peak,error}
  }`,g.window);
  const roads=Array.from({length:10},(_,i)=>sample(i));
  assert.equal(new Set(roads.map(r=>r.signature)).size,10);
  for(const road of roads){
    assert.equal(road.notes,roads[0].notes);
    assert(road.peak<.104&&road.error<1e-7);
  }
});

test('cruise transitions blend lane position and tangent together',()=>{
  const g=game({unlocked:true});
  const frame=vm.runInContext(`(a,b,r)=>{
    drive.weights.fill(0);drive.weights[a]=1-r;drive.weights[b]=r;
    return trackFrame(327)
  }`,g.window);
  for(let i=0;i<10;i++){
    const j=(i+1)%10,a=frame(i,j,0),b=frame(i,j,1),mid=frame(i,j,.5);
    near(mid.x,(a.x+b.x)/2);
    near(Math.tan(mid.yaw),(Math.tan(a.yaw)+Math.tan(b.yaw))/2);
  }
});

test('late steering and photo wins keep a single accessible receipt after expiry',()=>{
  for(const kind of ['dust','rain','gravel','heat','night']){
    const g=game({unlocked:true}),s=g.Service;
    s.state.event={kind,job:-1,won:false,left:.05,duration:20,phase:0,hold:0};
    s.state.wins=2;
    const action=kind==='night'?'photo':'line';
    assert(s.challenge(action));assert(!s.challenge(action));
    s.tick(.08);g.wait(.08);
    assert.equal(s.event(),null);
    assert.match(g.window.document.getElementById('receipt').textContent,/won.*1 bolt.*1 kit/);
    assert.equal(s.roadResult().kind,kind);
    assert(!s.challenge(action));
    const back=g.reload();
    assert.equal(back.Trip.data.bolts,1);assert.equal(back.Service.state.kits,1);
    assert(!back.Service.roadResult());
    g.wait(3.6);assert(!s.roadResult());
  }
});

test('tour road edges blend from valley asphalt to dust and snow without shifting the lane',()=>{
  const g=game({unlocked:true});
  const sample=vm.runInContext(`(i,w)=>{
    drive.weights.fill(0);drive.weights[0]=1-w;drive.weights[i]+=w;
    const B=new Mesh();
    roadCourse(B,new Mesh(),new Mesh(),courseCamera(lens(0,0,true)));
    const v=B.vertices,edge=[];
    for(let n=0;n<B.length;n+=10)
      if(v[n+9]===2&&v[n+3]===0)edge.push([...v.slice(n+5,n+8)]);
    return edge[0]
  }`,g.window);
  const base=sample(0,1),red=sample(2,1),sand=sample(3,1),snow=sample(7,1);
  assert(red[0]>base[0]&&red[0]>red[2]);
  assert(sand[1]>red[1]);
  assert(snow[2]>snow[0]&&snow[2]>2);
  const mid=sample(3,.5);
  for(let i=0;i<3;i++)near(mid[i],(base[i]+sand[i])/2,.0001);
});

test('scenic skies share one projected light throughout a crossfade',()=>{
  const g=game({unlocked:true});
  const lights=vm.runInContext(`(i,j,w)=>{
    drive.weights.fill(0);
    drive.weights[i]=1-w;drive.weights[j]=w;
    const points=[];
    skybox({quad(a,b,c,d,color,uv){
      if(uv[0][0]!==1264)return;
      const index=(uv[0][1]-772)/318;
      const [u,v]=Scenic.lights[index];
      points.push(a.map((x,k)=>x+(b[k]-x)*u/767+(d[k]-x)*v/309))
    }},{x:0,eye:0,z:0,yaw:.576},{yaw:0});
    return points
  }`,g.window);
  for(const [i,j] of [[6,7],[7,8],[8,9],[9,6]]){
    const [start]=lights(i,j,0),[end]=lights(i,j,1);
    for(const w of [.1,.5,.9]){
      const points=lights(i,j,w);
      assert.equal(points.length,2);
      for(const p of points)p.forEach((x,k)=>near(x,start[k]*(1-w)+end[k]*w,.0001));
    }
  }
});

test('navigator calls match the lane in the forward-facing cockpit',()=>{
  for(const meters of [70,141,431]){
    const g=game({unlocked:true,data:{level:[1,1],charge:0}});
    const side=vm.runInContext(`m=>{
      drive.weights.fill(0);drive.weights[0]=1;drive.meters=m;
      const f=trackFrame(m);
      // Project a point ahead relative to the current tangent at yaw PI.
      const offset=-(f.cs*(pathX(-m-34)-f.x)+34*f.sn);
      Trip.tick(.01,0);
      return offset
    }`,g.window)(meters);
    assert.equal(g.Trip.pace.turn,meters===70?0:Math.sign(side),'at '+meters+' m')
  }
});

test('touring chevrons face into the bend from the outside rail',()=>{
  const g=game({unlocked:true});
  const sample=vm.runInContext(`meters=>{
    m=meters;drive.weights.fill(0);drive.weights[0]=1;
    const B=new Mesh(),signs=[],quad=B.quad;
    B.quad=function(a,b,c,d,paint,...rest){
      if(paint==='#18121b'&&Math.abs(a[2]+17)<1){
        const centre=pathX(a[2]-m)-pathX(-m);
        signs.push([Math.sign(a[0]-centre),Math.sign(a[0]-c[0])])
      }
      return quad.call(this,a,b,c,d,paint,...rest)
    };
    roadCourse(B,new Mesh(),new Mesh(),courseCamera(lens(0,0,true)));
    return signs
  }`,g.window);
  for(const [meters,turn] of [[68,0],[141,-1],[431,1]]){
    const signs=sample(meters);
    assert.equal(signs.length,turn?4:0);
    for(const [outside,tip] of signs){
      assert.equal(outside,turn);
      assert.equal(tip,turn)
    }
  }
});

test('terrain behind the eye is skipped only when the full view faces forward',()=>{
  const {window}=game();
  const limit=vm.runInContext('roadLimit',window);
  const frame={cs:1,sn:0};
  const camera=(angle,offset=0)=>({
    x:0,z:4,uni:[[Math.cos(angle),0,Math.sin(angle),offset],[0,1,0,0],
      [-Math.sin(angle),0,Math.cos(angle),4],[1,1]]
  });
  assert.equal(limit(camera(Math.PI),frame),5);
  for(const a of [0,Math.PI/2,Math.PI*.75])assert.equal(limit(camera(a),frame),Infinity);
  assert.equal(limit(camera(Math.PI*.8,.7),frame),Infinity);
  assert.equal(limit(camera(Math.PI),{cs:0,sn:1}),Infinity)
});

test('line guidance follows intended steering while scoring still needs the car and the right input',()=>{
  const g=game({unlocked:true}),s=g.steer;
  const cue=(kind,phase=0)=>vm.runInContext('lineCue(Service.gate({kind:"'+kind+'",phase:'+phase+'}),'+(kind==='heat'&&phase===1)+',steer.sign)',g.window);
  Object.assign(s,{held:true,target:2.45,x:.21});
  assert.equal(cue('dust'),'hold');
  assert.equal(cue('gravel'),'hold');
  assert.equal(cue('gravel',1),'< drag');
  s.sign=-1;
  assert.equal(cue('gravel',1),'drag >');
  s.x=2.45;
  assert.equal(cue('heat',1),'release');
  s.held=false;s.target=0;
  assert.equal(cue('heat',1),'coasting');
  assert.equal(cue('dust'),'press');
  s.keys=1;s.target=.7;
  assert.equal(cue('rain'),'hold');
  assert.equal(cue('gravel',1),'hold');
  s.target=0;s.x=.7;
  assert.equal(cue('rain'),'< drag');
});

test('aiming ahead does not advance a gate until arrival and release still loses progress',()=>{
  const g=game({unlocked:true}),s=g.steer;
  const e=g.Service.state.event={kind:'dust',job:-1,won:false,left:20,duration:20,phase:0,hold:0};
  Object.assign(s,{held:true,target:2.45,x:.21});
  g.Service.tick(.1);near(e.hold,0);
  s.x=2.45;g.Service.tick(.5);assert.ok(e.hold>0);
  const earned=e.hold;
  s.held=false;g.Service.tick(.1);
  assert.ok(e.hold<earned&&!e.won);
});

test('a free burst acknowledges once immediately and keeps its cooldown separate from full charge',()=>{
  const g=game({unlocked:true});
  g.Trip.data.charge=100;
  const run=code=>vm.runInContext(code,g.window);
  run('loaded=true;window.frames99=0;renderHUD=(now,force)=>{if(force)frames99++};quickBurst();quickBurst()');
  assert.equal(g.window.frames99,1);
  assert.equal(run('burstLabel()'),'Burst');
  g.play(2.5);
  assert.equal(run('burstLabel()'),'Tap in 2s');
  g.play(.6);
  assert.equal(run('burstLabel()'),'Tap in 1s');
  g.play(1);
  assert.equal(run('burstLabel()'),'');
  near(g.Trip.data.charge,100);
  assert.equal(g.Trip.data.boost,0);
});

test('tapping again during a free burst explains the remaining wait without restarting it',()=>{
  for(const reducedMotion of [true,false]){
    const g=game({unlocked:true,reducedMotion});
    const label=()=>vm.runInContext('burstLabel()',g.window);
    const tap=(end='pointerup')=>{
      const {focusX,focusY}=g.camera();
      const p={pointerId:1,button:0,clientX:focusX*390,clientY:focusY*844};
      g.view.emit('pointerdown',p);
      g.view.emit(end,p);
    };
    g.Trip.data.charge=100;
    tap();g.play(.7);
    tap('pointercancel');
    assert.equal(label(),'Burst');
    tap();
    assert.equal(label(),'Tap in 4s');
    near(g.drive.burst,1.7);
    near(g.drive.burstCooldown,3.3);
    g.play(1);tap();
    assert.equal(label(),'Tap in 3s');
    assert.equal(g.Trip.data.charge,100);
    assert.equal(g.Trip.data.boost,0);
    assert.equal(g.Trip.data.progress[2],0);
    g.play(2.4);
    assert.equal(label(),'');
    tap();
    assert.equal(label(),'Burst');
  }
});

test('first engine enables optional acceleration without early charge or bonus money',()=>{
  const times=[];
  for(const active of [false,true]){
    const g=game({reducedMotion:active});
    const tap=()=>vm.runInContext('quickBurst()',g.window);
    g.play(12);tap();assert.equal(g.drive.burst,0);
    assert(g.Trip.buy(0));
    assert.match(g.Trip.notice.text,/tap car/i);
    const {charge,wallet}=g.Trip.data;
    for(let i=0;i<400;i++){
      if(active&&i%41===0)tap();
      g.play(.1,60);
      if(i===6){
        assert.equal(g.drive.burst>0,active);
        near(g.Trip.data.wallet,wallet+.7*g.Trip.rate());
      }
      assert.equal(g.Trip.data.charge,charge);
      if(g.Trip.claimable(0)){times.push((i+1)/10);break}
    }
  }
  assert.equal(times.length,2);
  assert(times[0]-times[1]>1,JSON.stringify(times));
});

test('resuming a pin blends immediately to the next unlocked tour stop and keeps normal dwell',()=>{
  for(const [pin,next,full,duration] of [[1,0,false,5.4],[3,5,true,4.25],[5,4,true,4.25],[9,0,true,5.4]]){
    const g=game({unlocked:full,data:{pin,km:6.2,explored:6.2,earned:2e6,cup:1,level:[1],jobs:[1]}});
    const {drive:d,Trip:t}=g;
    assert.equal(d.scene,pin);
    g.play(33);
    assert.equal(d.scene,pin);
    assert(t.pin(-1));
    assert.equal(d.scene,next);
    assert.equal(d.duration,duration);
    near(d.weights[pin],1);
    g.play(1);
    assert(d.weights[next]>0&&d.weights[pin]>.5);
    g.play(5);
    near(d.weights[next],1);
    assert(d.auto);
    g.play(10);
    assert.equal(d.scene,next);
    assert.equal(g.reload().Trip.data.pin,-1);
  }
});

test('resuming mid-blend retains the current mix and repeats do not skip stops',()=>{
  const g=game({unlocked:true,data:{earned:2e6}});
  const {drive:d,Trip:t}=g;
  assert(t.pin(3));g.play(2);
  const weights=d.weights.slice();
  assert(t.pin(-1));
  assert.deepEqual(d.weights,weights);
  g.play(.1);
  assert(d.weights.every((v,i)=>Math.abs(v-weights[i])<.04));
  const fade=d.fade;
  assert(t.pin(-1));
  assert.equal(d.fade,fade);
  assert.equal(d.scene,5);
  g.play(360,10);
  near(d.weights.reduce((a,b)=>a+b),1);
});

test('forest transitions retain solid silhouettes alongside fading trees',()=>{
  const g=game({unlocked:true});
  const counts=vm.runInContext(`w=>{
    m=123;drive.weights.fill(0);drive.weights[1]=w;drive.weights[2]=1-w;
    const B=new Mesh();
    roadCourse(B,new Mesh(),new Mesh(),courseCamera(lens(0,0,true)));
    let solid=0,fading=0;
    for(let i=0;i<B.length;i+=10)if(B.vertices[i+9]===10){
      const a=B.vertices[i+8];
      if(a===1)solid++;else if(a>0&&a<1)fading++
    }
    return [solid,fading]
  }`,g.window);
  const [whole,partial]=counts(.5);
  assert(whole>0&&partial>0);
  assert.deepEqual(counts(.5),counts(.5));
  assert.equal(counts(1)[1],0);
  assert.equal(counts(0)[1],0);
});

test('Night City lamp supports clear the tunnel mouth before their halos brighten',()=>{
  const g=game({unlocked:true});
  const lamps=vm.runInContext(`city=>{
    drive.weights.fill(0);drive.weights[4]=city;drive.weights[5]=1-city;
    drive.portal=city===1?null:[-6,146];
    const B=new Mesh(),L=new Mesh(),poles=[],arms=[],halos=[];
    const box=B.box,halo=L.halo;
    B.box=function(x,y,z,w,h,d,c){
      if(h===6.5&&w<.2)poles.push([z,this.cover]);
      if(w===3.49&&h<.2)arms.push([z,this.cover]);
      return box.apply(this,arguments)
    };
    L.halo=function(x,y,z,r,c){
      if(r===2.48)halos.push([z,c[0]]);
      return halo.apply(this,arguments)
    };
    roadCourse(B,new Mesh(),L,courseCamera(lens(0,0,true)));
    return {poles,arms,halos}
  }`,g.window);
  const a=lamps(.35),b=lamps(1);
  assert(a.poles.length>0&&a.halos.length>0);
  assert.deepEqual(a.poles,a.arms);
  assert(a.halos.every(([z])=>a.poles.some(([v])=>v===z)));
  assert(a.poles.every(([z,cover])=>z< -6&&cover===1));
  for(const [z,r] of a.halos)near(r,b.halos.find(([v])=>v===z)[1]*.35);
});
