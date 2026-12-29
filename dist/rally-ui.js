'use strict';
// The same rectangles drive the canvas and the focusable HTML controls.
// Holding a pedal and steering are independent, including on touchscreens.
const RallyUI=(()=>{
  let selected=0,invalid=false;
  const held=new Map(),keys=new Set();
  const stick={turn:0,brake:0,push:0};
  function reset(){selected=0;invalid=false;Rally.dismiss()}
  const lap=ms=>(Math.ceil(ms/10)/100).toFixed(2)+'s';
  const unit=n=>n+(n===1?' bolt':' bolts');
  const idle=()=>{Rally.dismiss();switchMenu('home')};
  function open(){
    if(!Trip.career.has('rally')||Rally.running())return;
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
    const {size,x,y}=controls(),track=Rally.tracks[s.i],c=track.color;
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
    const left=max(0,track.limit-s.time),cx=hw*.5,compact=hw<534;
    const w=compact?hw-x*2-2*h-17:min(302,hw*.5-x-85);
    const line=top+h+7,label=hw<690?13:15;
    shadow();
    type(left.toFixed(1)+'s',x,top+3,h*.46,left<6?pink:gold,w*.53);
    type(Math.ceil(track.length-s.distance)+' m',x+w,top+8,label,white,w*.43,1);
    shadow(false);
    rect(x,top+h-9,w,5,'#272139');rect(x,top+h-9,w*clamp(s.distance/track.length),5,c);
    for(let i=1;i<=2;i++)rect(x+w*i/3-1,top+h-11,3,9,s.gate>=i?gold:white);

    // Keep a thumb's width clear on both sides. The rev strip, tach in
    // the cabin, and gear changes share the same transmission state.
    const inset=hw-4*size-2*x-16<153;
    const cy=inset?y-41:y+size*.5,red=s.revs>.92;
    const surface=Special.surface(s.i,s.distance);
    rect(cx-69,cy-27,138,53,'#100e20c7');
    rect(cx-64,cy-17,30,31,red?pink:'#332d47');
    type(s.gear,cx-49,cy-11,20,red?'#1a1120':white,23,.5);
    type(Math.round(s.speed*3.6),cx+26,cy-17,22,s.off?pink:cyan,57,1);
    type('km/h',cx+31,cy-9,11,white,33);
    const loss=s.off||s.slip>.3;
    const stopped=!track.assist&&s.speed<3.5&&!input.push;
    const state=s.impact?'impact':stopped?'hold gas':s.off?'edge':loss?'slide':surface+(s.bite?' +':'');
    const tint=s.impact?pink:stopped?green:loss?pink:s.bite?green:ash;
    icon(stopped?'power':'grip',cx-27,cy+7,11,tint);
    type(state,cx-10,cy+7,10,tint,74);
    for(let j=0;j<13;j++)
      rect(cx-64+j*10,cy-24,8,4,j+.5>s.revs*13?'#4c4658':j<9?green:j<11?gold:pink);

    if(s.countdown>0||s.time<.56){
      const go=s.countdown<=0,mid=min(hh*.31,line+42);
      const steer=controller?'L steer':hudBounds.touch?'drag to steer':'steer < >';
      const pedal=track.assist?'auto gas':controller?'hold RT':hudBounds.touch?'hold gas':'hold W';
      if(go){
        type('GO',cx,mid-10,22,green,64,.5);
      }else{
        const span=min(262,hw-28);
        rect(cx-span/2,mid-12,span,34,'#100e20e8');
        type(Math.ceil(s.countdown),cx-span/2+9,mid-5,20,gold);
        type(steer+'  •  '+pedal,cx+13,mid-1,12,white,span-40,.5)
      }
    }else{
      // The note refers to the next apex. Mark the braking point by
      // comparing available distance with estimated stopping distance.
      const bend=Rally.note();
      if(bend){
        const {severity,heading,distance,speed,surface:next}=bend;
        const maxSpeed=speed/3.6;
        const brake=s.speed>maxSpeed+1&&(s.speed**2-maxSpeed**2)/(1.45*Special.grip[surface])+s.speed*.68>distance;
        const col=brake?pink:severity<3?gold:severity<5?white:green;
        const u=cx-69,v=compact?line:top;
        rect(u,v,138,44,'#100e20d9');rect(u,v,3,44,col);
        icon(heading<0?'left':'right',u+10,v+7,28,col);
        type(severity,u+43,v+10,22,col);
        type(distance+'m',u+70,v+5,14,white,64);
        type(speed+' km/h',u+70,v+25,11,col,64);
        const change=next!==surface;
        if(brake||change){
          rect(u,v+44,138,18,brake?pink:cyan);
          type(brake?'brake':next,cx,v+47,12,'#150d23',131,.5)
        }
      }
      // Avoid covering the road with the split display. The white mark
      // tracks the car's centre. Gold marks the optional precision line.
      const distance=track.length*(s.gate+1)/3-s.distance;
      const right=hw-x;
      const hazard=track.hazards[s.hazard],ahead=hazard?.d-s.distance;
      const range=max(54,s.speed*(Trip.data.level[1]?3.4:2.6));
      const split=s.gate<2&&distance<max(62,s.speed*2.7);
      if(ahead>=0&&ahead<range&&(!split||distance>ahead)){
        // The arrow is the escape side, the same in chase and cockpit.
        // For a full-width dip the crew calls the speed to carry instead.
        const {type:kind,speed}=hazard,dip=kind==='dip';
        const wc=compact?72:94,xx=right-wc/2,yy=line;
        const risk=Special.unsafe(hazard,s.x,s.speed),col=risk?pink:green;
        rect(right-wc,yy,wc,51,'#100e20e8');
        rect(right-wc,yy,wc,15,col);
        type(kind==='hole'?'pothole':kind,xx,yy+2,11,'#181426',wc-5,.5);
        if(dip)type(speed+' km/h',xx,yy+17,12,col,wc-6,.5);
        else icon(risk?hazard.x>0?'left':'right':'check',right-wc+3,yy+21,21,col);
        type(Math.ceil(ahead)+'m',dip?xx:right-4,yy+(dip?32:25),dip?11:13,white,dip?wc-6:wc-28,dip?.5:1);
        rect(right-wc,yy+48,wc*(1-ahead/range),3,col)
      }else if(split){
        const ww=compact?68:86,xx=right-ww/2,yy=line+6,side=Special.side(s.i,s.gate+1);
        const {inner,outer}=Special.zone,scale=ww/5.5;
        rect(right-ww,yy,ww,13,'#231b2f');
        const aim=s.x*side;
        const dir=Special.onGold(aim)?0:aim<inner?side:-side;
        type('gate',right-23,yy+20,11,gold,ww-24,1);
        icon(!dir?'check':dir>0?'right':'left',right-20,yy+17,18,dir?gold:green);
        rect(xx+(side===1?inner:-outer)*scale,yy,(outer-inner)*scale,13,gold);
        rect(xx+s.x*scale-2,yy-3,5,19,Special.onGold(s.x*side)?green:white)
      }else if(s.showSplit){
        const lift=reduce?0:Math.round(sin(Math.PI*clamp((1.6-s.showSplit)*2))*9);
        if(s.hit)icon('star',right-56,line-lift,17,gold);
        type(s.call,right,line+21,12,s.hit?gold:pink,compact?68:86,1);
        type(s.marks+'/2',right,line+3,14,s.hit?gold:ash,38,1)
      }
      shadow();
      if(s.flash>0)type('+1s',x,line,15,pink);
      else if(s.showSplit)type((s.split>=0?'-':'+')+Math.abs(s.split).toFixed(1)+'s',x,line,label,s.split>0?green:pink,compact?69:105)
    }
    shadow(false)
  }
  // Pair the course line with the actual elevation profile and position of
  // surface changes. Each third has a timing post on the road and the map.
  const surfaces={tarmac:'#a0a1be',wet:'#739dc2',dirt:'#c77952',gravel:'#ccb89a',
    sand:'#efbb73',snow:'#dfeaff',ice:'#80cdee'};
  function route(i,x,y,w,h,c){
    const pts=[],heights=[],floorColor='#211e32',track=Rally.tracks[i];
    for(let j=0;j<=120;j++){
      const d=j/120*track.length;
      pts.push(Special.line(i,d));heights.push(Special.height(i,d))
    }
    const lo=min(...pts),scale=(h-24)/max(1,max(...pts)-lo);
    const bottom=min(...heights),rise=(h-10)/max(1,max(...heights)-bottom);
    const span=(w-20)/120,xx=n=>x+10+Math.round(n*span),yy=n=>y+h-12-(pts[n]-lo)*scale;
    rect(x,y,w,h,floorColor);
    for(let j=0;j<120;j++){
      const u=xx(j),v=xx(j+1)-u,H=4+(heights[j]-bottom)*rise;
      rect(u,y+h-H,v,H,'#38334c');
      rect(u,y+h-H,v,2,'#645a78');
      rect(u,y+h-4,v,4,surfaces[Special.surface(i,j/120*track.length)])
    }
    for(let j=0;j<120;j++){
      const a=yy(j),b=yy(j+1);
      rect(xx(j),Math.round(min(a,b))-1,xx(j+1)-xx(j)+1,3+Math.abs(b-a),c)
    }
    rect(x+6,yy(0)-3,7,7,white);
    icon('flag',xx(120)-7,yy(120)-7,14,white);
    for(const j of [40,80])rect(xx(j)-3,yy(j)-3,7,7,gold);
    for(const hazard of track.hazards){
      const j=120*hazard.d/track.length;
      rect(xx(j)-1,y+h-8,3,7,pink)
    }
    if(!reduce){
      const j=floor(performance.now()/32)%121;
      rect(xx(j)-4,yy(j)-4,9,9,'#171323');rect(xx(j)-3,yy(j)-3,7,7,white)
    }
  }
  function draw(ink){
    const s=Rally.state,result=Rally.receipt;
    if(s&&!s.paused){driveHUD(ink,s);return}
    const i=s?.i??result?.i??selected,track=Rally.tracks[i],c=track.color,d=Trip.data;
    const compare=result?.win&&result.old;
    const w=min(430,hw-20),h=min(hh-12,s?258:result?compare?298:260:398);
    const a=hw>=930?hw-w-margin:(hw-w)/2,b=hh>560&&hw<600?hh-h-24:(hh-h)/2;
    const x=a+16,y=b+14,r=a+w-16,inner=w-32;
    const foot=b+h-62,width=(inner-8)*.5;
    const title=s?'paused':result?result.win?'finish':'time up':fmt(i+1)+'/'+Rally.tracks.length;
    const color=s?white:result?result.win?green:pink:gold;
    const stars=Rally.stars(i);
    const target=!(stars&1)?'Finish':!(stars&4)?'2 gates':!(stars&2)?track.par+'s':'';
    const gain=3*Rally.count(result?.fresh||0);
    const payoff=target?target+'  +3% Rally CR':'All stars earned';
    const rule=()=>'Finish within '+track.limit+'s. Aim for '+track.par+'s or less or both gold gates, even on separate finishes. '+(target?
      'Each new star permanently adds 3% of base CR to future paid Rally wins. At current rates, '+delta+' more CR before clean bonuses.':'All stars earned.');
    function goals(top){
      const width=inner/3;
      const labels=['Finish',track.par+'s','2 gates'];
      for(let j=0;j<3;j++){
        const left=x+j*width,mask=1<<j;
        const earned=stars&mask;
        const pop=!reduce&&(result?.fresh&mask)?sin(Math.PI*clamp((performance.now()-result.at-120*j)/440)):0;
        rect(left+1,top,width-2,28,earned?'#423138':'#262137');
        if(result?.fresh&mask)rect(left+1,top+26,width-2,2,gold);
        icon('star',left+5-pop*3,top+6-pop*8,16+pop*6,earned?gold:'#736982');
        type(labels[j],left+25,top+8,12,earned?white:j===2?gold:ash,width-31)
      }
    }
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
      icon('flag',x,y,21,color);type(title,x+28,y+2,s||result?17:15,color,60);
      if(!s&&(!result||result.win)){
        icon('star',x+91,y+3,16,gold);
        type('CR +'+Rally.bonus()+'%',x+110,y+5,12,gold,inner-212)
      }
      if(!s){
        icon('nut',r-96,y+1,17,ash);
        type(Trip.fmt(d.bolts),r-75,y+4,13,gold,42)
      }
    }
    if(s){
      if(ink){
        type(track.name,x,y+40,17,c);
        type(!validContext?'graphics paused':s.entry?'retire loses '+unit(s.entry):'practice  •  no fee',x,y+67,13,white,inner);
        icon('right',x,y+93,16,gold);
        type('1 tight  •  6 fast',x+23,y+94,13,white,inner-25);
        icon('grip',x,y+119,16,cyan);
        type(track.assist?'auto gas  •  brake for bends':'hold gas  •  lift to coast',x+23,y+120,13,white,inner-25);
        icon('left',x,y+145,16,pink);
        type('pass on arrow side  •  slow at dips',x+23,y+146,12,white,inner-25)
      }
      first('Retire from Rally',Rally.retire,'retire');
      second('Resume Rally',()=>Rally.pause(false),'resume');
      return
    }
    touch('close','Back to drive',a+w-48,b+3,44,44,idle,null,'','close');
    if(result){
      const delta=result.time-result.old;
      const pace=delta?Math.abs(delta)/1000+'s'+(delta<0?' under best':' off best'):'Matched best';
      const gates=result.oldGates;
      const part=result.kit&&Trip.career.has('pit')?Service.suggested():-1;
      const offer=part>=0&&Service.can(part),name=Trip.upgrades[part];
      const both=offer&&result.unlocked,third=(inner-12)/3;
      if(ink){
        type(track.name,x,y+41,17,c,inner*.46);
        type(compare?pace:result.win?lap(result.time):result.remaining+' m left',r,y+42,compare?13:19,result.record?green:white,inner*.51,1);
        goals(y+70);
        if(result.cr){
          const loot=(u,id,label,col,w)=>{
            icon(id,x+u,y+109,17,col);
            type(label,x+u+21,y+111,14,col,w-24)
          };
          loot(0,'coin','+'+Trip.fmt(result.cr)+' CR',gold,inner*.44);
          loot(inner*.44,'nut','+'+result.bolts,green,inner*.21);
          if(result.kit){
            const pop=reduce?0:sin(Math.PI*clamp((performance.now()-result.at-290)/450));
            rect(x+inner*.65,y+105-3*pop,inner*.35,23+3*pop,'#164050');
            loot(inner*.65,'garage','+'+result.kit+(result.kit===1?' kit':' kits'),cyan,inner*.35)
          }
        }else{
          let prize='free practice';
          if(result.bolts)prize='+1 bolt'+(result.unlocked?'  •  '+Rally.tracks[i+1].name+' unlocked':'');
          else if(result.fee)prize='-'+unit(result.fee);
          else if(compare)prize=result.hits?'+'+result.hits+'s penalty':(result.coach||'Clean practice')
          if(result.bolts)icon('nut',x,y+108-(reduce?0:6*sin(Math.PI*clamp((performance.now()-result.at)/540))),17,gold);
          type(prize,x+(result.bolts?22:0),y+110,15,result.win&&!(compare&&result.hits)?green:pink,inner-22)
        }
        const tip=!Trip.stored?'save unavailable':result.shortcut?'tour shortcut  •  -20% km':
          result.coach&&(!compare||result.cr||result.hits)?(gain?'+'+gain+'% CR • ':'')+result.coach:
          !result.win?(i>2&&!result.hits?'gas on the straights':i?'lift before sharp bends':'aim ahead  •  short taps'):
          result.cr&&result.unlocked?'+'+gain+'% race CR  •  '+Rally.tracks[i+1].name+' unlocked':
          gain?'+'+gain+'% race CR  •  '+(target?'Try '+target:'All stars'):payoff;
        if(gain)rect(x,y+131,inner,24,'#35293a');
        type(tip,x+inner/2,y+138,13,gain?gold:white,inner-8,.5);
        if(compare){
          const row=(dy,label,ms,n,now)=>{
            type(label,x+3,y+dy,12,now?white:ash,inner*.32);
            type(ms/1000+'s',x+inner*.61,y+dy,13,now&&delta<0?green:white,inner*.28,1);
            type(n==null?'Unknown':n+'/2 gates',r-3,y+dy,12,now&&gates!=null&&n>gates?gold:ash,inner*.35,1)
          };
          row(161,'Old best',result.old,gates,false);
          rect(x,y+178,inner,21,'#213440');
          row(182,'This lap',result.time,result.marks,true)
        }
        if(!compare||result.cr){
          const offset=compare?42:0;
          type(result.cr&&result.marks===2?'2 gates +1 kit':'Lap  '+result.marks+'/2 gates',x,y+162+offset,12,result.marks===2?gold:ash,inner*.53);
          type(result.hits?'+'+result.hits+'s penalty':result.cr?'Clean +25% +kit':result.record?'Personal best':result.win?'Clean':'',r,y+162+offset,12,result.hits?pink:c,inner*.45,1)
        }
      }
      touch('first','Back to Rally',x,foot,both?third:width,46,open,'#332c45',both?'Rally':result.unlocked?track.name:'Back to Rally');
      if(!ink){
        const report=result.win?result.time/1000+'s, '+Rally.count(stars)+' of 3 stars. Gates '+result.marks+' of 2. '+(result.hits?result.hits+'s penalty. ':'')+result.cr+' CR, '+unit(result.bolts)+', kits '+result.kit+'.':
          'Time up, '+result.remaining+' metres left.';
        describeLast(track.name+'. '+report+' '+result.coach+'. '+(compare?' Previous best '+result.old/1000+' seconds, '+(gates==null?'gates unknown':'gates '+gates+' of 2')+'. '+pace+'.':'')+(result.win?' +'+gain+'% permanent Rally CR. '+payoff:''))
      }
      if(offer){
        const w=both?third:width;
        touch('second','View '+name+' in Garage',r-w,foot,w,46,()=>{Rally.dismiss();Book.previewKit(part,track.name)},cyan,both?name:'View '+name);
        if(!ink){
          const cost=Service.cost(part);
          describeLast('Review upgrade for '+cost+(cost===1?' kit':' kits')+' instead of CR. Nothing spent yet.')
        }
      }
      if(result.unlocked){
        const name=Rally.tracks[i+1].name;
        const next=()=>{selected=i+1;open()};
        if(both)touch('unlock','Next course',x+third+6,foot,third,46,next,'#332c45',name+' >');
        else second('Next course',next,name+' >');
        if(!ink)describeLast(name+' unlocked')
      }else if(!offer)second('Retry free practice',()=>{selected=i;begin(false)},'Retry free');

      return
    }
    const unlocked=Rally.unlocked(i),fee=Rally.fee(i),prize=Rally.prize(i);
    const delta=target&&unlocked?Rally.prize(i,3).cr-prize.cr:0;
    const sponsor=d.stage===2&&Trip.legacy.featured()===2&&!Trip.stages.ready()&&Trip.stages.offer();
    const ready=d.bolts>=fee,firstWin=!d.records[i],practice=firstWin?'First win +1 bolt':'Beat your time';
    touch('prev','Previous course',x,y+34,44,42,()=>choose(-1),null,'','prev');
    touch('next','Next course',r-44,y+34,44,42,()=>choose(1),null,'','next');
    if(ink){
      const cx=a+w*.5,paid=ready&&unlocked,base=foot-(paid?22:0),short=base-y<220;
      type(track.name,cx+(unlocked?0:8),y+43,19,unlocked?c:ash,inner-(unlocked?99:128),.5);
      if(!short)for(let j=0;j<Rally.tracks.length;j++){
        const pos=cx+16*(j-Rally.tracks.length/2)+2;
        rect(pos,y+69,12,i===j?5:3,Rally.stars(j)===7?gold:i===j?c:Rally.unlocked(j)?'#9992ac':'#463952')
      }
      if(!unlocked)icon('lock',x+49,y+44,16,ash);
      const top=y+(short?70:82);
      route(i,x,top,inner,base-top-114,unlocked?c:ash);
      type(track.assist?'Auto gas':'Hold gas',x,base-105,13,white,inner*.29);
      type(track.surface,cx,base-105,13,c,inner*.285,.5);
      type(d.records[i]?'PB '+lap(d.records[i]):track.limit+'s limit',r,base-105,13,white,inner*.34,1);
      goals(base-83);
      if(unlocked){
        type(!firstWin&&target?'Aim '+target:practice,x+width/2,foot-23,13,green,width-6,.5);
        type(ready?Trip.fmt(prize.cr)+' CR + '+unit(prize.bolts):'Bolts from Tasks',r-width/2,foot-23,13,ready?gold:ash,width-6,.5);
        if(paid){
          const precision=!firstWin&&!(stars&4);
          type('Paid win',x,foot-47,12,white,inner*.27);
          type(precision?'2 gold gates  +1 kit':'Clean  +25% CR  +1 kit',r,foot-47,12,cyan,inner*.69,1)
        }
        const hint=!validContext?'graphics paused':invalid&&!Trip.stored?'save unavailable':
          d.season>=3&&!d.cut?'paid win  •  -20% tour km':'All course stars earned';
        if(sponsor&&validContext&&!(invalid&&!Trip.stored))
          type('Sponsor: '+sponsor.left+' left • paid races only',cx,base-48,12,cyan,inner,.5);
        else if(target&&validContext&&!(invalid&&!Trip.stored)){
          rect(x,base-53,inner,22,'#35293a');
          type('Each',x+4,base-48,12,gold,34);
          icon('star',x+40,base-50,15,gold);
          type('+3% forever',x+58,base-48,12,gold,79);
          type('+'+Trip.fmt(delta)+' CR / paid win',r-4,base-48,12,green,inner-148,1)
        }else type(hint,cx,base-48,12,ash,inner,.5)
      }else type('beat '+Rally.tracks[i-1].name+' to unlock',cx,foot-36,14,ash,inner,.5)
    }
    if(unlocked){
      first('Free practice',()=>begin(false),'Free practice',firstWin||!ready?green:'#332c45');
      if(!ink)describeLast(
        (sponsor?'Practice does not count toward the sponsor. '+sponsor.left+' left. ':'')+practice+'. '+(target?'Aim for '+target+'. ':'')+track.name+'. '+track.surface+', '+track.length+' metres, '+track.limit+' seconds. '+Rally.count(stars)+' of 3 stars. '+rule());
      touch('paid','Enter Rally for '+unit(fee),r-width,foot,width,46,ready?()=>begin(true):null,ready&&!firstWin?gold:'#332c45',ready?'Race -'+unit(fee):'Need '+unit(fee));
      if(!ink&&ready)describeLast(
        (sponsor?'Sponsor: '+sponsor.left+' left. ':'')+track.name+'. Win '+prize.cr+' CR and '+unit(prize.bolts)+'. Clean wins add 25% CR and one kit. Both gold gates add another kit independently. Kits replace CR on Garage upgrades. '+rule())
    }else{
      touch('locked','Previous Rally',x,foot,inner,46,()=>choose(-1),'#332c45','previous course')
    }
  }
  function practice(){
    selected=0;
    if(!Rally.start(0,false))open()
  }
  return {open,draw,key,release,pad,reset,practice,route}
})();
