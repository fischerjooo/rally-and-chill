'use strict';
const $=id=>document.getElementById(id);
const view=$('view'),sky=$('sky'),skyCtx=sky.getContext('2d',{alpha:false});
const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos, max=Math.max, min=Math.min, floor=Math.floor;
const clamp=x=>max(0,min(1,x)), mix=(a,b,f)=>a+(b-a)*f, smooth=f=>clamp(f)**2*(3-2*clamp(f));
const mod=(a,b)=>a-b*floor(a/b);
const rand=n=>mod(sin(n*173.295+33.3)*39819.12,1);
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function stamp(img,x,y,w,h){const c=canvas(w,h);c.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h);return c}
const art={}, props=[], assets={source:'rally.webp',valley:'valley.webp',pano:'horizons.webp'};
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const drive={
  time:0, speed:86, distance:518.7, meters:0, pause:false, pace:0, style:reduce?0:1, timer:0, remaining:0,
  pickup:0, burst:0, burstCooldown:0, burstWait:false,
  auto:true, scene:0, age:0, from:null, fade:0, duration:0, weights:[1,0,0,0,0,0,0,0,0,0],
  places:['sunset valley','pine forest','red canyon','high desert','night city','violet tunnel','coral coast','frost pass','sakura ridge','aurora fjord'],
   cam:0, director:!reduce, cameras:['classic','orbit','chase','low','driver','cockpit']
};
const route=[0,1,2,3,5,4,6,7,8,9], lengths=[26,26,24,24,29,15,31,26,31,32];
const cameraReady=()=>Trip.career.has('camera');
function nextRoad(dir=1){
  const at=route.indexOf(drive.scene);
  for(let i=1;i<=route.length;i++){
    const scene=route[mod(at+i*dir,route.length)];
    if(Trip.career.scene(scene))return scene
  }
  return 0
}
function tunnelEdge(weight){
  const u=weight*2-1;
  return 12*u+134*u**9
}
function transition(index,duration=2.2){
  if(index===drive.scene && !drive.from){drive.age=0;return}
  const old=drive.weights[5];
  drive.portalFrom=old>0?drive.portal||[drive.scene===5?-146:-tunnelEdge(old),drive.scene===5?tunnelEdge(old):146]:[-146,-146];
  drive.from=drive.weights.slice(); drive.fade=0;drive.scene=index;drive.age=0;drive.duration=duration;
}
// Distances are measured across the tarmac from the normal cruising line.
// The front wheels turn into a correction before the body takes its set.
const steer={x:0,v:0,heading:0,lean:0,wheel:0,target:0,held:false,pad:false,keys:0,sign:1,coast:0};
const laneLimit=x=>max(-.69,min(3.21,x));
const driving=()=>!drive.pause&&!document.hidden&&(typeof menu==='undefined'||menu==='home');
function releaseCar(flick=false){
  // Carry a quick swipe through at least one display frame on slow screens.
  if(flick&&steer.held)steer.coast=.09;
  else steer.target=steer.coast=0;
  steer.held=steer.pad=false;steer.keys=0
}
function steerPad(axis){
  if(!axis||!driving()){
    if(steer.pad)releaseCar();
    return
  }
  if(steer.keys||pointer||steer.held&&!steer.pad)return;
  if(!steer.pad){
    interruptShot(true);steer.sign=cos(look.yaw)<0?-1:1;
    steer.held=steer.pad=true;steer.coast=0
  }
  const pull=axis*steer.sign;
  steer.target=pull*(pull<0?.69:3.21)
}
function quickBurst(){
  if(!driving()||(!Trip.data.level[0]&&!Trip.career.has('boost'))||drive.burstCooldown>0)return;
  drive.burstWait=false;drive.burst=2.4;drive.burstCooldown=4;
  if(Trip.career.has('boost'))Service.challenge('boost');
  // Acknowledge the tap before the next scene draw, even in reduced motion.
  if(loaded)renderHUD(performance.now(),true)
}
function advanceSteer(dt){
  if((steer.keys||steer.held)&&!driving())releaseCar();
  if(!steer.x&&!steer.v&&!steer.keys&&!steer.held&&!steer.wheel&&!steer.coast)return;
  const wheel=steer.keys===1?-1:steer.keys===2?1:0;
  const active=steer.held||wheel;
  const cockpit=drive.cam===5;
  const event=wheel&&typeof Service!=='undefined'&&Service.event();
  const gate=event&&!event.won&&Service.gate(event);
  // Substeps keep the same soft return on slow phones, without overshoot.
  while(dt>1e-8){
    const h=min(dt,1/90);dt-=h;
    if(steer.coast>0){
      steer.coast=max(0,steer.coast-h);
      if(!steer.coast)steer.target=0
    }
    const pulling=active||steer.coast,rate=pulling?12:3.3,cap=pulling?3.5:1.55;
    if(wheel){
      // Give a held digital key enough fine control to ride the narrow
      // line. Releasing it still coasts back to the normal driving lane.
      const fine=gate&&steer.target>=gate[0]&&steer.target<=gate[1];
      steer.target=laneLimit(steer.target+wheel*steer.sign*(fine?.32:2.15)*h)
    }
    const error=steer.target-steer.x;
    // Inside the car a two-pixel finger wobble used to shake the whole
    // windshield. Progressively ease the last few cm of an analogue hold.
    // Release and keys still reach the exact centre and lane boundaries.
    const fine=cockpit&&steer.held?smooth(Math.abs(error)/.12):1;
    const desired=max(-cap,min(cap,error*rate*.67*fine));
    const dv=(desired-steer.v)*(1-Math.exp(-h*rate*(cockpit&&pulling?2.55:1.65)));
    steer.v+=dv;
    if(Math.abs(error)<Math.abs(steer.v*h)&&steer.v*error>=0){
      steer.v=0;steer.x=steer.target
    }else steer.x=laneLimit(steer.x+steer.v*h);
    // The cockpit column follows lateral travel. Differentiating a touch
    // target made the driver's hands countersteer on every input sample.
    const turn=Math.tanh(cockpit?.33*steer.v:.055*dv/h+.17*steer.v);
    const yaw=cockpit?.072*Math.tanh(steer.v/3.2):.135*Math.tanh(steer.v/1.94);
    if(cockpit)Cockpit.follow(yaw,turn,h);
    else{
      steer.heading=mix(steer.heading,yaw,1-Math.exp(-h*9));
      steer.wheel=mix(steer.wheel,turn,1-Math.exp(-h*14))
    }
    steer.lean=mix(steer.lean,.039*turn,1-Math.exp(-h*8));
  }
  if(!active&&Math.abs(steer.x)+Math.abs(steer.v)+Math.abs(steer.wheel)+Math.abs(steer.heading)<.00025){
    steer.x=steer.v=steer.wheel=steer.heading=steer.lean=0
  }
}
function nextTourStop(){
  const next=nextRoad();
  transition(next,next===5||drive.scene===5?4.25:5.4)
}
function advance(dt){
  if(Rally.state?.paused)return;
  const d=drive;
  if(d.timer>0 && (d.remaining-=dt)<=0){d.remaining=d.timer=0;if(Rally.running())Rally.pause();setPause(true);return}
  if(Rally.running()){Rally.advance(dt);return}
  d.time+=dt;
  advanceSteer(dt);
  const t=d.time;
  const burstTime=min(dt,d.burst);
  d.burst=max(0,d.burst-dt);d.burstCooldown=max(0,d.burstCooldown-dt);
  const kick=24*smooth(d.burst/.9);
  d.speed=mix(d.speed,Trip.cruiseSpeed()+kick+(Trip.data.boost>0?16:0)+sin(t*.29)*3+sin(t*.152)*4-sin(t*.82)*.8-d.weights[1]*6-d.weights[5]*3,1-Math.exp(-dt*(kick?3.5:d.pickup>0?5:1.6)));
  d.pickup=max(0,d.pickup-dt);
  d.distance+=d.speed*dt/3600;
  Trip.tick(dt,d.speed*dt/3600,burstTime);
  d.meters+=d.speed*dt*(reduce?.055:.115);
  if(d.from){
    const amt=smooth((d.fade+=dt)/d.duration);
    d.weights=d.from.map((v,i)=>mix(v,+(d.scene===i),amt));
    if(d.weights[5]>0){
      const u=(146+tunnelEdge(amt))/292;
      d.portal=[mix(d.portalFrom[0],d.scene===5?-146:146,u),mix(d.portalFrom[1],146,u)]
    }else d.portal=null;
    if(amt===1)d.from=null;
  }else if(d.auto && (d.age+=dt)>lengths[d.scene])nextTourStop();
  Radio.setDrive(d.speed,d.weights[5])
}
let resolution=1,framesObserved=0,frameWindow=0;
function resize(buffersOnly=false){
  const width=max(1,innerWidth),height=max(1,innerHeight);
  const sampling=resolution*min(1.7,devicePixelRatio||1,Math.sqrt(956000/(width*height)),1824/max(width,height));
  view.width=sky.width=Math.round(width*sampling);
  view.height=sky.height=Math.round(height*sampling);
  // Adaptive resolution changes must leave captured fingers and tools intact.
  if(!buffersOnly)layoutHUD();
  skyStamp=-Infinity;
}
let render3D,carModel,atlas;
function fitCar(paint=false){
  if(!loaded||!carModel)return;
  if(paint){
    paintLivery(atlas.getContext('2d'));
    if(render3D.repaint)render3D.repaint();
    else if(render3D.name==='render')render3D=cpuRenderer(view,atlas)
  }
  carModel=buildCelica();asleep=false
}
let last=0,loaded=false,t=0,m=0;
let skyStamp=-Infinity;
const solidBatch=new Mesh(164000),windowsBatch=new Mesh(3000),lampsBatch=new Mesh(3900);
function buildAtlas(){
  const map=canvas(2048,2048),ctx=map.getContext('2d');
  ctx.drawImage(art.pano,5,367,227,169,0,0,742,630);
  ctx.drawImage(art.pano,974,366,273,201,760,0,742,630);
  paintLivery(ctx);
  Cockpit.dials(ctx);
  // Individual lit window bays are baked once into the high-rise facade atlas.
  ctx.fillStyle='#211c34';ctx.fillRect(1779,1156,269,840);
  for(let i=0;i<42;i++)for(let j=0;j<30;j++){
    ctx.fillStyle=rand(i*81+j+472)>.63?['#cf897b','#8e82aa','#b7ab8a','#8976b3'][i%4]:'#363251';
    ctx.fillRect(1782+j*8.83,1162+i*19.7,5.5,9.4)
  }
  // A tileable aggregate sample with both fine grain and larger asphalt patches.
  const data=ctx.createImageData(512,512);
  const values=new Float32Array(512*512);
  let seed=34176;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
  for(let j=0;j<7;j++){
    const n=512>>j,k=1<<j,strength=[18,13,9,10,9,8,7][j];
    const grain=Float32Array.from({length:n*n},()=>r()*strength);
    for(let y=0;y<512;y++){
      let row=(y>>j)*n,row2=(row+n)%(n*n),v=y%k/k;
      for(let x=0;x<512;x++){
        let ix=x>>j,ix1=(ix+1)%n,u=x%k/k;
        values[y*512+x]+=mix(mix(grain[row+ix],grain[row+ix1],u),mix(grain[row2+ix],grain[row2+ix1],u),v)
      }
    }
  }
  for(let i=0;i<values.length;i++){
    let g=values[i];
    data.data.set([78+g,66+g,65+g,255],i*4)
  }
  ctx.putImageData(data,1536,0);
  // A seamless, coarse second noise octave gives earth and foliage a
  // blocky, dappled grain that's stable as the camera moves.
  const earth=ctx.createImageData(256,256);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    let g=124;
    for(const period of [1,4,8,16,32,64]){
      const ix=x/period,iy=y/period,n=256/period,fx=ix%1,fy=iy%1;
      const sample=(i,j)=>values[((floor(ix)+i)%n)*2+((floor(iy)+j)%n)*1024];
      g+=mix(mix(sample(0,0),sample(1,0),fx),mix(sample(0,1),sample(1,1),fx),fy)*1.62;
    }
    earth.data.set([g,g,g,255],(256*y+x)*4)
  }
  ctx.putImageData(earth,32,1456);
  buildSkies(ctx);
  return map
}
const look={yaw:.576,tilt:0,height:1.61,distance:7.2,classic:1,orbit:0,close:0,previous:0,reader:false,occupant:0,
  zoom:1,magnification:1,scale:1,pan:0,rise:.484};
let pointer=null,manualUntil=-1,didDrag=false,drawer=0;
// A continuous tracking shot, keyed in seconds, radians and metres. Camera
// height and pitch clear the rails, signs, gate supports and tunnel ceiling.
// Columns: time, azimuth, pitch, target height, lens, classic framing, pan, rise.
const trackShots=[
  [ 0, .576,  0,    1.543,1,   1,   0,.484],
  [ 6, .602,  .006, 1.55, 1,   1,   0,.484],
  // road-level leading shot
  [14, .205, -.029, 1.01, 1.05,0, -38,.506],
  [19, .40,   .008, 1.22, 1.09,0,  16,.483],
  [27,1.141,  .108, 1.34, 1.03,0,  86,.47 ],
  // rolling side view
  [34,1.765,  .14,  1.27, .99, 0,  96,.475],
  // crest into chase
  [43,2.935,  .243, 1.44, .92, 0,  25,.465],
  [51,3.257,  .05,  1.23, 1.07,0, -29,.503],
  [56,3.105,  .046, 1.17, 1.10,0, -12,.494],
  // crane over rear quarter
  [65,4.015,  .345, 1.34, .96, 0, -74,.48 ],
  [72,4.746,  .216, 1.48, .98, 0,-105,.47 ],
  [80,5.595,  .139, 1.42, 1.04,0, -68,.463],
  [86,6.158, -.014, 1.09, 1.08,0, -16,.494],
  [92,6.615,  .022, 1.23, 1.04,0,  24,.487],
  [99,TAU+.576,0,   1.543,1,   1,   0,.484]
];
// Monotone cubic interpolation through each key. Matching slopes on both
// sides of a key keep the moving horizon smooth at changes of shot.
function trackingPose(time){
  const n=trackShots.length-1,sec=mod(time,trackShots[n][0]);
  let i=0;
  while(i+1<n&&sec>trackShots[i+1][0])i++;
  const a=trackShots[i],b=trackShots[i+1],span=b[0]-a[0],u=(sec-a[0])/span;
  const slope=(j,k)=>{
    if(!j||j===n)return 0;
    const p=trackShots[j-1],q=trackShots[j],r=trackShots[j+1];
    const l=(q[k]-p[k])/(q[0]-p[0]),h=(r[k]-q[k])/(r[0]-q[0]);
    return l*h>0?2*l*h/(l+h):0
  };
  const at=k=>mix(a[k],b[k],smooth(u))+
    span*u*(1-u)*((1-u)*slope(i,k)-u*slope(i+1,k));
  return {yaw:at(1),tilt:at(2),height:at(3),scale:at(4),classic:at(5),pan:at(6),rise:at(7),
    mode:sec<8||sec>=93?0:sec<20||sec>83?3:sec>40&&sec<59?2:1}
}
const film={time:0,idle:0,playing:false,hold:false,rotate:false,join:0,change:1.55,parkedAt:null};
const wraps=a=>Math.atan2(sin(a),cos(a));
const touches=new Map();
let pinch=null;
function ignoreTap(){const skip=didDrag;didDrag=false;return skip}
function interruptShot(hold=film.playing||film.hold){
  film.playing=false;film.idle=drive.cam===5?30:14;film.hold=hold&&cameraReady();
  look.orbit=look.yaw;
  asleep=false
}
function setDirector(on){
  if(!cameraReady())return false;
  if(!on&&film.playing)interruptShot(true);
  drive.director=!!on;
  if(on){film.idle=0;film.playing=false}
  asleep=false;return drive.director
}
function clearCameraGesture(){pointer=null;pinch=null;touches.clear();releaseCar()}
let exterior=null;
function toggleCockpit(){
  if(!cameraReady())return;
  if(drive.cam===5&&exterior){
    // V returns to the original inspection angle, including the navigator.
    const {index,pose}=exterior;
    nextCamera(index,pose.reader);
    Object.assign(look,pose)
  }else nextCamera(drive.cam===5?0:5);
  updateMenu()
}
function nextCamera(index=(drive.cam+1)%drive.cameras.length,reader=false){
  if(index!==0&&!cameraReady())return;
  if(index===5)Cockpit.center();
  if((drive.cam===5)!==(index===5)){
    // Cut through a short exposure dip. Interpolating through the shell
    // would send the lens straight through the driver's face.
    exterior=index===5?{index:drive.cam,pose:{...look}}:null;
    look.yaw=Math.PI;look.close=0;look.magnification=1;
    if(!reduce)view.animate?.([{opacity:.18},{opacity:1}],{duration:285,easing:'ease-out'});
  }
  if(index===4){
    if(drive.cam!==4)look.previous=drive.cam;
    look.reader=reader&&Trip.data.level[1]>0
  }
  drive.cam=index;look.zoom=1;film.rotate=false;film.change=0;interruptShot(false);
  manualUntil=-1;clearCameraGesture();skyStamp=-Infinity
}
function setMagnification(amount){
  if(!cameraReady()||!Number.isFinite(amount))return;
  // Stop a tour where the gesture began, but let a manually selected
  // camera finish moving into position even when immediately zoomed.
  interruptShot();
  look.zoom=max(.7,min(2.3,amount));
  if(film.hold)manualUntil=performance.now()+800;
  if(drive.pause||reduce)look.magnification=look.zoom
}
function zoomCamera(step){
  setMagnification(step?look.zoom*Math.pow(1.16,step):1);
  return look.zoom
}
// Pick against the exposed body and cabin in the last rendered camera.
// The same ray works in portrait, chase, orbit and magnified views.
let lastView=null;
const tapRadius=8;
function onCar(px,py){
  if(!lastView||look.close>.15||drive.cam===4||!driving())return false;
  if(drive.cam===5)return true;
  const {W,H,cx,cy,focal,uni,x,z,eye}=lastView;
  const dx=(px*W/innerWidth-cx)/focal,dy=(cy-py*H/innerHeight)/focal;
  const start=[x-.034*sin(.039*uni[3][3]),eye-uni[5][3],z];
  const delta=[0,1,2].map(i=>uni[2][i]+dx*uni[0][i]+dy*uni[1][i]);
  function box(lo,hi){
    let a=0,b=Infinity;
    for(let i=0;i<3;i++){
      const u=start[i],d=delta[i];
      if(Math.abs(d)<1e-8){
        if(u<lo[i]||u>hi[i])return false
      }else{
        const l=(lo[i]-u)/d,r=(hi[i]-u)/d;
        a=max(a,min(l,r));b=min(b,max(l,r));
        if(a>b)return false
      }
    }
    return true
  }
  return box([-.93,0,-2.24],[.93,.84,2.24])||box([-.78,.8,-.81],[.78,1.43,1.43])
}
// Normalized pointer displacement and right-stick travel share limits.
function rotateView(base,dx,dy){
  if(!cameraReady())return;
  if(drive.cam===4){
    const side=look.reader?-1:1;
    look.yaw=side*max(.615,min(1.46,side*(wraps(base.yaw)+dx*1.25)));
    look.tilt=max(-.035,min(.073,base.tilt-dy*.22))
  }else{
    film.rotate=true;look.yaw=base.yaw+dx*TAU/max(460/innerWidth,1.12);
    look.tilt=max(-.05,min(.47,base.tilt-dy*.72))
  }
  look.orbit=look.yaw;manualUntil=performance.now()+800
}
function setupOrbit(){
  window.addEventListener('blur',clearCameraGesture);
  const direction=()=>cos(look.yaw)<0?-1:1;
  const keyBit=e=>e.key==='j'||e.key==='J'?1:e.key==='l'||e.key==='L'?2:0;
  window.addEventListener('keydown',e=>{
    const bit=keyBit(e);
    if(!bit||!driving()||e.ctrlKey||e.altKey||e.metaKey||pointer||e.repeat)return;
    if(!steer.keys){
      interruptShot(true);steer.coast=0;steer.target=steer.x;steer.sign=direction()
    }
    steer.keys|=bit;e.preventDefault()
  });
  window.addEventListener('keyup',e=>{
    const bit=keyBit(e);
    if(steer.keys&bit){
      steer.keys&=~bit;if(!steer.keys)releaseCar();
      film.idle=drive.cam===5?30:14
    }
  });
  const span=()=>{
    const [a,b]=touches.values();
    return max(5,Math.hypot(a.x-b.x,a.y-b.y))
  };
  const anchor=p=>({id:p.id,x:p.x,y:p.y,yaw:look.yaw,tilt:look.tilt});
  view.addEventListener('pointerdown',e=>{
    if(typeof menu!=='undefined'&&menu!=='home')return;
    if(e.button!==0||touches.size>=2||(e.isPrimary===false&&!touches.size)||touches.size&&!cameraReady())return;
    const p={id:e.pointerId,x:e.clientX,y:e.clientY};
    touches.set(p.id,p);
    view.setPointerCapture?.(p.id);
    releaseCar();
    if(touches.size===1){
      pointer=anchor(p);didDrag=false;
      if(onCar(p.x,p.y)){
        pointer.car=steer.x;
        pointer.start=performance.now();
        pointer.sign=direction();
        pointer.scale=drive.cam===5?min(innerWidth*.142,130):min(innerWidth*.142,lastView.focal/lastView.uni[2][3]*innerWidth/lastView.W*.72);
        pointer.side=drive.cam===5?0:sin(look.yaw)*smooth(1-Math.abs(cos(look.yaw))/.6)
      }
    }else{
      pinch={span:span(),zoom:look.zoom};
      didDrag=true;interruptShot()
    }
  });
  view.addEventListener('pointermove',e=>{
    const p=touches.get(e.pointerId);
    if(!pointer&&view.style&&e.pointerType==='mouse'){
      view.style.cursor=onCar(e.clientX,e.clientY)?'ew-resize':'';
    }
    if(!pointer||!p)return;
    p.x=e.clientX;p.y=e.clientY;
    if(pinch){
      setMagnification(pinch.zoom*span()/pinch.span);return
    }
    const dx=p.x-pointer.x,dy=p.y-pointer.y;
    if(!didDrag&&Math.hypot(dx,dy)<(pointer.car===undefined?5:tapRadius))return;
    if(pointer.car===undefined&&!cameraReady())return;
    didDrag=true;interruptShot(true);
    if(drive.cam===5&&pointer.y<innerHeight*.30){Cockpit.glance(dx/innerWidth,dy/innerHeight);return}
    if(pointer.car!==undefined){
      steer.held=true;steer.sign=pointer.sign;
      steer.target=laneLimit(pointer.car+(dx*pointer.sign+dy*pointer.side*.84)/pointer.scale);
      manualUntil=performance.now()+800;
      return
    }
    if(drive.cam===5)return;
    rotateView(pointer,dx/innerWidth,dy/innerHeight)
  });
  function release(e,flick=false){
    if(!touches.delete(e.pointerId))return;
    // A quick tap gives a free burst of speed, separate from the charged
    // boost. No spent energy, additional CR multiplier or automatic prize.
    if(flick&&pointer?.car!==undefined&&pointer.id===e.pointerId&&!didDrag&&driving()&&
       (drive.cam!==5||pointer.y>innerHeight*.61)&&!hidden&&!screenMode&&performance.now()-pointer.start<450&&
       Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<tapRadius){
      // A second car tap asks when the next burst is available.
      if(drive.burst>0&&!drive.burstWait){drive.burstWait=true;dirty=true}
      else quickBurst()
    }
    releaseCar(flick);
    pinch=null;pointer=touches.size?anchor(touches.values().next().value):null;
    if(didDrag){
      film.idle=drive.cam===5?30:14;if(film.hold)manualUntil=performance.now()+800
    }
  }
  view.addEventListener('pointerup',e=>release(e,true));
  for(const name of ['pointercancel','lostpointercapture'])view.addEventListener(name,release);
  view.addEventListener('wheel',e=>{
    if(!e.deltaY||e.metaKey||typeof menu!=='undefined'&&menu!=='home')return;
    e.preventDefault();
    const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
    setMagnification(look.zoom*Math.exp(max(-.29,min(.29,-dy*(e.ctrlKey?.009:.0016)))))
  },{passive:false})
}
function tourShot(dt){
  const parked=drive.pause||document.hidden||pointer||steer.keys||steer.held||film.parkedAt!==null;
  if(!drive.director||!cameraReady())return null;
  if(!parked&&dt>0){
    film.idle=max(0,film.idle-dt);
    if(!film.idle){
      if(drive.cam===5){
        nextCamera(2);film.idle=0;updateMenu()
      }
      if(!film.playing){
        // Rejoin a nearby point on the moving rail after an inspection.
        // Pull out of a window view before panning back across the road.
        let best=Infinity;
        for(const [time,yaw,tilt] of trackShots){
          const cost=Math.abs(wraps(look.yaw-yaw))+Math.abs(look.tilt-tilt)*.6;
          if(cost<best){film.time=time;best=cost}
        }
        film.playing=true;film.hold=film.rotate=false;film.join=0;
        look.zoom=1;manualUntil=-1
      }
      film.time+=dt;film.join+=dt
    }
  }
  if(!film.playing)return null;
  const shot=trackingPose(film.time);
  drive.cam=shot.mode;
  return shot
}
// Plan-view outline including the bumper corners, wing, exhaust and mirrors.
const carOutline=[[.58,2.26,1.31],[.84,2.16,1.31],[.91,1.72,.87],[1,-.55,.97],
  [.92,-1.65,.78],[.81,-2.08,.77],[.71,-2.24,.75],[.17,-2.28,.78]];
// Orbit the live car in the space beside the parts list. Do not write to
// the driver's camera, director clock, manual zoom or cockpit controls.
let inspectAngle=null,seatFocus=0;
function inspectCar(L,dt,instant){
  const part=Book.part(),goal=[.53,-.82,-.24,.32,1.22,2.4,2.61,2.09,1.41,.91][part];
  const direct=instant||reduce||drive.pause||inspectAngle===null;
  inspectAngle=direct?goal:inspectAngle+wraps(goal-inspectAngle)*(1-Math.exp(-dt*5.4));
  const yaw=inspectAngle+(reduce?0:.048*sin(t*.71)),s=sin(yaw),c=cos(yaw);
  const W=view.width,H=view.height,ratio=W/H,landscape=smooth((ratio-.82)/.93);
  const fw=L.portrait?W:W*(hudBounds.left+k*L.x)/innerWidth;
  const fh=L.portrait?H*(hudBounds.top+k*L.y)/innerHeight:H;
  // Frame the actual passenger seat inside the Garage only.
  seatFocus=mix(seatFocus,+(part===1),direct?1:1-Math.exp(-dt*5));
  const focus=smooth(seatFocus);
  const radius=7.1,tilt=mix(.186-.089*Math.abs(s)+.087*max(0,-s),.046,focus),ct=cos(tilt),st=sin(tilt);
  const size=min(fw/(4+1.12*Math.abs(s)),fh/2.95);
  const scale=mix(size,min(fw/1.52,fh/1.22),focus),focal=scale*radius;
  const cx=fw*.5+scale*mix(.285*sin(2*yaw),.435*c-.314*s,focus);
  const cy=fh*.45+scale*.216*focus;
  const lift=carModel?.lift||0,night=drive.weights[4]+drive.weights[5]+.89*drive.weights[9];
  const uni=[[c,0,s,2*cx/W-1],[-s*st,ct,c*st,1-2*cy/H],[-s*ct,-st,c*ct,radius],[2*focal/W,2*focal/H,.89,m],
    [night,drive.weights[5],drive.weights[1],0],[t,reduce?0:drive.style,0,lift]];
  return {uni,unit:H/864,W,H,cx,cy,focal,ratio,landscape,ct,st,yaw,
    x:s*ct*radius,z:-c*ct*radius,eye:.89+st*radius,focusX:fw*.5/W,focusY:fh*.5/H}
}
function lens(dt,now,instant=false){
  const panel=typeof Book!=='undefined'&&menu==='book'&&Book.tab()===0&&Book.layout();
  if(panel&&!panel.flat)return inspectCar(panel,dt,instant);
  inspectAngle=null;
  if(Rally.running())return drive.cam===5?Cockpit.lens(dt,instant):Rally.chase();
  const inMenu=typeof menu!=='undefined'&&menu!=='home';
  film.parkedAt=inMenu?(film.parkedAt??t):null;
  const shot=tourShot(dt),mode=drive.cam,phase=film.parkedAt??t;
  if(mode===5)return Cockpit.lens(dt,instant);
  const swing=reduce?.25:1,cruise=sin(phase*.193)*.014+sin(phase*.093)*.011;
  const hold=!shot&&(film.hold||(pointer&&didDrag&&!pinch)||now<manualUntil)&&cameraReady();
  if(!shot&&!hold&&mode===1&&!inMenu&&!pointer&&!drive.pause)look.orbit+=dt*.144*swing;
  const windowAngle=(look.reader?-.94:.856)+swing*(.112*sin(.24*phase)+.071*sin(.112*phase));
  const goal=shot?shot.yaw:hold?look.yaw:[.576+cruise*swing,look.orbit,Math.PI+.14*sin(phase*.15)*swing,.98+.15*sin(phase*.15)*swing,windowAngle][mode];
  const direct=instant||drive.pause||reduce&&!shot;
  let approach=drive.pause&&shot&&!instant?0:direct?1:1-Math.exp(-dt*(shot?mix(.8,2.4,smooth(film.join/2.5)):2.35));
  if(direct||shot||hold)film.change=1.55;
  if(film.change<1.55){
    // Ease both ends of a manual camera change, even for a 180° cut.
    // Apply just the remaining fraction since the preceding frame.
    const from=smooth(film.change/1.55);
    film.change+=dt;
    approach=from>.99999?1:(smooth(film.change/1.55)-from)/(1-from)
  }
  look.yaw+=wraps(goal-look.yaw)*approach;
  if(!hold)look.tilt=mix(look.tilt,shot?shot.tilt:[0,.109+.063*sin(phase*.22),.115,.002,0][mode],approach);
  const keep=hold&&film.hold&&!film.rotate;
  if(!keep){
    const targetHeight=shot?shot.height:film.rotate?1.32:[1.543,1.34,1.26,.981,1.383][mode];
    look.height=mix(look.height,targetHeight,approach);
    look.distance=mix(look.distance,shot?7.2:[7.2,7.53,7.87,6.53,4.1][mode],approach);
    look.classic=mix(look.classic,shot?shot.classic:+(mode===0&&!hold),approach);
    look.scale=mix(look.scale,shot?shot.scale:1,approach);
    look.pan=mix(look.pan,shot?shot.pan:0,approach);
    look.rise=mix(look.rise,shot?shot.rise:mode===2?.448:.484,approach)
  }
  // Cross the windscreen between seats instead of snapping across the cabin.
  look.occupant=mix(look.occupant,+look.reader,look.close?approach:1);
  const zoomStep=direct||reduce?1:dt/1.65;
  look.close=clamp(look.close+(mode===4?zoomStep:-zoomStep));
  look.magnification=mix(look.magnification,look.zoom,direct||reduce?1:1-Math.exp(-dt*(shot?1.5:12)));
  const W=view.width,H=view.height,ratio=W/H;
  const landscape=smooth((ratio-.82)/.93);
  const unit=min(W/(992+landscape*183),H/864);
  const xpan=mix(20,-170,landscape)*look.classic+look.pan*landscape;
  const rise=mix(.452,.469,landscape)*look.classic+look.rise*(1-look.classic);
  let cx=.5*W+unit*xpan,cy=H*(rise-.062*look.classic*smooth((ratio-1.23)/.44)*(1-smooth((innerHeight-470)/342)));
  const radius=look.distance;
  const bearing=look.yaw-.03*look.classic-.56*Math.atan(steer.sign*steer.x*.72/radius)*(1-look.close);
  const yaw=bearing-steer.heading,s=sin(yaw),c=cos(yaw);
  // Lift a low orbit above roadside markers, with no distance or lens change.
  const sideX=sin(bearing)*radius-trackShift(),clearance=sideX<0?1.7:1.28;
  const guard=smooth((Math.abs(sideX)-2.38)/1.14)*(1-smooth(look.close));
  const tilt=mix(look.tilt,max(look.tilt,(clearance-look.height)/radius),guard);
  const ct=cos(tilt),st=sin(tilt);
  cy-=H*(.166*smooth((tilt-.042)/.37)+.067*look.classic*smooth(tilt/.19));
  const bob=.034*sin(.039*m);
  const classicFit=mix(.923,1,smooth((ratio-1.37)/.34));
  const freeFit=mix(.944,1,smooth((ratio-.96)/.36));
  let focal=unit*radius*mix(178*freeFit,198.61*classicFit,look.classic)*look.scale;
  if(!reduce){
    const boost=Trip.data.boost;
    const push=.022*smooth(((Trip.notice.launch||0)-boost)/.65)*smooth(boost/1.5);
    const tap=.045*smooth((2.4-drive.burst)/.25)*smooth(drive.burst/1.3);
    focal*=1-max(push,tap)
  }
  // Follow the seat in camera space. Blend position and magnification about
  // that same point, keeping the driver visible throughout the lens change.
  const close=smooth(look.close);
  const roll=.0035*sin(t*.87)+.0012*sin(4*t)+steer.lean,lift=(carModel?.lift||0)+.003*sin(t*4.8)+.0014*sin(13*t);
  let seatX=.5,seatY=.5;
  if(close>0){
    const side=mix(.455,-.435,look.occupant),transfer=4*look.occupant*(1-look.occupant);
    const x=bob+side*cos(roll)-.606*sin(roll),z=mix(.352,.314,look.occupant),y=.5+.606*cos(roll)+side*sin(roll)+lift-look.height;
    const dz=c*z-s*x,depth=radius+ct*dz-st*y;
    const dx=(c*x+s*z)/depth,dy=-(st*dz+ct*y)/depth;
    const ax=mix(cx+dx*focal,W*(.518+.068*landscape),close);
    const ay=mix(cy+dy*focal,H*(.492-.018*landscape),close);
    seatX=ax/W;seatY=ay/H;
    const zoom=depth*min(H/(.84+.16*transfer),W/(.644+.79*transfer));
    focal*=Math.pow(zoom/focal,close);
    cx=ax-dx*focal;cy=ay-dy*focal;
  }
  const jitter=reduce?0:drive.style;
  const night=drive.weights[4]+drive.weights[5]+.89*(drive.weights[9]||0);
  const inGarage=typeof Book!=='undefined'&&typeof menu!=='undefined'&&menu==='book';
  drawer=mix(drawer,+inGarage,instant||drive.pause||reduce?1:1-Math.exp(-dt*12));
  if(Math.abs(drawer-Number(inGarage))<.001)drawer=+inGarage;
  if(drawer>0){
    const L=Book.layout();
    if(!L.flat){
      // Reframe once for the new viewport. The zoom stays independent
      // of the current wheel, scenery and body positions.
      const fw=L.portrait?W:W*(hudBounds.left+k*L.x)/innerWidth;
      const fh=L.portrait?H*(hudBounds.top+k*L.y)/innerHeight:H;
      seatX+=(fw/W-1)*.53*drawer;
      seatY+=(fh/H-1)*.5*drawer;
      if(close===1){
        cx+=(fw-W)*.53*drawer;cy+=(fh-H)*.5*drawer
      }else{
        const f=min(focal,fw*radius/(5.48-.78*look.classic),fh*radius/3.68);
        const focus=drawer*(1-close);
        cx=mix(cx,fw*.5+f/radius*.23*look.classic,focus)+(fw-W)*.53*drawer*close;
        cy=mix(cy,fh*.5-(look.height-.7)*f/radius,focus)+(fh-H)*.5*drawer*close;
        focal=mix(focal,f,focus)
      }
    }
  }
  // Magnify around the car or occupant in camera space. Re-centering is
  // gradual so a pinch never pushes the subject beyond the screen edge.
  const zoom=look.magnification;
  if(Math.abs(zoom-1)>.0001){
    const left=drawer>0?Book.layout():null;
    const fw=left&&!left.flat&&!left.portrait?mix(W,W*(hudBounds.left+k*left.x)/innerWidth,drawer):W;
    const fh=left&&!left.flat&&left.portrait?mix(H,H*(hudBounds.top+k*left.y)/innerHeight,drawer):H;
    const center=smooth((zoom-1)/.6);
    const anchorX=mix(cx,seatX*W,close);
    const anchorY=mix(cy+(look.height-.7)*focal/radius,seatY*H,close);
    const dx=(fw*.5-anchorX)*center,dy=(fh*.5-anchorY)*center;
    cx=anchorX+(cx-anchorX)*zoom+dx;cy=anchorY+(cy-anchorY)*zoom+dy;
    seatX=(seatX*W-anchorX)*zoom/W+(anchorX+dx)/W;
    seatY=(seatY*H-anchorY)*zoom/H+(anchorY+dy)/H;
    focal*=zoom
  }
  if(steer.x&&close<1&&drawer<1){
    // Let the car travel under the finger. As its silhouette approaches a
    // screen edge, the camera smoothly takes over the remaining travel.
    let l=W,r=0;
    for(let i=0;i<carOutline.length*2;i++){
      const [edge,z,high]=carOutline[i>>1];
      const x=bob+(i&1?edge:-edge),y=(st>0?high+lift+.043:0)-look.height;
      const px=cx+focal*(c*x+s*z)/(radius+ct*(c*z-s*x)-st*y);
      l=min(l,px);r=max(r,px)
    }
    const u=steer.sign*steer.x*focal/radius*.72;
    const span=max(0,(u<0?l:W-r)-.018*W);
    if(span>0)cx+=span*Math.tanh(u/span)*(1-close)*(1-drawer)
  }
  const uni=[[c,0,s,2*cx/W-1],[-s*st,ct,c*st,1-2*cy/H],[-s*ct,-st,c*ct,radius],[2*focal/W,2*focal/H,look.height,m],[night,drive.weights[5],drive.weights[1],0],[t,jitter,roll,lift]];
  const focusX=mix(cx/W,seatX,close);
  const focusY=mix((cy+(look.height-.7)*focal/radius)/H,seatY,close);
  return {uni,unit,W,H,cx,cy,focal,focusX,focusY,ratio,landscape,ct,st,yaw,x:s*ct*radius,z:-c*ct*radius,eye:look.height+st*radius}
}
// Use the road frame for culling and the car frame for projection. This
// keeps the horizon steady and attaches the shadow to the moving chassis.
// In first person the origin moves from the car centre to the driver's seat.
function trackShift(){return 1.49-steer.x-(drive.cam===5&&inspectAngle===null?.455:0)}
function courseCamera(cam){
  const {ct,st,uni}=cam,yaw=cam.yaw+steer.heading,cs=cos(yaw),sn=sin(yaw),radius=uni[2][3];
  return {...cam,yaw,x:sn*ct*radius-trackShift(),z:-cs*ct*radius,
    uni:[[cs,0,sn,uni[0][3]],[-sn*st,ct,cs*st,uni[1][3]],[-sn*ct,-st,cs*ct,radius],uni[3],uni[4],uni[5]]}
}
// A quiet gradient extends above the far peaks on tall displays.
function paintSky(cam,now){
  if(skyStamp!==-Infinity)return;
  skyStamp=now;
  const {W,H}=cam,g=skyCtx,grad=g.createLinearGradient(0,0,0,H);
  grad.addColorStop(0,'#0e0b15');grad.addColorStop(.24,'#211624');
  grad.addColorStop(.43,'#503442');grad.addColorStop(.5,'#182027');grad.addColorStop(1,'#0e1114');
  g.fillStyle=grad;g.fillRect(0,0,W,H);
  for(let i=0;i<Math.floor((1-cam.landscape)*93);i++){
    g.fillStyle='rgba(233,214,220,'+rand(i+4)*.69+')';g.fillRect(rand(i+6)*W,rand(i+7)*H*.333,1.3,1.3)
  }
}
// Weather shares the course depth buffer. The pass is dormant between
// encounters. The sky, valley and body change light together at dusk.
const incidentLight={
  night:[.45,.54,.88,.84], rain:[.65,.79,.99,.47],
  dust:[1.21,.93,.72,0], heat:[1.24,1.05,.82,0],
  sprint:[.97,1.02,1.11,0], gravel:[1.08,1.03,.96,0]
};
function driveWeather(cam,opaque){
  const current=typeof Service!=='undefined'&&Service.event();
  if(!current)return null;
  const {kind,duration,left}=current;
  const light=incidentLight[kind];
  if(!light)return null;
  const outdoor=1-drive.weights[5];
  const target=current.won?null:Service.gate(current);
  const lineFade=smooth(min(duration-left,left)/.48);
  let gain=smooth(min(duration-left,left)/1.94);
  if(kind==='rain'||kind==='heat'||kind==='dust')gain*=outdoor;
  const amount=gain*outdoor;
  if(amount){
    cam.uni[4][0]=mix(cam.uni[4][0],1,light[3]*amount);
    const r=mix(1,light[0],amount),g=mix(1,light[1],amount),b=mix(1,light[2],amount);
    const v=opaque.vertices;
    for(let i=5;i<opaque.length;i+=10){
      v[i]*=r;v[i+1]*=g;v[i+2]*=b
    }
  }
  return {kind,gain,target,lineFade}
}
// Anchor each chevron to the road profile in the same frame used by
// roadCourse. The two outer tips denote the edges of the steering gate.
function racingLine(event,mesh){
  const [lo,hi]=event.target,half=(hi-lo)*.5;
  const x=(lo+hi)*.5-1.49,frame=trackFrame(m);
  const a=frame.yaw-steer.heading,c=cos(a),s=sin(a);
  const x0=trackShift()*cos(steer.heading),z0=-trackShift()*sin(steer.heading);
  const inside=steer.x>=lo&&steer.x<=hi;
  const point=(side,z)=>{
    const dx=pathX(z-m)-frame.x+x+side;
    return [c*dx-s*z+x0,pathY(z-m)-frame.y+.019,s*dx+c*z+z0]
  };
  for(let z=mod(m,3.8)-26.6;z<26.6;z+=3.8){
    const opacity=event.lineFade*smooth((26.6-Math.abs(z))/16.8);
    const color=inside?[.73,1,.59,.79*opacity]:[.34,.97,.89,.58*opacity];
    const a=point(0,z),b=point(0,z+.34);
    for(let side of [-half,half]){
      mesh.quad(a,point(side,z+.53),point(side,z+.87),b,color,null,1,8)
    }
  }
}
function roadSpray(event,cam,mist,lights){
  const {kind,gain}=event,rain=kind==='rain',sprint=kind==='sprint',night=kind==='night';
  const gravel=kind==='gravel',heat=kind==='heat',dust=kind==='dust';
  // Deterministic suspended particles pass the lens in track space.
  const forward=cam.uni[2],right=cam.uni[0];
  const count=(rain?590:night?66:heat?102:dust?249:0)*(reduce?.35:1);
  const time=reduce?t*.23:t;
  for(let i=0;i<count;i++){
    const j=i*11+59;
    const x=rand(j)*14-7+(rain?0:sin(time+rand(j+1)*TAU)*.41);
    const y=rain?mod(rand(j+2)*5-time*5.7,5):.44+rand(j+2)*3+.29*sin(time*1.2+i);
    const z=mod(rand(j+3)*21+m,21)-10.5;
    const depth=forward[0]*(x-cam.x)+forward[1]*(y-cam.eye)+forward[2]*(z-cam.z);
    if(depth<1.53||(Math.abs(x)<.79&&z>-.84&&z<1.53&&y<1.34))continue;
    const f=smooth((depth-1.53)/2.54)*smooth((10.5-Math.abs(z))*.59)*gain;
    if(night){
      const k=(.38+.62*rand(j+5))*(.54+.46*sin(i+time*2))*f;
      if(Math.abs(x)<1.86)continue;
      lights.halo(x,y,z,.129,[k,.86*k,.44*k]);
      lights.halo(x,y,z,.039,[k,k,.72*k]);
    }else if(rain){
      const w=.003+.0071*rand(j+5),len=.084+rand(j+4)*.141;
      const p=right[0]*w,q=right[2]*w;
      mist.tri([x-p,y,z-q],[x+p,y,z+q],[x+.014,y-.74*len,z+len],[.68,.78,.95,f*.37],null,1,8)
    }else if(dust&&i%7===0){
      const r=.68+rand(j+4)*1.59;
      vapor(mist,x,y*.57,z,r,r*.75,r*1.2,[.87,.55,.31,f*.098],i);
    }else{
      const k=(.33+.46*rand(j+6))*f;
      lights.halo(x,y,z,.027+.065*rand(j+7),[k,k*.63,k*.26])
    }
  }
  if(night)return;
  // Short ballistic arcs rise from each tyre. Airborne spray widens
  // while settling. Sprint leaves a cool, tapering streak and sparks.
  mist.joint=lights.joint=1;
  for(let side of [-1,1]){
    if(sprint){
      const x=.828*side;
      const v=.88+.093*sin(time*3+side);
      lights.halo(.683*side,.61,2.139,.551,[.15*gain,.52*gain,.88*gain]);
      for(let j=0;j<3;j++){
        const y=.115+.055*j,z=1.28+.09*j;
        const len=(3.91-1.15*j)*v;
        lights.tri([x,y,z],[x,y+.027,z],[x+.189*side,y+.026,z+len],[.13,.77,1,.48*gain],null,1,8)
      }
    }
    const count=(gravel?63:sprint?26:19)*(reduce?.48:1);
    for(let j=0;j<count;j++){
      const i=j*13+37*side,u=mod(m*.195+rand(i),1);
      const envelope=gain*sin(Math.PI*u);
      const x=side*(.8+u*(.24+rand(i+1)*(gravel?1.52:1.04)));
      const z=1.449+u*(2.71+rand(i+2)*2.02);
      const y=.051+u*(1-u)*(.27+rand(i+3)*(gravel?1.69:.85));
      if(gravel){
        const sz=.012+rand(i+5)*.032;
        const c=.34+rand(i+4)*.38;
        mist.tri([x-sz,y,z],[x+sz,y,z+sz],[x,y+1.41*sz,z-sz],[c,.88*c,.79*c,.91*envelope],null,1,8)
      }else if(sprint){
        lights.halo(x,y,z,.037+rand(i+4)*.055,[envelope*.26,envelope*.82,envelope])
      }else{
        const r=.078+u*(dust?.69:.47);
        const color=rain||kind==='mist'?[.637,.73,.85,.071*envelope]:
          kind==='snow'?[.78,.87,1,.13*envelope]:[.86,.57,.36,(heat?.038:.103)*envelope];
        vapor(mist,x,y+.29*u,z,r,r*.84,r*1.55,color,i)
      }
    }
  }
  mist.joint=lights.joint=0
}
function drawFrame(dt=0,now=0,instant=false){
  t=drive.time;m=drive.meters;
  const cam=lastView=lens(dt,now,instant),course=courseCamera(cam);
  paintSky(cam,now);
  const opaque=solidBatch.clear(),glazing=windowsBatch.clear(),lights=lampsBatch.clear();
  skyline(opaque,course);
  roadCourse(opaque,glazing,lights,course);
  cam.steering=course.steering;cam.gaze=course.gaze;
  const race=Rally.state;
  const event=race&&Rally.tracks[race.i].rain?{kind:'rain',gain:.57}:driveWeather(cam,opaque);
  if(event?.target)racingLine(event,glazing);
  if(cam.cockpit)Cockpit.draw(cam,opaque);
  else{
    carModel.pose(t,cam.steering,cam.gaze,event,race?.brake);
    opaque.add(carModel.car);glazing.add(carModel.glass);lights.add(carModel.lights)
  }
  if(event?.gain)roadSpray(event,cam,glazing,lights);
  // Spray follows the rear tyres. Sliding lifts extra dust and gravel.
  if(race&&!cam.cockpit){
    const soft={snow:'snow',ice:'mist',dirt:'earth',gravel:'earth',sand:'earth',wet:'mist'}[race.surface];
    const gain=clamp(race.speed/29)*(.46+.54*race.slip);
    if(soft)roadSpray({kind:soft,gain},cam,glazing,lights);
    const strike=reduce?0:clamp((race.impact||0)/.65);
    if(strike||race.off||race.surface==='gravel')roadSpray({kind:'gravel',gain:max(strike,race.off?.84:race.surface==='gravel'?gain:0)},cam,glazing,lights)
  }
  if(drive.burst&&!reduce&&event?.kind!=='sprint'){
    roadSpray({kind:'sprint',gain:smooth(drive.burst/.85)},cam,glazing,lights)
  }
  render3D(cam.uni,opaque,glazing,lights);
  Trip.photograph(cam);
  return cam
}
let asleep=false,validContext=true;
function frame(stamp){
  GamepadInput.poll(stamp);
  const elapsed=last?max(0,(stamp-last)/1000):0;
  const dt=min(.12,elapsed);
  // A 15 ms frame is common on 60 Hz phones. Dropping one doubles the
  // next camera step, especially visibly when turning inside the cabin.
  if(last&&dt<(drive.cam===5?1/105:1/65)){requestAnimationFrame(frame);return}
  last=stamp;
  if(!drive.pause&&!document.hidden){
    // Expensive frames should never reduce the player's income or extend a sleep timer.
    // A throttled frame must never spend seconds of a manual stage with
    // stale steering. The ordinary drive catches up with wall time.
    let budget=Rally.running()?min(elapsed,.12):min(elapsed,10);
    while(budget>0&&!drive.pause){
      const seconds=min(.12,budget);advance(seconds);budget-=seconds
    }
    if(dt>0&&validContext){
      frameWindow+=dt;framesObserved++;
      if(frameWindow>4){
        const fps=framesObserved/frameWindow;
        let newScale=resolution;
        if(fps<26)newScale=max(.65,resolution-.145);
        else if(fps>52&&resolution<1)newScale=min(1,resolution+.07);
        if(newScale!==resolution){resolution=newScale;resize(true)}
        frameWindow=framesObserved=0
      }
    }
  }
  if(validContext&&(!asleep||!drive.pause||pointer||stamp<manualUntil||skyStamp<0))drawFrame(dt,stamp,drive.pause&&skyStamp<0&&!pointer);
  asleep=drive.pause;
  renderHUD(stamp);requestAnimationFrame(frame)
}
function startGame(){
  Promise.all(Object.entries(assets).map(async([key,path])=>{
    const img=new Image();img.src=path;await img.decode();art[key]=img
  })).then(()=>{
    Trip.restore();resize();atlas=buildAtlas();carModel=buildCelica();render3D=createRenderer(view,atlas);
    if(cameraReady()&&window.location?.hash==='#driver'){
      nextCamera(4);lens(0,0,true)
    }
    setupOrbit();initHUD();loaded=true;requestAnimationFrame(frame)
  }).catch(e=>{console.error(e);$('msg').textContent='Unable to load the drive. Reload to try again.'})
}
view.addEventListener('webglcontextlost',e=>{e.preventDefault();validContext=false;asleep=true;Rally.pause()});
view.addEventListener('webglcontextrestored',()=>{render3D=createRenderer(view,atlas);validContext=true;asleep=false;skyStamp=-Infinity});
window.addEventListener('resize',()=>{resize();if(loaded){drawFrame();renderHUD(0,true)}});
window.addEventListener('hashchange',()=>{
  if(!loaded||Rally.running()||!cameraReady())return;
  const target=window.location.hash==='#driver'?4:0;
  if(drive.cam!==target){nextCamera(target);updateMenu()}
});
document.addEventListener('visibilitychange',()=>{last=0;clearCameraGesture();Radio.setPaused(document.hidden||drive.pause||Rally.state?.paused)});
