'use strict';
// Input and drawing share the same transform into a 360 × 236 work surface.
const Pit=(()=>{
  const S=Service,T=Trip,d=T.data;
  const zones=[[105,68,150,76],[32,78,66,79],[267,91,67,71],[178,177,73,32]];
  let over=-1;
  const panel='#171524',edge='#534859',ink='#110f19',well='#242132',muted='#c4bbd1',orange='#ffb06e';
  const sizes={clip:28,plug:26,battery:64,filter:62,tyre:171,cap:25,bottle:45,nut:14,lead:28};
  let drag=null,effect=null,badUntil=0,stamp='',audio=null;
  let board,tile,cache='';
  function open(j=S.recommend()>=0?S.recommend():S.state.selected){
    drag=effect=null;badUntil=0;S.select(j);switchMenu('pit')
  }
  function change(n){open(mod(S.state.selected+n,5))}
  function layout(){
    const wide=hw>650||hw>460&&hh<470;
    const W=min(hw-12,wide?min(1150,hh*1.98):555);
    const H=min(hh-12,wide?max(356,W*.613):W*1.75+40);
    const x=(hw-W)/2,y=(hh-H)/2,p=H<400?8:W<510?10:15;
    const top=min(64,max(42,H*.09)),l=x+p,t=y+top,sw=W-p*2,h=H-top-p;
    const tabs=wide?max(38,min(73,h*.14)):min(67,max(36,h*.101));
    const gap=wide?min(16,sw*.018):8;
    const aw=wide?min(sw*.69,(h-tabs-6)*360/236):sw;
    const ah=wide?h-tabs-6:min(sw*236/360,h-tabs-123);
    const z=min(aw/360,ah/236),bx=l+(aw-z*360)/2,by=t+(ah-z*236)/2;
    const tx=l,ty=t+ah+6,tw=aw/5;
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
  const idle=()=>!S.available(S.state.selected)&&!S.record().paid;
  const variant=()=>S.variant(S.state.selected);
  const target=()=>[.48,.65,.56,.71][variant()];
  const greenZone=.24,perfectZone=.075;
  const cursor=n=>rev?clamp((n-rev.t-130)/1540):0;
  const rpmTime=()=>130+target()*1540;
  function miss(text){
    warning=text;badUntil=time()+1350;dirty=true
  }
  function throttle(b){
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
      if(S.test(delta<=perfectZone)){
        effect={kind:'test',start:time()};sound('test');updateMenu()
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
    const p=a.points[i];
    if(!S.act(i))return;
    badUntil=0;effect={kind:a.mode,part:a.part,p,start:time()};
    sound(a.mode)
  }
  const turning=a=>['tap','star','turn','twist'].includes(a.mode);
  const fromTray=a=>a.mode==='fit'||a.mode==='pour';
  const actions={
    pull:'pull up',push:'push down',fit:'drag spare to slot',
    open:'slide clips apart',close:'slide clips inward',tap:'turn wrench left',
    star:'turn right • star order',turn:'turn cap left',twist:'turn cap right',pour:'drag bottle • hold'
  };
  const how={pull:'drag up',push:'drag down',fit:'drag to fit',open:'pull apart',close:'push in',
    tap:'swipe left',star:'swipe right',turn:'swipe left',twist:'swipe right',pour:'hold to fill'};
  function visible(L,a){
    // With a side tray, the path to the far plug runs right through
    // the other three. Light one fit socket at a time on wide screens.
    const single=a.part==='plug'&&(k*L.z*36<28||L.wide&&fromTray(a));
    const sockets=S.targets();
    return turning(a)||single?sockets.slice(0,1):sockets
  }
  // One definition supplies the drawing, pointer test and keyboard tool.
  function path(i=S.targets()[0],L=layout(),a=S.task()){
    if(!a)return;
    const {bx,by,z,gallery}=L,[u,v]=a.points[i];
    const cx=bx+u*z,cy=by+v*z;
    let x=cx,y=cy,ex=cx,ey=cy,dir=0,r=0;
    if(turning(a)){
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
    const width=part==='plug'&&k*L.z*36>=28?min(side,35*L.z):
      a.mode==='open'||a.mode==='close'?min(side,59*L.z):side;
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
    for(const i of visible(L,a)){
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
    if(!drag||drag.mode!=='pour'||drag.index<0)return 0;
    return clamp((now-drag.since)/(1150+variant()*90))
  }
  function hook(L,a,i,tray=false){
    const b=buttons[buttons.length-1],track=path(i,L,a);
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
      if(!g.moved||g.index<0||a.mode==='pour'&&!full){
        miss(a.mode==='pour'&&g.index>=0?'hold until full':tray?'drag to brackets':how[a.mode])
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
        const step=tray?(pad?24*L.z:12/k):6/k;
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
    for(const i of visible(L,a)){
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
  function badges(L,now){
    const j=S.state.selected,live=S.available(j),loss=S.loss(),color=S.color(j);
    const {bx,by,z}=L,sz=min(14,max(10,z*11)),x=bx+5,y=by+5,w=360*z-10;
    const label=live?S.reason(j):S.record().paid?'serviced':'on the road';
    const barW=min(w*.62,max(74,(label.length+1)*sz*.815)),height=sz+10;
    rect(x,y,barW,height,'#0c0913e6');rect(x,y,3,height,color);
    type(label,x+7,y+5,sz,live?gold:green,barW-11);
    const stat=loss?'-'+loss+'% CR':'100% CR',statW=min(w-barW-4,9+stat.length*sz*.84);
    rect(x+w-statW,y,statW,height,'#0c0913e6');
    type(stat,x+w-5,y+5,sz,loss?pink:green,statW-8,1)
  }
  function bay(L,now){
    const {l,t,aw,ah,bx,by,z}=L;
    const a=S.task(),r=S.record(),tyre=S.state.selected===4;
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
    if(!tyre&&over>=0&&!drag&&!rev){
      const [u,v,w,h]=zones[over];
      brackets(bx+u*z,by+v*z,w*z,h*z,cyan,2)
    }
    badges(L,now);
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
      const isPart=a.mode==='fit'||a.mode==='pour';
      if(isPart)brackets(x+2,y+2,w-4,h-4,c,2);
      if(tall){
        for(let i=1;i<8;i++)rect(x+w*i/8,y+7,1,h-14,'#211d2b');
        for(let i=1;i<5;i++)rect(x+7,y+h*i/5,w-14,1,'#211d2b')
      }
      const pic=a.part||'clip';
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
      if(a.mode==='star'){
        // Tightening skips one lug at a time. Show the actual pattern
        // and mark completed lugs so each turn has a visible payoff.
        const nodes=a.points.map(([u,v])=>[cx+(u-180)*size/56,mid+(v-122)*size/56]);
        const next=S.targets()[0],d=max(8,size*.19);
        for(let i=0;i<5;i++){
          const [u,v]=nodes[i],[a,b]=nodes[(i+2)%5];
          for(let t=0;t<1;t+=.045)rect(mix(u,a,t)-1,mix(v,b,t)-1,3,3,'#51455b')
        }
        nodes.forEach(([u,v],i)=>{
          const on=!!(r.bits&(1<<i));
          icon(on?'check':'nut',u-d/2,v-d/2,d,on?green:i===next?gold:muted);
          if(i===next)brackets(u-d*.75,v-d*.75,d*1.5,d*1.5,gold,1)
        })
      }else component(pic,cx,mid,size,true,pic==='bottle'?-.2:0);
      ui.globalAlpha=1;
      if(tall)type(how[a.mode],cx,y+h-24,13,c,w-14,.5);
      if(a.mode==='pour')rect(x+3,y+h-6,(w-6)*fill(now),4,cyan)
    }else if(idle()){
      const sz=min(54,h*.46,w*.5);
      icon('lock',cx-sz/2,cy-sz/2-(tall?10:0),sz,muted);
      if(tall)type('standby',cx,cy+sz*.52,14,muted,w-12,.5)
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
      const big=min(h*.44,w*.67,70);
      icon('check',cx-big/2,cy-big/2-(tall?14:0),big,green);
      if(tall)type(r.perfect?'perfect tune':'all clear',cx,cy+big*.54,14,green,w-12,.5)
    }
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
      btn=buttons[buttons.length-1]
    }
    function press(id,label,R,fn,c,aria=label){
      control(id,aria,R,fn);
      if(!draw)return;
      const [x,y,w,h]=R,active=hot===id;
      rect(x,y,w,h,active?white:c||'#3d354d');
      type(label,x+w/2,y+h/2-min(15,h*.37)*.5,min(15,h*.37),active||c?ink:white,w-12,.5)
    }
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
      if(W>=620&&s.kits>0){
        icon('nut',vx+53,header-9,18,green);
        type(T.fmt(s.kits)+' kits',vx+80,header-7,14,green,W-534)
      }
      const totalW=min(246,closeX-vx-43);
      money(closeX-4,header-16,totalW,true);
      icon('close',closeX+10,header-10,20,hot==='leave'?pink:white);
      bay(L,now)
    }
    for(let i=0;i<5;i++){
      const X=tx+tw*i,w=tw-4,h=tabs,active=j===i,part=S.jobs[i],c=active?gold:hot==='slot'+i?white:S.available(i)?S.color(i):muted;
      control('slot'+i,'Repair '+part.name,[X,ty,w,h],()=>open(i));
      if(!draw)continue;
      rect(X,ty,w,h,active?'#493943':hot==='slot'+i?'#3f3446':well);
      if(active)rect(X,ty,w,2,gold);
      rect(X,ty+h-4,w,4,ink);rect(X,ty+h-4,w*S.health(i),4,S.color(i));
      const sz=min(28,h*.4),side=h<47&&w>92;
      if(h>=47||side)icon(part.symbol,X+(side?7:(w-sz)*.5),ty+(side?(h-sz)*.5:h*.1),sz,c);
      const z=side?sz+13:0;
      type(part.short,X+z+(w-z)*.5,ty+(h>=47?h*.605:h*.5-6),min(14,w*.18),c,w-z-6,.5);
      if(s.records[i].paid)icon('check',X+w-14,ty+3,11,green);
      else if(S.available(i)){
        const px=X+w-11;rect(px,ty+5,7,7,gold);rect(px+3,ty+6,1,3,ink);rect(px+3,ty+10,1,1,ink)
      }
    }
    if(!draw&&a){
      if(fromTray(a)){
        const i=S.targets()[0];
        control('spare',a.mode==='pour'?'Fill coolant':'Drag new '+a.part,L.gallery,()=>miss('drag spare to part'));
        hook(L,a,i,true)
      }else for(const i of visible(L,a)){
        control('target'+i,a.title+' '+(i+1),hitbox(L,a,i),()=>miss(actions[a.mode]));hook(L,a,i)
      }
    }
    const part=S.suggested(),fitted=r.installed>=0,can=part>=0&&S.can(part);
    const X=compact?sx+bw*.32:sx,w=sx+bw-X,h=bh-bhit-6;
    const live=S.available(j),next=S.recommend(),testing=live&&!a;
    const estimate='next fault  '+timeText(Math.ceil(S.wait(j)));
    if(draw){
      tray(L,now);
      const fs=compact?min(15,h*.174):min(21,bh*.05);
      const title=r.paid?'repaired':testing?'test run':job.name;
      type(title,X,sy+2,fs,r.paid?green:live?gold:white,w*.74);
      const amount=a&&a.points.length>1?S.count()+'/'+a.points.length:Math.round(S.health(j)*100)+'%';
      type(amount,X+w,sy+4,fs*.81,S.color(j),w*.245,1);
      const progress=job.tasks,seg=(w+4)/progress.length;
      const py=sy+(compact?h*.26:bh*.102);
      if(!live){
        rect(X,py,w,4,'#463c55');rect(X,py,w*S.health(j),4,S.color(j))
      }else for(let i=0;i<progress.length;i++){
        rect(X+i*seg,py,seg-4,4,'#463c55');
        if(i<=r.step)rect(X+i*seg,py,(seg-4)*(i<r.step?1:a?.mode==='pour'?fill(now):(S.count()+.35)/a.points.length),4,i<r.step?green:gold)
      }
      const bad=now<badUntil&&live;
      const sub=r.paid?('+'+T.fmt(r.prize)+' CR  +'+(r.perfect?2:1)+' bolt'+(r.perfect?'s':'')):
        !live?'healthy • keep driving':bad?warning:testing?rev?'release in green':'hold • release in green':
        drag?.mode==='pour'&&drag.index>=0?(fill(now)>=1?'full • release':'hold steady'):
        drag?.index>=0?'ready • release':
        a.part==='lead'?a.title:actions[a.mode];
      type(sub,X,sy+(compact?h*.38:bh*.138),compact?min(14,h*.157):min(17,bh*.041),bad?pink:drag?.index>=0?green:white,w);
      const v=sy+(compact?h*.695:bh*.667),hh=compact?min(13,h*.145):min(16,bh*.04);
      let msg='+'+T.fmt(S.pay())+' CR  +1 kit';
      if(!live)msg=r.paid&&fitted?T.upgrades[r.installed]+' fitted':r.paid&&r.shortcut?'shortcut  •  -20% km':next>=0?S.jobs[next].short+' • service due':drive.pause?'drive paused':estimate;
      else if(typeof GamepadInput!=='undefined'&&GamepadInput.active)msg=testing?'hold A • center +1 bolt':'hold A + D-pad';
      else if(testing&&compact)msg='center  +1 bolt';
      else if(keyboard&&a)msg='space + arrows';
      type(msg,X,v,hh,r.paid&&fitted?green:cyan,w);
      if(!compact){
        const txt=r.paid?'+1 kit  •  '+T.fmt(s.kits)+' saved':S.crew()?'next kit  '+timeText(S.period()-s.clock):s.levels.filter(Boolean).length+'/5 jobs  •  unlock pit crew';
        type(txt,X,sy+bh*.76,min(14,bh*.036),muted,w)
      }
    }
    const yb=sy+bh-bhit,ww=compact?bw*.354:bw*.375;
    if(testing){
      press('test',rev?'release':'hold to rev',[sx,yb,bw,bhit],()=>miss('hold • release in green'),green,'Start engine');
      if(!draw)throttle(buttons[buttons.length-1])
    }else if(r.paid&&!fitted&&can){
      const garageW=min(47,bw*.17);
      press('garage','',[sx,yb,garageW-4,bhit],()=>Book.open(0),null,'Open garage');
      if(draw)icon('garage',sx+(garageW-4)*.5-9,yb+bhit*.5-9,18,hot==='garage'?ink:green);
      press('fit','fit '+T.upgrades[part]+'  '+S.cost(part)+(S.cost(part)===1?' kit':' kits'),[sx+garageW,yb,bw-garageW,bhit],()=>S.fit(part),gold,'Fit '+T.upgrades[part]+' with kits')
    }else{
      press('garage','garage',[sx,yb,ww-5,bhit],()=>Book.open(0),null,'Open garage');
      if(!live&&next>=0)press('next','next repair',[sx+ww,yb,bw-ww,bhit],()=>open(next),gold,'Next repair');
      else press('drive',drive.pause?'resume':'drive',[sx+ww,yb,bw-ww,bhit],()=>{if(drive.pause)setPause(false);switchMenu('home')},live?gold:green,'Return to road')
    }
    if(draw&&a&&drag?.moved){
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
  const key=()=>[S.state.selected,S.record().step,S.record().bits,S.record().paid,S.record().installed,S.available(),S.recommend(),S.suggested(),S.state.kits,d.level.join()].join('|');
  function attach(backing){
    drag=null;stopRev();over=-1;stamp=key();compose(false);
    if(!backing||S.state.selected===4)return;
    const {bx,by,z}=layout();
    function pick(e){
      if(drag||rev)return -1;
      const u=((e.clientX-hudBounds.left)/k-bx)/z,v=((e.clientY-hudBounds.top)/k-by)/z;
      return zones.findIndex(([x,y,w,h],j)=>j!==S.state.selected&&u>=x&&u<=x+w&&v>=y&&v<=y+h)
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
  return {open,layout,attach,draw,change,path,rpmTime}
})();
