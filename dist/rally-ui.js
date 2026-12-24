'use strict';
// The same rectangles drive the canvas and the focusable HTML controls.
// Holding a pedal and steering are independent, including on touchscreens.
const RallyUI=(()=>{
  let selected=0,invalid=false;
  const held=new Map(),keys=new Set();
  const stick={turn:0,brake:0,push:0};
  const colors=['#8de6bd','#ffb47c','#8edaf4'];
  const lap=ms=>(ms/1000).toFixed(2)+'s';
  const unit=n=>n+(n===1?' bolt':' bolts');
  const idle=()=>{Rally.dismiss();switchMenu('home')};
  function open(){
    if(Rally.running())return;
    invalid=false;
    Rally.dismiss();switchMenu('rally')
  }
  function choose(step){
    invalid=false;selected=mod(selected+step,Rally.tracks.length);updateMenu()
  }
  function begin(paid){
    if(!Rally.start(selected,paid)){invalid=true;updateMenu()}
  }
  function sample(){
    const down=(...codes)=>codes.some(k=>keys.has(k));
    const right=down('arrowright','d','l'),left=down('arrowleft','a','j');
    let turn=+right-left,steering=left||right;
    let brake=down('arrowdown','s',' '),push=down('arrowup','w');
    for(const src of held.values()){
      if(src.axis!==undefined){turn+=src.axis;steering=true}
      if(src.id==='brake')brake=true;
      if(src.id==='gas')push=true
    }
    // Keep a deliberate touch or key press in control of that axis.
    if(!steering)turn=stick.turn;
    if(!brake&&!push){brake=stick.brake||false;push=stick.push||false}
    Object.assign(Rally.control,{turn:min(1,max(-1,turn)),brake,push});dirty=true
  }
  function pad(turn=0,brake=0,push=0){
    if(!Rally.running()||Rally.state.paused||document.hidden)return;
    if(turn===stick.turn&&brake===stick.brake&&push===stick.push)return;
    Object.assign(stick,{turn,brake,push});sample()
  }
  function release(){
    held.clear();keys.clear();
    stick.turn=stick.brake=stick.push=0;
    sample()
  }
  function hold(el,id){
    el.style.touchAction='none';
    el.addEventListener('pointerdown',e=>{
      if(!Rally.running()||Rally.state.paused||e.button!==0)return;
      e.preventDefault();
      el.setPointerCapture?.(e.pointerId);
      const axis=id==='left'?-1:id==='right'?1:id==='drag'?0:undefined;
      held.set(e.pointerId,{id,axis,start:e.clientX});sample()
    });
    el.addEventListener('pointermove',e=>{
      const src=held.get(e.pointerId);
      if(!src)return;
      if(src.id==='drag'){
        const delta=e.clientX-src.start;
        const span=min(104,innerWidth*.165);
        src.axis=Math.sign(delta)*clamp((Math.abs(delta)-3)/span);
        sample()
      }else if(src.id==='left'||src.id==='right'){
        const x=(e.clientX-hudBounds.left)/k;
        src.axis=x<controls().middle?-1:1;
        sample()
      }
    });
    for(const event of ['pointerup','pointercancel','lostpointercapture'])
      el.addEventListener(event,e=>{if(held.delete(e.pointerId))sample()})
  }
  function key(e){
    const c=e.key.toLowerCase(),s=Rally.state;
    if(c==='tab'){keyboard=true;return}
    if(!s||s.paused){
      if(e.repeat)return;
      if(c==='escape'){
        if(s)Rally.pause(false);else idle()
      }else if(!s&&!Rally.receipt&&(c==='arrowright'||c==='arrowleft')){
        choose(c==='arrowright'?1:-1)
      }else if(!s&&!Rally.receipt&&c==='enter'&&document.activeElement?.tagName!=='BUTTON'&&Rally.unlocked(selected)){
        begin(false)
      }else if(s&&c===' '&&document.activeElement?.tagName!=='BUTTON')Rally.pause(false);
      else return
    }else{
      if(['arrowleft','arrowright','arrowdown','arrowup','w','a','s','d','j','l',' '].includes(c)){
        keys.add(c);sample()
      }else if(!e.repeat&&(c==='v'||c==='c'))Rally.camera();
      else if(!e.repeat&&(c==='escape'||c==='p'))Rally.pause();
      else if(!e.repeat&&c==='m')toggleRadio();
      else return
    }
    e.preventDefault()
  }
  window.addEventListener('keyup',e=>{if(keys.delete(e.key.toLowerCase()))sample()});
  const freeze=()=>{if(Rally.running())Rally.pause()};
  window.addEventListener('blur',freeze);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)freeze()});
  const controls=()=>{
    const size=min(82,hw*.18,hh*.175),x=min(44,hw*.04);
    return {size,x,y:hh-min(42,hh*.049)-size,middle:x+size+4}
  };
  function driveHUD(ink,s){
    const {size,x,y}=controls(),track=Rally.tracks[s.i],c=colors[s.i];
    const top=min(32,hh*.039),h=min(52,max(42,hh*.088));
    const input=Rally.control,controller=typeof GamepadInput!=='undefined'&&GamepadInput.active;
    if(!ink){
      held.clear();sample();
      // The glass is also an analogue touch surface. Place it before the
      // discrete controls in hit order, and keep it out of tab navigation.
      const glass=document.createElement('div');
      glass.style.cssText='position:absolute;inset:0;pointer-events:auto;';
      hold(glass,'drag');nav.appendChild(glass)
    }
    function padButton(id,name,active,col,r,fn){
      const [a,b,w,v]=r;
      if(!ink){
        button(name,a,b,w,v,fn||(()=>{}),'race-'+id);
        if(!fn)hold(buttons[buttons.length-1],id);
        return
      }
      const shade=active?'#1a1120':hot==='race-'+id?white:col;
      rect(a,b,w,v,active?col:'#100e20b8');rect(a,b+v-3,w,3,col);
      const u=min(w,v)*.47;
      if(id==='brake'||id==='gas')type(id,a+w/2,b+v/2-7,min(16,w*.19),shade,w-6,.5);
      else icon(id,a+(w-u)/2,b+(v-u)/2,u,shade)
    }
    if(ink)shadow(false);
    if(ink&&controller&&!hudBounds.touch){
      // Keep the touch hit areas in place when switching inputs mid-run.
      const base=y+size-8,mid=x+size+4;
      rect(x,base,2*size+8,5,'#272139');
      rect(mid-1,base-2,2,9,ash);
      rect(mid+size*input.turn-3,base-4,6,13,cyan);
      const pedal=(left,name,amount,color)=>{
        type(name,left,base-20,12,color);
        rect(left,base,size,5,'#272139');
        rect(left,base,size*amount,5,color)
      };
      pedal(hw-x-2*size-8,'LT',input.brake,pink);
      pedal(hw-x-size,'RT',input.push,green)
    }else{
      padButton('left','Steer left',input.turn<-.05,white,[x,y,size,size]);
      padButton('right','Steer right',input.turn>.05,white,[x+size+8,y,size,size]);
      padButton('brake','Brake',input.brake,pink,[hw-x-2*size-8,y,size,size]);
      padButton('gas','Accelerate',input.push,green,[hw-x-size,y,size,size])
    }
    padButton('pause','Pause Rally',false,white,[hw-x-h,top,h,h],()=>Rally.pause());
    padButton('cockpit','Switch Rally camera',drive.cam===5,cyan,[hw-x-2*h-6,top,h,h],Rally.camera);
    if(!ink)return;
    const left=track.limit-s.time,small=hw<600,scale=small?19:25;
    const w=hw-x*2-2*h-18;
    shadow();
    type(left.toFixed(1)+'s',x,top+2,scale,left<6?pink:gold,w*.5);
    type(Math.ceil(track.length-s.distance)+' m',x+w,top+7,small?13:16,white,w*.45,1);
    shadow(false);
    rect(x,top+h-9,w,5,'#272139');rect(x,top+h-9,w*clamp(s.distance/track.length),5,c);
    for(let i=1;i<=2;i++)rect(x+w*i/3-1,top+h-11,3,9,s.gate>=i?gold:white);
    shadow();
    const cx=hw*.5;
    type(Math.round(s.speed*3.6),cx,y+size*.5-17,small?20:27,s.off?pink:cyan,hw*.16,.5);
    type('km/h',cx,y+size*.5+12,11,white,60,.5);
    const line=top+h+12;
    if(s.countdown>0||s.time<.72){
      const go=s.countdown<=0;
      type(go?'GO':Math.ceil(s.countdown),cx,hh*.31,hh<400?35:53,go?green:gold,130,.5);
      const hint=controller?'L steer  •  LT brake  RT gas':hudBounds.touch?'drag to steer':'steer  < >   •   gas W   brake S';
      if(!go)type(hint,cx,hh*.31+(hh<400?46:68),13,white,hw*.85,.5)
    }else{
      // The navigator looks farther ahead. The sign follows the upcoming
      // bend, not the car's current direction or the player's steering.
      const f=Special.slope,d=s.distance,v=s.speed;
      const lead=(Trip.data.level[1]?1.22:.86)*v;
      const bend=f(s.i,d+lead)-f(s.i,d);
      if(Math.abs(bend)>.038){
        const shade=Math.abs(bend)>.22?gold:c;
        icon(bend<0?'left':'right',cx-14,line,28,shade);
        if(Math.abs(bend)>.22)type('!',cx+19,line+7,14,gold)
      }
      if(s.off||s.flash>0)type(s.flash>0?'+1s':'edge',x,line,15,pink);
      else if(s.showSplit)type((s.split>=0?'-':'+')+Math.abs(s.split).toFixed(1)+'s',x,line,16,s.split>0?green:pink)
    }
    shadow(false)
  }
  // Sample the real course spline. Compact elevation-like profile with the
  // bends exaggerated sideways so a one-kilometre stage fits a phone.
  function route(i,x,y,w,h,c){
    const pts=[],track=Rally.tracks[i];
    for(let j=0;j<=120;j++)pts.push(Special.line(i,j/120*track.length));
    const lo=min(...pts),scale=(h-14)/max(1,max(...pts)-lo);
    rect(x,y,w,h,'#201e31');
    for(let u=0;u<w;u+=18)for(let v=0;v<h;v+=12)rect(x+u,y+v,1,1,'#655067');
    const yy=n=>y+7+(n-lo)*scale;
    for(let j=0;j<120;j++){
      const a=yy(pts[j]),b=yy(pts[j+1]);
      rect(Math.round(x+8+j*(w-17)/120),Math.round(min(a,b))-1,Math.ceil((w-17)/120)+1,3+Math.abs(b-a),c)
    }
    rect(x+5,yy(pts[0])-3,7,7,white);
    rect(x+w-12,yy(pts[120])-4,8,8,gold)
  }
  function draw(ink){
    const s=Rally.state,result=Rally.receipt;
    if(s&&!s.paused){driveHUD(ink,s);return}
    const i=s?.i??result?.i??selected,track=Rally.tracks[i],c=colors[i],d=Trip.data;
    const w=min(414,hw-24),h=min(hh-18,s?183:result?246:314);
    const a=hw>=930?hw-w-margin:(hw-w)/2,b=hh>560&&hw<600?hh-h-24:(hh-h)/2;
    const x=a+16,y=b+14,r=a+w-16,inner=w-32;
    const foot=b+h-62,width=(inner-8)*.5;
    const title=s?'paused':result?result.win?'finish':'time up':'RALLY';
    const color=s?white:result?result.win?green:pink:gold;
    const touch=(id,name,u,v,ww,hh,fn,fill,label,iconId)=>{
      if(!ink){
        if(fn)button(name,u,v,ww,hh,fn,'rally-'+id);
        return
      }
      const on=hot==='rally-'+id;
      if(fill||on)rect(u,v,ww,hh,on?white:fill);
      const fg=on||fill&&fill!=='#332c45'?'#161123':white;
      if(iconId)icon(iconId,u+ww*.5-10,v+hh*.5-10,20,fg);
      else type(label,u+ww/2,v+hh/2-7,min(15,ww*.115),fg,ww-10,.5)
    };
    const first=(name,action,label,tint='#332c45')=>touch('first',name,x,foot,width,46,action,tint,label);
    const second=(name,action,label,tint=c)=>touch('second',name,r-width,foot,width,46,action,tint,label);
    if(ink){
      shadow(false);
      rect(0,0,hw,hh,'#0c081837');rect(a,b,w,h,'#151222f8');
      rect(a,b,w,3,'#4e425c');rect(a,b,w*.29,3,color);
      icon('flag',x,y,21,color);type(title,x+31,y+2,18,color);
      if(!s&&!result&&d.rallyWins[i])type(Trip.fmt(d.rallyWins[i])+(d.rallyWins[i]===1?' win':' wins'),x+118,y+5,12,ash,inner-231);
      if(!s){
        icon('nut',r-107,y+1,17,ash);
        type(Trip.fmt(d.bolts),r-85,y+4,13,gold,48)
      }
    }
    if(s){
      if(ink){
        type(track.name,x,y+40,17,c);
        type(!validContext?'graphics paused':s.entry?'retire loses '+unit(s.entry):'practice  •  no fee',x,y+68,13,white,inner)
      }
      first('Retire from Rally',Rally.retire,'retire');
      second('Resume Rally',()=>Rally.pause(false),'resume');
      return
    }
    touch('close','Back to drive',a+w-48,b+5,44,40,idle,null,'','close');
    if(result){
      if(ink){
        type(track.name,x,y+41,17,c,inner*.57);
        type(result.win?lap(result.time):result.remaining+' m left',r,y+40,19,white,inner*.4,1);
        const info=result.win?(result.record?'personal best':'finished')+(result.clean?'  •  clean':'  •  +'+result.hits+'s'):'edge penalties  +'+result.hits+'s';
        type(info,x,y+72,13,ash,inner);
        const prize=result.cr?'+'+Trip.fmt(result.cr)+' CR  +'+unit(result.bolts)+(result.kit?'  +1 kit':''):
          result.bolts?'+1 bolt':result.fee?'-'+unit(result.fee):'free practice';
        type(prize,x,y+102,16,result.win?green:pink,inner);
        const tip=!Trip.stored?'save unavailable':result.shortcut?'tour shortcut  •  -20% km':result.unlocked?Rally.tracks[i+1].name+' unlocked':
          !result.win?(i?'lift before sharp bends':'aim ahead  •  short taps'):
          result.fee?'entry  '+unit(result.fee):'race for CR and bolts';
        type(tip,x,y+131,13,white,inner)
      }
      first('Back to Rally',open,'rally');
      if(result.unlocked)second('Next course',()=>{selected=i+1;open()},'next');
      else if(!result.win)second('Retry free practice',()=>{selected=i;begin(false)},'practice');
      else if(result.kit)second('Fit parts in garage',()=>{Rally.dismiss();Book.open(0)},'garage');
      else second('Return to drive',idle,'drive');
      return
    }
    const unlocked=Rally.unlocked(i),fee=Rally.fee(i),prize=Rally.prize(i);
    const ready=d.bolts>=fee;
    touch('prev','Previous course',x,y+34,44,42,()=>choose(-1),null,'','prev');
    touch('next','Next course',r-44,y+34,44,42,()=>choose(1),null,'','next');
    if(ink){
      const cx=a+w*.5;
      type(track.name,cx,y+43,19,unlocked?c:ash,inner-99,.5);
      for(let j=0;j<3;j++)rect(cx-16+12*j,y+69,8,3,i===j?c:'#574663');
      if(!unlocked)icon('lock',x+43,y+44,16,ash);
      route(i,x,y+86,inner,foot-y-177,unlocked?c:ash);
      type((track.length/1000).toFixed(2)+' km  •  '+track.limit+'s',x,foot-78,13,white,inner*.57);
      if(d.records[i])type('PB '+lap(d.records[i]),r,foot-78,13,c,inner*.4,1);
      else type(['easy','sport','expert'][i],r,foot-78,13,c,inner*.34,1);
      if(unlocked){
        type('race win  '+Trip.fmt(prize.cr)+' CR  +'+unit(prize.bolts),x,foot-53,15,gold,inner);
        const hint=!validContext?'graphics paused':invalid&&!Trip.stored?'save unavailable':!ready?(!d.records[i]?'first practice win  +1 bolt':'earn bolts in jobs'):
          d.season>=3&&!d.cut?'paid win  •  -20% tour km':'clean  +25% CR  +1 kit';
        type(hint,x,foot-27,12,ash,inner)
      }else type('beat '+Rally.tracks[i-1].name+' to unlock',cx,foot-46,14,ash,inner,.5)
    }
    if(unlocked){
      first('Free practice',()=>begin(false),'practice',ready?'#332c45':c);
      second('Enter Rally for '+unit(fee),ready?()=>begin(true):null,'race -'+unit(fee),ready?gold:'#75687d')
    }else{
      touch('locked','Previous Rally',x,foot,inner,46,()=>choose(-1),'#332c45','previous course')
    }
  }
  return {open,draw,key,release,pad}
})();
