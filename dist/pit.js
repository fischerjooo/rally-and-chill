'use strict';
// Input and drawing share the same transform into a 360 × 236 work surface.
const Pit=(()=>{
  const S=Service,T=Trip,d=T.data;
  const zones=[[105,68,150,76],[32,78,66,79],[267,91,67,71],[178,177,73,32]];
  let over=-1,pump=false,receipt=null;
  const panel='#171524',edge='#534859',ink='#110f19',well='#242132',muted='#c4bbd1',orange='#ffb06e';
  const sizes={clip:28,plug:26,battery:64,filter:62,tyre:171,cap:25,bottle:45,nut:14,lead:28};
  let drag=null,effect=null,badUntil=0,stamp='',audio=null;
  let board,tile,cache='';
  function open(j=S.recommend()>=0?S.recommend():S.enabled(S.state.selected)?S.state.selected:0){
    if(!S.enabled(j))return;
    receipt=null;
    pump=arguments.length===0&&T.fuelFactor()<1;drag=effect=null;badUntil=0;S.select(j);switchMenu('pit')
  }
  function change(n){
    const slots=S.roadOrder.filter(S.enabled);
    if(slots.length>1)open(slots[mod(slots.indexOf(S.state.selected)+n,slots.length)])
  }
  function layout(){
    const wide=hw>650||hw>460&&hh<470;
    const W=min(hw-12,wide?min(1150,hh*1.98):555);
    const H=min(hh-12,wide?max(356,W*.613):W*1.75+40);
    const x=(hw-W)/2,y=(hh-H)/2,p=H<400?8:W<510?10:15;
    const top=min(64,max(44,H*.09)),l=x+p,t=y+top,sw=W-p*2,h=H-top-p;
    const tabs=wide?max(38,min(73,h*.14)):min(67,max(36,h*.101));
    const gap=wide?min(16,sw*.018):8;
    const aw=wide?min(sw*.69,(h-tabs-6)*360/236):sw;
    const ah=wide?h-tabs-6:min(sw*236/360,h-tabs-123);
    const z=min(aw/360,ah/236),bx=l+(aw-z*360)/2,by=t+(ah-z*236)/2;
    const tx=l,ty=t+ah+6,tw=aw/(S.openCount()+1);
    const sx=wide?l+aw+gap:l,sy=wide?t:ty+tabs+gap,bw=l+sw-sx,bh=t+h-sy;
    const compact=bh<255;
    const bhit=min(49,max(30,bh*.18));
    const gallery=compact?[sx,sy,bw*.294,bh-bhit-6]:[sx,sy+bh*.215,bw,bh*.403];
    return {wide,W,H,x,y,p,top,l,t,sw,h,tabs,aw,ah,z,bx,by,tx,ty,tw,sx,sy,bw,bh,bhit,compact,gallery}
  }
  function sound(kind){
    if(!S.state.sound)return;
    try{
      const ctx=audio||=new (window.AudioContext||window.webkitAudioContext)();
      if(ctx.state==='suspended')ctx.resume()?.catch(()=>{});
      const note=(f,g,duration,delay=0,peak=.028,wave='triangle')=>{
        const a=ctx.currentTime+delay,voice=ctx.createOscillator(),gain=ctx.createGain();
        voice.type=wave;voice.frequency.setValueAtTime(f,a);voice.frequency.exponentialRampToValueAtTime(g,a+duration);
        gain.gain.setValueAtTime(.0001,a);gain.gain.linearRampToValueAtTime(peak,a+.006);gain.gain.exponentialRampToValueAtTime(.0001,a+duration);
        voice.connect(gain);gain.connect(ctx.destination);voice.start(a);voice.stop(a+duration+.01);
        voice.onended=()=>{voice.disconnect();gain.disconnect()}
      };
      if(kind==='test'){
        note(47,145,.6,0,.033,'sawtooth');note(89,210,.48,.12,.021);
        [392,494,587,784].forEach((v,i)=>note(v,v,.32,.27+i*.074,.041,'sine'))
      }else if(kind==='pull'){note(260,840,.082);note(870,360,.07,.07)}
      else if(kind==='fit'){note(185,75,.14,0,.065);note(970,800,.093,.045,.02)}
      else if(kind==='pour'){[420,335,570].forEach((f,i)=>note(f,f*1.22,.11,.08*i,.026,'sine'))}
      else{note(920,510,.055,0,.023,'square');note(530,250,.076,.064,.03)}
    }catch{}
  }
  const time=()=>performance.now();
  // Only a sustained press can spin the motor up. Every event has a
  // repeatable target, so the player can learn its timing after a miss.
  let rev=null,warning='';
  const variant=()=>S.variant(S.state.selected);
  const target=()=>[.48,.65,.56,.71][variant()];
  const greenZone=.24,perfectZone=.075;
  const cursor=n=>rev?clamp((n-rev.t-130)/1540):0;
  const rpmTime=()=>130+target()*1540;
  function miss(text){
    warning=text;badUntil=time()+1350;dirty=true
  }
  function throttle(b){
    // Pointer release already commits the test. Suppress the touch click
    // that would land on the newly mounted kit purchase or next repair.
    b.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
    b.style.touchAction='none';
    const begin=id=>{
      if(rev||drag||menu!=='pit'||!S.available(S.state.selected)||S.task())return;
      rev={id,t:time()};badUntil=0;dirty=true;
      if(!S.state.sound)return;
      try{
        const ctx=audio||=new (window.AudioContext||window.webkitAudioContext)();
        if(ctx.state==='suspended')ctx.resume()?.catch(()=>{});
        const v=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
        v.type='triangle';v.frequency.setValueAtTime(54,t+.13);v.frequency.linearRampToValueAtTime(220,t+1.67);
        g.gain.setValueAtTime(0,t);g.gain.setValueAtTime(0,t+.13);g.gain.linearRampToValueAtTime(.047,t+.28);
        g.gain.linearRampToValueAtTime(.062,t+1.67);g.gain.linearRampToValueAtTime(0,t+2);
        v.connect(g);g.connect(ctx.destination);v.start(t);v.stop(t+2.01);
        v.onended=()=>{v.disconnect();g.disconnect()};
        rev.stop=()=>{try{v.stop(ctx.currentTime+.012)}catch{}}
      }catch{}
    };
    function end(id,commit){
      if(!rev||id!==rev.id)return;
      const rpm=cursor(time()),delta=Math.abs(rpm-target());
      stopRev();dirty=true;
      if(!commit||menu!=='pit')return;
      b.used=true;
      if(delta>greenZone){miss(rpm<target()?'too early • hold longer':'too late • release sooner');return}
      const gain=S.quote(S.state.selected);
      if(S.test(delta<=perfectZone)){
        effect={kind:'test',start:time(),gain};sound('test');updateMenu()
      }
    }
    b.addEventListener('pointerdown',e=>{
      if(e.button!==0||e.isPrimary===false||rev)return;
      begin(e.pointerId);if(rev)b.setPointerCapture?.(e.pointerId)
    });
    b.addEventListener('pointerup',e=>end(e.pointerId,true));
    for(const ev of ['pointercancel','lostpointercapture'])b.addEventListener(ev,e=>end(e.pointerId,false));
    bindGrab(b,begin,null,end)
  }
  function stopRev(){rev?.stop?.();rev=null}
  // Give each device and button its own identity so a late release from
  // another device or a removed button can never commit the current tool.
  function bindGrab(b,begin,move,end){
    function source(pad){
      const id=Symbol();
      const owns=()=>drag?.id===id||rev?.id===id;
      return {
        begin(){
          if(!buttons.includes(b)||drag||rev)return false;
          begin(id);
          return owns()
        },
        move(dir){if(owns())move?.(id,dir,pad)},
        end(commit){if(owns())end(id,commit)}
      }
    }
    const keys=source(false);
    b.padGrab=source(true);
    const grab=e=>e.key===' '||e.key==='Enter';
    let held=false;
    b.addEventListener('keydown',e=>{
      if(grab(e)){
        e.preventDefault();e.stopPropagation();
        if(!held&&!e.repeat)held=keys.begin()
      }else if(held&&move&&e.key.startsWith('Arrow')){
        e.preventDefault();e.stopPropagation();keys.move(e.key.slice(5))
      }else if(held&&e.key==='Escape'){held=false;keys.end(false)}
    });
    b.addEventListener('keyup',e=>{
      if(held&&grab(e)){
        e.preventDefault();e.stopPropagation();held=false;keys.end(true)
      }
    });
    b.addEventListener('blur',()=>{held=false;keys.end(false);b.padGrab.end(false)})
  }
  function perform(i){
    const a=S.task();if(!a)return;
    const h=a.points[i],p=h.length===4?h.slice(2):h;
    if(!S.act(i))return;
    badUntil=0;effect={kind:a.mode,part:a.part,p,start:time()};
    sound(a.mode)
  }
  const turning=a=>['tap','star','turn','twist'].includes(a.mode);
  const fromTray=a=>a.mode==='fit'||a.mode==='pour';
  const actions={
    pull:'drag up',push:'drag down',fit:'drag spare to slot',
    open:'slide clips apart',close:'slide clips inward',tap:'turn wrench left',
    star:'turn right • star order',turn:'turn cap left',twist:'turn cap right',pour:'drag bottle • hold'
  };
  const how={pull:'drag up',push:'drag down',fit:'drag to fit',open:'pull apart',close:'push in',
    tap:'swipe left',star:'swipe right',turn:'swipe left',twist:'swipe right',pour:'hold to fill'};
  function visible(a){
    // Light one socket at a time so a long swipe can pass over the others.
    const sockets=S.targets();
    return turning(a)||a.part==='plug'?sockets.slice(0,1):sockets
  }
  // One definition supplies the drawing, pointer test and keyboard tool.
  function path(i=S.targets()[0],L=layout(),a=S.task()){
    if(!a)return;
    const {bx,by,z,gallery}=L,[u,v]=a.points[i];
    const cx=bx+u*z,cy=by+v*z;
    let x=cx,y=cy,ex=cx,ey=cy,dir=0,r=0;
    if(S.record().bench){
      ex=bx+a.points[i][2]*z;ey=by+a.points[i][3]*z
    }else if(turning(a)){
      dir=a.mode==='turn'||a.mode==='tap'?-1:1;
      r=max(33/k,(a.part==='cap'?47:54)*z);
      y-=r;ex+=r*dir
    }else if(fromTray(a)){
      x=gallery[0]+gallery[2]/2;y=gallery[1]+gallery[3]/2
    }else if(a.mode==='open'||a.mode==='close'){
      const side=i?1:-1;
      if(a.mode==='close')x+=side*5*z;
      ex=x+(a.mode==='open'?side:-side)*min(32/k,24*z)
    }else{
      const dist=(a.part==='tyre'?64:a.part==='plug'?40:44)+(variant()%2)*5;
      if(a.mode==='push')y-=(a.part==='lead'?24:6)*z;
      ey=y+(a.mode==='pull'?-1:1)*max(33/k,dist*z)
    }
    return {x,y,ex,ey,cx,cy,r,dir}
  }
  function hitbox(L,a,i){
    const {x,y}=path(i,L,a);
    const part=a.part;
    const side=part==='plug'?max(44/k,min(35*L.z,54/k)):min(74/k,max(48/k,
       (part==='tyre'?96:part==='battery'||part==='filter'?58:29)*L.z));
    const width=a.mode==='open'||a.mode==='close'?min(side,59*L.z):side;
    return [x-width/2,y-side/2,width,side]
  }
  // A fast swipe can cross a whole socket between input samples. Give a
  // direct landing priority, then look for the closest point on the swipe.
  function docking(L,a,px,py,x,y){
    const plug=a.part==='plug';
    const radius=max(28/k,L.z*({tyre:59,battery:36,filter:36}[a.part]||26));
    const rx=plug?min(radius,17.9*L.z):radius;
    const dx=(x-px)/rx,dy=(y-py)/radius,length2=dx*dx+dy*dy;
    let best=-1,dist=Infinity;
    for(const i of visible(a)){
      const {ex,ey}=path(i,L,a);
      const u=(ex-px)/rx,v=(ey-py)/radius;
      if(Math.hypot(u-dx,v-dy)<=1)return i;
      const t=length2?clamp((u*dx+v*dy)/length2):0;
      const space=Math.hypot(u-dx*t,v-dy*t);
      if(space<=1&&space<dist){dist=space;best=i}
    }
    return best
  }
  function fill(now){
    if(!drag||drag.index<0)return 0;
    if(drag.mode==='seal')return clamp((now-drag.since)/550);
    if(drag.mode!=='pour')return 0;
    return clamp((now-drag.since)/(1150+variant()*90))
  }
  // The tool catches a crossed target even on a single long swipe. Let
  // a held D-pad nudge a cable horizontally, then vertically, to its post.
  function benchMove(L,a,g,p,dx,dy,i){
    const vx=p.ex-p.x,vy=p.ey-p.y,len=Math.hypot(vx,vy);
    const along=(vx*dx+vy*dy)/len;
    const px=g.x,py=g.y;
    g.x=p.x+dx;g.y=p.y+dy;
    if(a.mode==='wire'||a.mode==='belt'||a.mode==='seal'){
      g.progress=clamp(along/len);
      if(along<.3*len||docking(L,a,px,py,g.x,g.y)<0)return
    }else if(a.mode==='pump'){
      // Rebase at the highest sample, even after an overshoot.
      g.high=min(g.high||0,dy);
      const travel=max(16/k,len*.36);
      if(-g.high>=travel)g.primed=true;
      g.progress=clamp((g.primed?1-(dy-g.high)/travel:-dy/travel));
      if(!g.primed||dy-g.high<travel)return
    }else{
      const threshold=min(.75*len,90/k);
      g.progress=clamp(along/threshold);
      if(along<threshold||Math.abs(dy)>along*1.35+6/k)return
    }
    g.index=i;g.since=time();g.x=p.ex;g.y=p.ey
  }
  function hook(L,a,i,tray=false){
    const b=buttons.at(-1),track=path(i,L,a);
    b.style.touchAction='none';b.style.cursor='grab';
    const pos=e=>[(e.clientX-hudBounds.left)/k,(e.clientY-hudBounds.top)/k];
    const begin=(id,x,y)=>{
      if(drag||rev||a!==S.task()||menu!=='pit')return;
      badUntil=0;dirty=true;
      drag={i,id,x:tray?x:track.x,y:tray?y:track.y,x0:x,y0:y,mode:a.mode,tray,
        moved:false,sampled:false,progress:0,index:-1,since:0};
    };
    function move(id,x,y,release=false){
      // Once the part clicks into place, keep it there until release.
      // Pointer cancellation still discards the entire gesture.
      const g=drag;if(!g||id!==g.id||g.index>=0)return;
      const dx=x-g.x0,dy=y-g.y0,p=track;
      if(!release)g.sampled=true;
      if(!g.sampled)return;
      const travel=Math.hypot(dx,dy)*k;
      if(travel>4)g.moved=true;
      dirty=true;
      if(S.record().bench)return benchMove(L,a,g,p,dx,dy,i);
      if(tray){
        const index=travel>=12?docking(L,a,g.x,g.y,x,y):-1;
        g.x=x;g.y=y;
        if(index<0)return;
        const {ex,ey}=path(index,L,a);
        g.x=ex;g.y=ey;g.index=index;g.since=time();
        return
      }
      g.x=p.x+dx;g.y=p.y+dy;
      if(p.dir){
        // The handle starts above the pivot. Count travel along its
        // tangent so a quick flick and a full quarter turn both work.
        const turn=dx*p.dir,minimum=min(p.r*.42,16/k);
        g.progress=clamp(turn/minimum);
        if(turn<minimum||dy< -turn-8/k||dy>turn*3+12/k)return
      }else{
        const vx=p.ex-p.x,vy=p.ey-p.y,len=Math.hypot(vx,vy);
        const along=(vx*dx+vy*dy)/len,off=Math.abs(vx*dy-vy*dx)/len;
        const minimum=min(15/k,max(7/k,len*.33));
        g.progress=clamp(along/minimum);
        if(along<minimum||off>along*1.35+8/k)return
      }
      g.index=i;g.x=p.ex;g.y=p.ey
    }
    function end(id,commit){
      if(!drag||id!==drag.id)return;
      const g=drag,full=fill(time())===1;
      drag=null;dirty=true;
      if(!commit||a!==S.task()||menu!=='pit')return;
      b.used=true;
      if(!g.moved||g.index<0||(a.mode==='pour'||a.mode==='seal')&&!full){
        miss(g.index>=0?'hold until full':tray?'drag to brackets':how[a.mode]||a.title)
      }else perform(g.index);
      updateMenu()
    }
    b.addEventListener('pointerdown',e=>{
      if(drag||e.button!==0||e.isPrimary===false)return;
      begin(e.pointerId,...pos(e));if(drag)b.setPointerCapture?.(e.pointerId)
    });
    b.addEventListener('pointermove',e=>move(e.pointerId,...pos(e)));
    b.addEventListener('pointerup',e=>{
      move(e.pointerId,...pos(e),true);end(e.pointerId,true)
    });
    for(const ev of ['pointercancel','lostpointercapture'])b.addEventListener(ev,e=>end(e.pointerId,false));
    bindGrab(b,id=>begin(id,track.x,track.y),(id,key,pad)=>{
      const g=drag;
      const p=track,dx=+(key==='Right')- +(key==='Left'),dy=+(key==='Down')- +(key==='Up');
      if(p.dir){
        const angle=Math.atan2(g.x-p.cx,p.cy-g.y)+dx*Math.PI/12;
        move(id,p.cx+Math.sin(angle)*p.r,p.cy-Math.cos(angle)*p.r)
      }else{
        // Keep D-pad travel proportional to the tray, including on a TV.
        // Each step stays narrower than a single spark plug socket.
        const step=S.record().bench?16*L.z:tray?(pad?24*L.z:12/k):6/k;
        const x=g.x+step*dx,y=g.y+step*dy;
        // A held direction can keep repeating beyond the work surface.
        if(pad)move(id,max(L.l,min(L.l+L.sw,x)),max(L.t,min(L.t+L.h,y)));
        else move(id,x,y)
      }
    },end)
  }
  function frame(x,y,w,h,c,n=1){
    rect(x,y,w,n,c);rect(x,y+h-n,w,n,c);rect(x,y,n,h,c);rect(x+w-n,y,n,h,c)
  }
  function brackets(x,y,w,h,c,n=2){
    const a=min(14,max(6,min(w,h)*.26));
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      rect(i?x+w-a:x,y+j*(h-n),a,n,c);
      rect(x+i*(w-n),j?y+h-a:y,n,a,c)
    }
  }
  function component(name,x,y,width,clean=true,theta=0){
    if(!name)return;
    const img=tile||=canvas(180,180),g=img.getContext('2d');
    g.clearRect(0,0,180,180);g.save();g.translate(90,90);
    if(name==='bottle'){
      g.fillStyle='#19273a';g.fillRect(-14,-14,28,34);g.fillRect(-11,-20,12,10);
      g.fillStyle='#5199b6';g.fillRect(-12,-12,24,30);g.fillRect(-9,-17,8,7);
      g.fillStyle='#baddec';g.fillRect(-11,-11,2,27);g.fillRect(-11,-12,19,2);
      g.fillStyle='#d9544d';g.fillRect(-11,-22,12,5);
      g.fillStyle='#184668';g.fillRect(-12,0,24,13);g.fillRect(0,-8,8,6);
      g.drawImage(glyph('drop','#83fffb'),-6,0,12,12)
    }else if(name==='lead'||name==='clip'){
      const box=(x,y,w,h,tone)=>{g.fillStyle=tone;g.fillRect(x,y,w,h)};
      if(name==='lead'){
        const red=[1,4].includes(S.record().step);
        const dark=red?'#871d2b':'#24203c',mid=red?'#d93535':'#413e54',light=red?'#ff8b67':'#9896ad';
        box(-9,-14,8,7,dark);box(-7,-14,5,7,mid);box(-7,-14,1,7,light);
        box(-6,-11,8,8,dark);box(-5,-11,5,8,mid);box(-5,-11,1,8,light);
        box(-11,-3,22,14,dark);box(-8,-6,16,20,dark);box(-9,-2,18,11,mid);box(-7,-4,14,15,mid);
        box(-7,-5,14,1,light);box(-9,-3,2,6,light);
        box(-5,2,11,2,'#fff1c5');if(red)box(-1,-2,2,10,'#fff1c5')
      }else{
        box(-7,-14,14,28,'#39354a');box(-9,-11,18,22,'#39354a');
        box(-6,-12,12,23,'#888397');box(-6,-12,12,2,'#e7d4be');box(-6,-10,2,19,'#c7c3ca');
        box(-4,-7,9,10,'#242333');box(-7,1,14,6,'#676378');box(-7,1,14,3,'#ffd484');
        box(-3,6,6,6,'#292438');box(-2,7,4,3,'#c2af9d')
      }
    }else if(name==='tyre')WheelBay.part(g,name,clean);
    else if(['plug','cap','filter','battery'].includes(name))Bay.part(g,name,clean);
    else g.drawImage(glyph(name==='nut'?'nut':'garage',gold),-8,-8,16,16);
    g.restore();
    const scale=width/sizes[name];ui.save();ui.translate(x,y);ui.rotate(theta);ui.imageSmoothingEnabled=false;
    ui.drawImage(img,-90*scale,-90*scale,180*scale,180*scale);ui.restore()
  }
  function arrow(x,y,angle,c,zoom=1){
    ui.save();ui.translate(Math.round(x),Math.round(y));ui.rotate(angle);ui.scale(zoom,zoom);
    rect(-2,-5,4,12,c);
    for(let i=0;i<4;i++)rect(-2-i*2,-9+i*2,4+i*4,2,c);
    ui.restore()
  }
  function stripe(x,y,w,h,c){
    rect(x,y,w,h,ink);rect(x+1,y+1,w-2,h-2,c)
  }
  function guides(L,a,now){
    const {z}=L,f=reduce?.7:.5+.5*sin(now*.006);
    const tray=fromTray(a),spin=turning(a);
    for(const i of visible(a)){
      if(!tray&&drag&&drag.i!==i)continue;
      const p=path(i,L,a),{x,y,cx,cy,ex,ey,r,dir}=p;
      const good=drag?.index===i,fail=!drag&&now<badUntil;
      const c=fail?pink:good?green:hot==='target'+i?white:gold;
      const active=drag&&drag.i===i;
      ui.save();shadow();
      if(tray){
        const q=max(21,min(z*({tyre:94,battery:54,filter:54,plug:27}[a.part]||30),a.part==='plug'?34:103)),off=q/2+f*2;
        const tint=fail?pink:good?green:cyan;
        brackets(cx-off-1,cy-off-1,2*off+2,2*off+2,ink,4);
        brackets(cx-off,cy-off,2*off,2*off,tint,2);
        if(good)rect(cx-off,cy-off,2*off,2*off,'#98efa932');
        rect(cx-6,cy-1,12,2,tint);rect(cx-1,cy-6,2,12,tint);
        if(a.mode==='pour'){
          const amount=fill(now),w=max(49,z*46);
          stripe(cx-w/2,cy-53,w,9,'#292236');rect(cx-w/2+2,cy-51,(w-4)*amount,5,amount===1?green:cyan);
          if(good){rect(cx-2,cy-40,4,36,aqua);component('bottle',cx+16,cy-59,47,true,-1.2)}
        }
        ui.restore();continue
      }
      const theta=spin?dir*Math.PI/2*clamp(drag?.progress||0):0;
      if(spin&&a.part==='cap'&&active)component('cap',cx,cy,z*25,true,theta);
      const tx=spin?cx+sin(theta)*r:x,ty=spin?cy-cos(theta)*r:y;
      const n=spin?14:7;
      for(let j=1;j<=n;j++){
        const s=j/n,t=s*Math.PI/2*dir;
        const u=spin?cx+sin(t)*r:mix(x,ex,s),v=spin?cy-cos(t)*r:mix(y,ey,s);
        stripe(Math.round(u)-2,Math.round(v)-2,5,5,fail?pink:drag&&s<=drag.progress?green:cyan)
      }
      if(spin){
        ui.save();ui.translate(cx,cy);ui.rotate(theta);
        rect(-5,-r,10,r,ink);rect(-3,-r,6,r,'#858699');rect(-3,-r,2,r,'#f3dccc');
        stripe(-7,-r-6,14,r*.42+5,c);rect(-3,-r+1,6,2,ink);rect(-3,-r+6,6,2,ink);
        stripe(-8,-8,16,16,'#c7c3ba');icon('nut',-6,-6,12,ink);
        ui.restore()
      }
      const off=spin?13+2*f:max(11,min(z*15,23))+f;
      if(!active||spin){
        brackets(tx-off-1,ty-off-1,2*off+2,2*off+2,ink,4);
        brackets(tx-off,ty-off,2*off,2*off,c,2)
      }
      const angle=spin?Math.PI:Math.atan2(ex-x,y-ey);
      const start=spin?1:min(1,Math.hypot(ex-x,ey-y)/36);
      const tint=fail?pink:good?green:cyan;
      if(!good)arrow(ex,ey,angle,tint,max(.74,start));
      else icon('check',ex-10,ey-10,20,green);
      ui.restore()
    }
  }
  // Distinct tool close-ups for repeat faults. All artwork uses the same
  // world coordinates as the hit test, so the part stays under a finger.
  function bench(L,a,now){
    const {bx,by,z}=L,i=S.targets()[0],p=a.points[i],mode=a.mode;
    const g=drag,latched=g?.index>=0;
    const hold=mode==='seal',done=latched&&(!hold||fill(now)===1);
    const pulse=reduce?0:Math.round(sin(now*.006)*2);
    const tint=done?green:now<badUntil?pink:gold;
    const steel='#9388a2',dark='#312c43',shine='#ded7d4';
    const [x,y,ex,ey]=p,f=g?.progress||0;
    const u=g?max(15,min(345,(g.x-bx)/z)):x,v=g?max(22,min(214,(g.y-by)/z)):y;
    ui.save();ui.translate(bx,by);ui.scale(z,z);ui.imageSmoothingEnabled=false;
    ui.beginPath();ui.rect(0,0,360,236);ui.clip();
    rect(0,0,360,236,'#211d31');
    function line(x,y,a,b,c,r=2){
      const n=max(1,Math.ceil(Math.hypot(a-x,b-y)/r));
      for(let j=0;j<=n;j++)rect(Math.round(mix(x,a,j/n))-r,Math.round(mix(y,b,j/n))-r,r*2,r*2,c)
    }
    function handle(x,y){
      brackets(x-19,y-19,38,38,tint,3);
      const theta=Math.atan2(ex-p[0],p[1]-ey);
      if(!g)arrow(x+sin(theta)*(38+pulse),y-cos(theta)*(38+pulse),theta,cyan,1.2)
    }
    function snap(){
      brackets(ex-22,ey-22,44,44,latched?green:cyan,3)
    }
    if(mode==='gauge'){
      component('plug',183,78,94,true,Math.PI);
      rect(170,117,26,10,steel);rect(195,116,7,49,steel);rect(174,158,28,8,shine);
      rect(47,y-3,266,6,dark);rect(169,y-9,28,18,'#508a70');
      const gx=mix(x,ex,f),side=i?-1:1;
      rect(gx-(i?12:48),y-6,60,12,shine);
      rect(gx-14,y-11,28,22,tint);rect(gx-9,y-7,18,14,dark);
      rect(gx+side*25,y-3,3,6,steel);
      handle(gx,y)
    }else if(mode==='pump'){
      const cy=Math.round(y-f*93),level=27+i*35+(g?.primed?1-f:0)*35;
      rect(114,62,36,129,dark);
      for(let q=0;q<5;q++)rect(118,72+q*19,28,2,edge);
      rect(125,cy,14,182-cy,steel);rect(128,cy,4,182-cy,shine);
      rect(104,181,56,14,steel);
      rect(132,182,105,6,steel);
      rect(205,57,65,136,steel);rect(209,62,57,126,ink);
      rect(211,186-level,53,level,cyan);rect(211,186-level,53,3,white);
      for(let q=0;q<5;q++)rect(251,77+q*22,13,3,steel);
      if(!reduce)for(let q=0;q<4;q++){
        const s=(q*23+now*.026)%level;
        rect(215+q*9,183-s,3,3,white)
      }
      rect(95,cy-7,74,14,tint);rect(98,cy-7,68,3,white);
      if(g?.primed)arrow(x,cy+35,Math.PI,cyan,1.2);
      else handle(x,cy)
    }else if(mode==='seal'){
      component('tyre',237,119,164,false);
      rect(ex-11,ey-3,22,6,pink);snap();
      rect(u-14,v-14,28,28,tint);rect(u-10,v-10,20,20,ink);
      icon('check',u-7,v-7,14,tint);
      if(latched)stripe(166,22,142,10,edge);
      if(latched)rect(168,24,138*fill(now),6,done?green:cyan);
      else handle(u,v)
    }else if(mode==='wire'){
      for(const x of [65,290]){
        rect(x-38,43,76,151,ink);rect(x-34,48,68,140,dark);
        rect(x-20,39,40,9,steel);rect(x-20,39,40,3,shine);
        for(let q=0;q<4;q++)rect(x-18+q*10,114,7,9,edge)
      }
      for(let j=0;j<2;j++){
        const [l,h,r,b]=a.points[j],c=j?cyan:pink;
        for(const [x,y] of [[l,h],[r,b]]){
          stripe(x-20,y-20,40,40,steel);rect(x-15,y-15,30,30,ink);
          rect(x-9,y-2,18,4,c);if(!j)rect(x-2,y-9,4,18,c)
        }
        if(j<=i){
          const tip=j<i?r:u,top=j<i?b:v;
          if(j<i||g){line(l,h,tip,top,ink,5);line(l,h,tip,top,c,3)}
          if(j===i){
            rect(u+5,v-11,13,22,c);rect(u+9,v-6,9,4,white);
            handle(u,v)
          }
        }
      }
      snap()
    }else if(mode==='brush'){
      stripe(62,60,236,117,steel);
      for(let j=0;j<34;j++)rect(70+j*6.6,68,4,101,shine);
      for(let j=i;j<3;j++){
        const [l,h,r]=a.points[j];
        const from=j===i?mix(l,r,f):l;
        rect(min(from,r)-4,h-16,Math.abs(r-from)+8,31,'#786060');
        for(let q=1;q<=12;q++)rect(mix(from,r,q/13),h+9*sin(2*q+j)-3,4,7,'#b9937a')
      }
      const bx=mix(x,ex,f);
      rect(bx-12,y-17,24,34,tint);rect(bx-9,y-12,18,24,ink);
      for(let q=0;q<5;q++)rect(bx+(i===1?-20:12),y-13+q*6,8,4,shine);
      handle(bx,y)
    }else{
      // A slack belt links three pulleys. Each new span stays in place.
      for(let j=0;j<=i;j++){
        const [l,h,r,b]=a.points[j];
        line(l,h,j<i?r:u,j<i?b:v,ink,8);
        line(l,h,j<i?r:u,j<i?b:v,j<i?green:tint,3)
      }
      for(const [x,y] of a.points){
        icon('grip',x-36,y-36,68,steel);icon('grip',x-31,y-31,58,ink);
        icon('grip',x-26,y-26,48,steel);icon('nut',x-9,y-9,18,shine)
      }
      snap();handle(u,v)
    }
    if(done)icon('check',168,15,24,green);
    ui.restore()
  }
  function bay(L,now){
    const {l,t,aw,ah,bx,by,z}=L;
    const a=S.task(),r=S.record(),tyre=S.state.selected===4;
    if(r.bench&&a){bench(L,a,now);return}
    const state=S.parts(),age=effect?now-effect.start:9999,isTest=effect?.kind==='test'&&age<1100;
    state.running=!!rev||isTest||r.paid;state.time=reduce?0:rev?(now-rev.t)*(.00042+.00061*cursor(now)):Math.floor(now/100)*.1;
    if(drag?.mode==='pour')state.fluid=mix(r.fluid,1,fill(now));
    if(a?.part==='cap'&&turning(a)&&drag)state.cap=0;
    const pulling=a&&drag?.moved&&drag.mode==='pull';
    if(pulling){
      if(a.part==='plug')state.plugs[drag.i]=1;
      else if(a.part==='lead')state.cables[r.step===0?1:0]=0;
      else state[a.part]=1
    }
    board||=canvas(360,236);
    const key=(tyre?'wheel':'motor')+JSON.stringify({...state,time:state.running?state.time:0});
    if(cache!==key){
      const ctx=board.getContext('2d');ctx.save();ctx.imageSmoothingEnabled=false;
      (tyre?WheelBay:Bay).paint(ctx,state);ctx.restore();cache=key
    }
    rect(l-2,t-2,aw+4,ah+4,ink);frame(l-2,t-2,aw+4,ah+4,edge);
    ui.save();ui.imageSmoothingEnabled=false;
    const shake=reduce?0:rev?Math.sin(now*.14)*cursor(now)*2:isTest?Math.sin(now*.11)*(1-age/1100)*2:0;
    ui.drawImage(board,bx,by+shake,360*z,236*z);
    if(a&&!tyre){
      // Keep the car readable, but subdue everything outside the open
      // assembly instead of marking every functional part at once.
      const [x,y,w,h]=zones[S.state.selected],left=x-12,top=y-12;
      const right=x+w+12,bottom=y+h+12;
      const veil=(x,y,w,h)=>{if(w>0&&h>0)rect(bx+x*z,by+y*z,w*z,h*z,'#100d2090')};
      veil(0,0,360,top);veil(0,bottom,360,236-bottom);
      veil(0,top,left,bottom-top);veil(right,top,360-right,bottom-top)
    }
    if(!tyre&&over>=0&&!drag&&!rev){
      const [u,v,w,h]=zones[over];
      brackets(bx+u*z,by+v*z,w*z,h*z,cyan,2)
    }
    if(a)guides(L,a,now);
    if(effect&&effect.p&&age>=0&&age<355&&!reduce){
      const [u,v]=effect.p,x=bx+u*z,y=by+v*z,f=age/355;
      ui.save();ui.globalAlpha=1-f;
      const q=10+24*f;
      brackets(x-q,y-q,2*q,2*q,green,3);
      icon('check',x-10,y-10-24*f,20,green);
      ui.restore()
    }
    ui.restore()
  }
  function tray(L,now){
    const [x,y,w,h]=L.gallery,a=S.task(),r=S.record(),cx=x+w/2,cy=y+h/2;
    const c=a?.mode==='fit'?green:a?.mode==='pour'?cyan:gold;
    rect(x,y,w,h,ink);frame(x,y,w,h,edge);
    const tall=h>104&&w>131;
    if(a){
      const size=min(w*.62,h*(tall?.53:.68),a.part==='tyre'?148:99);
      const mid=tall?cy-6:cy;
      brackets(x+2,y+2,w-4,h-4,c,2);
      // The finger can hide the actual socket on a small phone. Echo
      // acceptance in the tool tray, away from the contact point.
      if(drag?.index>=0){
        const done=a.mode!=='pour'||fill(now)>=1;
        const color=done?green:cyan;
        rect(x+2,y+2,w-4,h-4,done?'#98efa921':'#79e4ee1a');
        brackets(x+1,y+1,w-2,h-2,color,3);
        const mark=min(24,h*.28,w*.28);
        icon(done?'check':'drop',x+w-mark-5,y+5,mark,color)
      }
      if(drag?.tray)ui.globalAlpha=.35;
      component(a.part,cx,mid,size,true,a.part==='bottle'?-.2:0);
      ui.globalAlpha=1;

      if(a.mode==='pour')rect(x+3,y+h-6,(w-6)*fill(now),4,cyan)
    }else if(!r.paid){
      if(tall){
        const dial=cursor(now);
        for(let i=0;i<25;i++){
          const fill=i/25<target()-greenZone?lavender:i/25<=target()+greenZone?green:pink;
          rect(x+10+i*(w-20)/25,cy-26-i*.84,(w-20)/25-3,12+i*.84,i<=dial*25?fill:'#342b47')
        }
        if(h>157)type('RPM',cx,cy-72,14,muted,w-14,.5)
      }
      const sy=tall?cy+12:cy-5;
      rect(x+8,sy,w-16,9,edge);rect(x+8+(w-16)*(target()-greenZone),sy,(w-16)*greenZone*2,9,green);
      rect(x+8+(w-16)*(target()-perfectZone),sy,(w-16)*perfectZone*2,9,white);
      rect(x+5+cursor(now)*(w-16),sy-7,6,23,ink);rect(x+7+cursor(now)*(w-16),sy-6,2,21,gold);
      if(tall&&h>125)type('center  +1 bolt',cx,sy+28,13,green,w-14,.5)
    }else{
      const big=min(h*.54,w*.67,70);
      icon('check',cx-big/2,cy-big/2,big,green);
    }
  }
  // A tiny pixel glove demonstrates the gesture without another caption.
  function demo(L,a,now,cx,cy,size){
    const p=path(S.targets()[0],L,a);
    const dx=p.ex-p.x,dy=p.ey-p.y,len=Math.hypot(dx,dy);
    const q=reduce?.45:(now%2400)/2400;
    const run=clamp((q-.14)*1.8);
    const t=drag?drag.progress:a.mode==='pump'?1-Math.abs(2*run-1):run;
    const scale=size/58,dist=25;
    function spot(t){
      if(p.dir)return [p.dir*(sin(t*Math.PI/2)-.5)*39,(.5-cos(t*Math.PI/2))*39];
      return [dx/len*dist*(2*t-1),dy/len*dist*(2*t-1)]
    }
    const [x,y]=spot(t),[ex,ey]=spot(1);
    const color=drag?.index>=0?green:cyan;
    ui.save();ui.translate(cx,cy-5);ui.scale(scale,scale);
    for(let i=0;i<6;i++){
      const [x,y]=spot(i/6);rect(x-2,y-2,4,4,muted)
    }
    arrow(ex,ey,p.dir?Math.PI:Math.atan2(dx,-dy),color);
    ui.translate(Math.round(x),Math.round(y));
    if(!drag&&q>.76)ui.globalAlpha=max(.2,(1-q)*4);
    // Thumb, index finger, curled knuckles and a gold cuff.
    rect(-4,-5,9,26,ink);rect(-10,5,30,20,ink);
    rect(-7,10,5,10,white);rect(-2,-3,5,24,white);
    rect(2,7,15,14,white);rect(0,10,18,9,white);
    rect(7,6,2,7,ink);rect(12,6,2,7,ink);
    rect(0,21,15,5,gold);
    ui.restore()
  }
  function compose(draw,now=time()){
    const s=S.state,j=s.selected,a=S.task(),r=S.record(),job=S.job(),L=layout();
    const {W,H,x,y,l,t,top,sw,tx,ty,tw,tabs,sx,sy,bw,bh,bhit,compact}=L;
    function control(id,label,R,fn){
      if(draw)return;
      let btn;
      button(label,...R,()=>{
        if(btn.used||drag||rev||a!==S.task()||r!==S.record())return;
        fn();if(menu==='pit')updateMenu()
      },id);
      btn=buttons.at(-1)
    }
    function press(id,label,R,fn,c,aria=label){
      control(id,aria,R,fn);
      if(!draw)return;
      const [x,y,w,h]=R,active=hot===id;
      rect(x,y,w,h,active?white:c||'#3d354d');
      type(label,x+w/2,y+h/2-min(15,h*.37)*.5,min(15,h*.37),active||c?ink:white,w-12,.5)
    }
    const resume=()=>{setPause(false);switchMenu('home')};
    const slim=W<580,small=W<395;
    const closeX=x+W-44,header=y+top/2;
    control('leave','Back to drive',[closeX,y,44,top],()=>switchMenu('home'));
    const vx=slim?l+min(111,sw*.31):l+184;
    control('audio',s.sound?'Mute repair sounds':'Enable repair sounds',[vx,header-19,38,38],()=>{s.sound=!s.sound;T.save();sound('tap')});
    if(draw){
      shadow(false);
      rect(-hudBounds.left/k,-hudBounds.top/k,innerWidth/k,innerHeight/k,'#090815ad');
      rect(x+4,y,W-8,H,panel);rect(x,y+5,W,H-10,panel);
      frame(x+1,y+1,W-2,H-2,edge,2);rect(l,y+1,sw*.18,2,gold);
      const sz=small?18:slim?21:28;
      icon('engine',l,header-sz/2,sz,gold);
      type('pit stop',l+sz+7,header-(slim?7:10),slim?14:20,white,vx-l-sz-8);
      icon(s.sound?'sound':'quiet',vx+10,header-9,18,hot==='audio'?white:s.sound?cyan:muted);
      const totalW=min(246,closeX-vx-43);
      money(closeX-4,header-16,totalW,true);
      icon('close',closeX+10,header-10,20,hot==='leave'?pink:white);
      bay(L,now)
    }
    for(const [index,i] of S.roadOrder.filter(S.enabled).entries()){
      const X=tx+tw*index,w=tw-4,h=tabs,active=!pump&&j===i,part=S.jobs[i],c=active?gold:hot==='slot'+i?white:S.available(i)?S.color(i):muted;
      control('slot'+i,'Repair '+part.name,[X,ty,w,h],()=>open(i));
      if(!draw)continue;
      rect(X,ty,w,h,active?'#493943':hot==='slot'+i?'#3f3446':well);
      if(active)rect(X,ty,w,2,gold);
      rect(X,ty+h-4,w,4,ink);rect(X,ty+h-4,w*S.health(i),4,S.color(i));
      const sz=min(26,h*.53);
      icon(part.symbol,X+(w-sz)*.5,ty+(h-sz)*.5-2,sz,c);
      if(s.records[i].paid)icon('check',X+w-14,ty+3,11,green);
      else if(S.available(i)){
        const px=X+w-11;rect(px,ty+5,7,7,gold);rect(px+3,ty+6,1,3,ink);rect(px+3,ty+10,1,1,ink)
      }
    }
    const fuelX=tx+tw*S.openCount(),tank=d.fuel/T.capacity;
    const colour=!d.fuel?pink:d.fuel<=T.reserve?gold:cyan;
    press('fuel','fuel',[fuelX,ty,tw-4,tabs],()=>{pump=true},pump?colour:null,'Fuel tank');
    if(draw)rect(fuelX,ty+tabs-4,(tw-4)*tank,4,pump?ink:colour);
    if(pump){
      const height=max(44,bhit),bottom=sy+bh-height,low=d.fuel<=T.reserve,due=S.recommend(),canFill=T.canRefuel();
      const age=receipt?now-receipt.at:Infinity,confirming=age<2400&&!low;
      const wear=S.loss(),loss=Math.round(100*(1-T.fuelFactor()));
      const change=(from,to)=>T.dec(from)+' to '+T.dec(to)+' CR/s';
      const gain=loss?change(T.rate(),T.rate()/T.fuelFactor()):confirming&&receipt.gain;
      const remaining=wear?'wear -'+wear+'% CR':'no wear loss';
      if(draw){
        type('fuel tank',sx,sy+4,16,white,bw*.55);
        type(T.litres(d.fuel)+' / 48 L',sx+bw,sy+4,15,colour,bw*.44,1);
        const line=bottom-sy,tight=line<78;
        const unit=bw/20;
        const shown=reduce||age>=460?tank:mix(receipt.start,tank,smooth(clamp(age/460)));
        for(let i=0;i<20;i++){
          const left=sx+unit*i;
          rect(left,sy+(tight?22:27),unit-2,tight?6:8,i<3?'#71354a':edge);
          rect(left,sy+(tight?22:27),(unit-2)*clamp(shown*20-i),tight?6:8,i<3?gold:cyan)
        }
        const status=confirming?'+'+T.dec(receipt.litres)+' L':!d.fuel?'reserve drive':low?'low fuel':'fuel OK';
        type(status,sx,sy+(tight?30:42),13,colour,bw*.49);
        type(gain?remaining:confirming?T.dec(T.rate())+' CR/s':wear?remaining:'no penalty',sx+bw,sy+(tight?30:42),13,low||wear?gold:white,bw*.49,1);
        if(line>=94&&(!gain||line>=120)){
          const row=sy+59+(line-94)*.21;
          type(T.rangeKm()+' km range',sx,row,14,cyan,bw*.50);
          type(T.consumption()+' L/100 km',sx+bw,row,13,white,bw*.47,1)
        }
        if(gain){
          type(gain,sx,sy+(line>=120?line*.69:tight?46:58),14,green,bw);
          if(line>=120)type(low?'Fuel -'+loss+'%  /  free fill':'Tank full',sx,sy+line*.85,12,muted,bw)
        }else if(line>=120){
          const distance=(d.fuel-T.reserve)*100/T.consumption();
          const hours=distance*3/T.cruiseSpeed();
          const hint=hours>=T.cap()?'Enough for '+T.cap()+'h away':(hours<1/60?'<1':floor(hours*60))+' min away to reserve';
          type(hint,sx,sy+line*.69,13,white,bw);
          type(d.level[0]<50?'Engine L'+(floor(d.level[0]/5)+1)*5+' saves fuel':'Best fuel economy',sx,sy+line*.85,12,muted,bw)
        }
      }
      press('refuel',!canFill?'full':low?'fill free':'free top-up',[sx,bottom,due>=0&&!low||drive.pause?bw*.55-5:bw,height],()=>{
        const litres=T.capacity-d.fuel,before=T.rate();
        if(T.refuel()){
          receipt={at:performance.now(),litres,gain:low&&change(before,T.rate()),start:1-litres/T.capacity};
          sound('tap')
        }
      },canFill&&low?green:null,'Refuel');
      const fillButton=controlById('refuel');
      if(fillButton){
        if(!draw&&!canFill)disableControl(fillButton,'true');
        const label=gain?(low?'Free fill. ':'Tank full. ')+gain+'. '+remaining:!canFill?'Tank full':'Optional free top-up';
        describeControl(fillButton,label)
      }
      if(due>=0&&!low){
        const part=S.jobs[due];
        press('next','fix '+part.short,[sx+bw*.55,bottom,bw*.45,height],()=>open(due),gold,'Next repair');
        if(!draw)describeLast(part.name+' +'+T.dec(S.quote(due))+' CR/s')
      }else if(drive.pause)press('drive','resume',[sx+bw*.55,bottom,bw*.45,height],resume,null,'Resume drive');
      return
    }
    if(!draw&&a){
      if(fromTray(a)){
        const i=S.targets()[0];
        control('spare',a.mode==='pour'?'Fill coolant':'Drag new '+a.part,L.gallery,()=>miss('drag spare to part'));
        hook(L,a,i,true)
      }else for(const i of visible(a)){
        control('target'+i,a.title+' '+(i+1),hitbox(L,a,i),()=>miss(actions[a.mode]||a.title));hook(L,a,i)
      }
    }
    const part=S.suggested(),fitted=r.installed>=0,can=part>=0&&S.can(part);
    const live=S.available(j),next=S.recommend(),testing=live&&!a;
    const spare=a&&fromTray(a),slot=spare||testing||r.paid;
    const X=compact&&slot?sx+bw*.32:sx,w=sx+bw-X,h=bh-bhit-6;
    const footer=live&&!testing&&!drive.pause;
    let rewardLine;
    if(draw){
      if(slot)tray(L,now);
      const fs=compact?min(15,h*.174):min(21,bh*.05);
      const title=r.paid?S.jobs[j].short+(r.perfect?' perfect':' fixed'):testing?'test run':job.name;
      type(title,X,sy+2,fs,r.paid?green:live?gold:white,w*.68);
      const many=a&&a.points.length>1;
      const amount=r.paid?S.pending()+' left':many?S.count()+'/'+a.points.length:Math.round(S.health(j)*100)+'%';
      type(amount,X+w,sy+4,fs*.81,S.color(j),w*.245,1);
      const units=r.bench?job.tasks[0].points.length:job.tasks.length;
      const seg=(w+4)/units,py=sy+(compact?h*.26:bh*.102);
      const at=r.bench?a?S.count():units:r.step;
      if(!live){
        rect(X,py,w,4,'#463c55');rect(X,py,w*S.health(j),4,S.color(j))
      }else for(let i=0;i<units;i++){
        rect(X+i*seg,py,seg-4,4,i<=at?i<at?green:gold:edge)
      }
      const bad=now<badUntil&&live;
      const sub=r.paid?('+'+T.fmt(r.prize)+' CR  +'+(r.perfect?2:1)+' bolt'+(r.perfect?'s':'')):
        !live?next>=0?S.jobs[next].short+' due':drive.pause?'drive paused':'next  '+timeText(S.wait()):
        bad?warning:testing?'release in green':
        drag?.index>=0?((a.mode==='pour'||a.mode==='seal')&&fill(now)<1?'hold steady':'release'):
        a.mode==='pump'&&drag?.primed?'push down':a.part==='lead'||r.bench?a.title:actions[a.mode];
      const guide=compact&&a&&!slot&&!r.bench&&a.mode==='pull'&&a.part==='plug'&&!drag&&!keyboard&&!GamepadInput.active;
      const cue=guide?'Drag the plug up':sub;
      const gain=live?S.quote(j):effect?.gain;
      const space=guide?min(w*.25,h*.9):0;
      if(guide)demo(L,a,now,X+w-space/2,sy+h*.64,min(56,space));
      type(cue,X,sy+(compact?h*.41:bh*.143),compact?min(15,h*.164):min(18,bh*.042),bad?pink:drag?.index>=0?green:white,w-space);
      if(!slot&&!compact){
        const size=min(78,bh*.22),mid=sy+bh*.428;
        if(a)demo(L,a,now,X+w/2,mid,size);
        else icon(job.symbol,X+w/2-size/2,mid-size/2,size,muted)
      }
      const v=sy+(compact?h*.72:bh*.68),sz=compact?min(13,h*.145):min(16,bh*.04);
      const reward=(gain?'+'+T.dec(gain)+(d.boost?' CR/s base • ':' CR/s • '):'')+(r.bench?'+2 kits':'+1 kit');
      const msg=r.paid&&fitted?T.upgrades[r.installed]+' fitted':r.paid?reward+(r.shortcut?'  •  -20% km':can?'':'  •  save for parts'):
        !live?'':GamepadInput.active?testing?'hold A':'hold A + D-pad':
        keyboard&&a?'space + arrows':reward;
      if(T.notice.failed&&now<T.notice.until)type(T.notice.text,X,v,sz,pink,w);
      else if(footer&&msg===reward)rewardLine=reward;
      else type(msg,X,v,sz,r.paid&&fitted?green:cyan,w-space)
    }
    const yb=sy+bh-bhit,ww=compact?bw*.354:bw*.375;
    if(testing){
      press('test',rev?'release':'hold to rev',[sx,yb,bw,bhit],()=>miss('hold • release in green'),green,'Start engine');
      if(!draw)throttle(buttons.at(-1))
    }else if(r.paid&&!fitted&&can||footer){
      const garageW=48;
      press('garage','',[sx,yb,garageW-4,bhit],()=>Book.open(0),null,'Open garage');
      if(draw)icon('garage',sx+(garageW-4)*.5-9,yb+bhit*.5-9,18,hot==='garage'?ink:green);
      if(live){
        if(draw&&rewardLine)type(rewardLine,sx+garageW+6,yb+bhit/2-7,14,cyan,bw-garageW-10)
      }else press('fit','fit '+T.upgrades[part]+'  '+S.cost(part)+(S.cost(part)===1?' kit':' kits'),[sx+garageW,yb,bw-garageW,bhit],()=>S.fit(part),gold,'Fit '+T.upgrades[part]+' with kits')
    }else{
      press('garage','garage',[sx,yb,!live&&next>=0||drive.pause?ww-5:bw,bhit],()=>Book.open(0),null,'Open garage');
      if(!live&&next>=0)press('next','next repair',[sx+ww,yb,bw-ww,bhit],()=>open(next),gold,'Next repair');
      else if(drive.pause)press('drive','resume',[sx+ww,yb,bw-ww,bhit],resume,live?gold:green,'Resume drive')
    }
    if(draw&&a&&!r.bench&&drag?.moved){
      const g=drag,which=a.part||'lead',f=min(1,Math.hypot(g.x-g.x0,g.y-g.y0)/48);
      const size=max(26,min(170,L.z*sizes[which]*(1+f*.23)));
      if(!turning(a)&&!(g.mode==='pour'&&g.index>=0)){
        ui.save();shadow();
        if(g.mode==='open'||g.mode==='close'||which==='lead'){
          const c=g.index>=0?green:gold;
          stripe(g.x-7,g.y-9,14,18,c);rect(g.x-4,g.y-3,8,2,ink);rect(g.x-4,g.y+2,8,2,ink)
        }else component(which,g.x,g.y-(g.tray?size*.51:0),size,g.mode!=='pull');
        const c=g.index>=0?green:gold;
        stripe(g.x-4,g.y-4,9,9,c);ui.restore()
      }
    }
  }
  const key=()=>[pump,d.fuel>T.reserve,T.canRefuel(),drive.pause,S.openCount(),S.state.selected,S.record().step,S.record().bits,S.record().paid,S.record().installed,S.available(),S.recommend(),S.suggested(),S.state.kits,d.level.join()].join('|');
  function attach(backing){
    drag=null;stopRev();over=-1;stamp=key();compose(false);
    if(!backing||S.state.selected===4||S.record().bench)return;
    const {bx,by,z}=layout();
    function pick(e){
      if(drag||rev)return -1;
      const u=((e.clientX-hudBounds.left)/k-bx)/z,v=((e.clientY-hudBounds.top)/k-by)/z;
      return zones.findIndex(([x,y,w,h],j)=>S.enabled(j)&&j!==S.state.selected&&u>=x&&u<=x+w&&v>=y&&v<=y+h)
    }
    backing.addEventListener('pointermove',e=>{
      const i=pick(e);if(i===over)return;
      over=i;backing.style.cursor=i<0?'':'pointer';dirty=true
    });
    backing.addEventListener('pointerleave',()=>{over=-1;dirty=true});
    backing.addEventListener('click',e=>{const i=pick(e);if(i>=0)open(i)})
  }
  function draw(now){
    if(!drag&&!rev&&key()!==stamp)placeButtons();
    compose(true,now)
  }
  return {open,layout,attach,draw,change,path,rpmTime,busy:()=>!!(drag||rev)}
})();
