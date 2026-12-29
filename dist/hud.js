'use strict';
const RELEASE='1.13.0';
const hud=$('hud'),ui=hud.getContext('2d'),nav=$('controls');
let hw=1536,hh=864,k=1,pxRatio=1,margin=47,mt=46,mb=38,logo;
const hudBounds={left:0,top:0,touch:false};
let menu='home',cursor=-1,hidden=false,buttons=[],dirty=true,lastHUD=0,hot='',keyboard=false;
const white='#fff2e8',cyan='#79e4ee',aqua='#69e1de',lavender='#cba9ff',green='#98efa9',gold='#ffd48b',pink='#fd9fb2',ash='#a7a5be';
const fmt=(n)=>String(n).padStart(2,'0');
function timeText(seconds){
  let s=floor(seconds);
  return (s>=3600?floor(s/3600)+':':'')+fmt(floor(s/60)%60)+':'+fmt(s%60)
}
function makeWordmark(){
  const c=canvas(306,56),g=c.getContext('2d');
  // The palm stays in the same position as on the original title plate.
  const palm=stamp(art.source,306,23,41,54),ctx=palm.getContext('2d');
  const data=ctx.getImageData(0,0,41,54);
  for(let i=0;i<data.data.length;i+=4){
    const r=data.data[i],green=data.data[i+1];
    data.data[i+3]=255*clamp(max(green-50,r-81)/27)
  }
  ctx.putImageData(data,0,0);
  g.drawImage(palm,263,0);
  Pixel.draw(g,'Rally & Chill',3,18,20,29,'#341d39');
  Pixel.draw(g,'Rally & Chill',1,16,20,29,'#fff6f1');
  return c
}
// Tiny original bitmaps, drawn on a common 14-pixel grid.
const iconCache=new Map();
function glyph(id,c){
  const key=id+c;
  if(iconCache.has(key))return iconCache.get(key);
  const a=canvas(14,14),g=a.getContext('2d');
  const box=(x,y,w=1,h=w,col=c)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  const cut=(...q)=>g.clearRect(...q);
  function line(x,y,u,v,size=1,col=c){
    const n=max(Math.abs(x-u),Math.abs(y-v),1);
    for(let i=0;i<=n;i++)box(Math.round(mix(x,u,i/n)),Math.round(mix(y,v,i/n)),size,size,col)
  }
  function ring(x,y,r,width=1,col=c){
    for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
      const d=Math.round(Math.hypot(i,j));if(d<=r&&d>r-width)box(x+i,y+j,1,1,col)
    }
  }
  const inky='#20182c';
  switch(id){
    case 'fuel':
      box(1,1,8,11);box(0,12,10,2);cut(3,3,4,3);
      box(9,7,2,1);box(10,8,1,4);box(11,11,2,1);box(12,4,2,7);
      box(11,2,2,3);box(10,1,2,1);break;
    case 'engine':
      box(2,4,10,7);box(3,10,7,2);box(0,5,1,5);box(1,7,2,1);box(11,6,3,4);box(13,5,1,6);box(4,1,6,1);box(6,2,2,3);
      cut(4,5,6,5);box(6,5,2,2);box(5,7,4,1);box(6,8,2,2);break;
    case 'plug':
      box(5,0,4,2);box(4,3,6,5);box(3,6,8,2);box(5,8,4,4);box(5,12,1,2);box(6,13,3,1);cut(5,9,3,1);break;
    case 'battery':
      box(0,4,14,8);box(2,2,3,3);box(9,2,3,3);cut(2,7,4,2);cut(3,6,2,4);cut(9,7,3,2);break;
    case 'filter':
      box(1,2,12,10);for(let i=3;i<12;i+=2)cut(i,4,1,6);break;
    case 'drop':
      for(let j=0;j<7;j++)box(6-floor(j*.68),j,2+2*floor(j*.68),1);
      box(2,7,10,4);box(3,11,8,2);box(5,13,4,1);cut(4,8,2,3);break;
    case 'quiet':case 'sound':
      box(0,5,4,5);for(let i=0;i<4;i++)box(3+i,5-i,1,5+i*2);
      if(id==='quiet'){line(9,5,13,9);line(9,9,13,5)}
      else{box(9,5,1,5);box(12,4,1,7);box(11,3);box(11,11)}
      break;
    case 'garage':case 'mechanic':
      line(1,10,8,3,3);box(0,10,4,3);box(1,9,3,5);box(2,11,1,1,inky);
      box(7,1,3,7);box(8,0,3,2);box(7,5,6,2);box(11,3,3,3);box(6,3,2,4);box(9,5,2,1,'#fff9e3');break;
    case 'diamond':
      box(3,1,8,2);box(1,3,12,2);
      for(let i=0;i<6;i++)box(1+i,5+i,12-2*i,1,'#5789e5');
      line(6,2,4,4,1,'#fff');line(4,5,6,10,1,c);line(9,5,7,10,1,c);
      break;
    case 'coin':
      ring(6,6,6,7,'#ad6139');ring(7,7,6,2,'#bf7949');ring(6,6,6,1,c);
      box(4,4,2,5,c);box(5,3,4,1);box(5,9,4,1);box(8,4);box(8,8);line(2,2,4,1,1,'#fffada');break;
    case 'album':case 'camera':
      box(0,3,14,9);box(4,1,6,3);cut(2,5,10,6);box(10,4,2,1,inky);
      ring(6,7,3,1);box(5,6);break;
    case 'cockpit':
      ring(6,6,6,2);box(1,5,11,2);box(5,6,3,6);box(4,5,5,4);
      box(6,6,1,2,inky);box(5,0,3,2,'#ffdb93');break;
    case 'full': case 'exit':
      for(let x of [0,9])for(let y of [0,9]){
        box(x,(id==='full'?!y:!!y)?y:y+3,5,2);box((id==='full'?!x:!!x)?x:x+3,y,2,5)
      }break;
    case 'FM':case 'tune':
      box(4,3,2,8);box(11,1,2,8);box(5,2,4,3);box(8,1,4,3);
      box(1,10,5,3);box(2,9,3,5);box(8,8,5,3);box(9,7,3,5);break;
    case 'pause':box(3,2,3,10);box(9,2,3,10);break;
    case 'play':for(let i=0;i<=5;i++)box(3+i,1+i,2,12-i*2);break;
    case 'close':line(2,2,10,10,2);line(10,2,2,10,2);break;
    case 'check':line(1,6,5,10,2);line(5,10,11,2,2);break;
    case 'skills':
      // Four-point amethyst, distinct from the gold route star.
      for(let y=0;y<13;y++){
        const half=[0,0,1,1,2,4,6][6-Math.abs(y-6)];
        box(6-half,y,1+half*2,1)
      }
      box(5,5,3,3,'#fff8ff');box(11,0,1,3);box(10,1,3,1);break;
    case 'stars':
      line(2,10,7,6);line(7,6,7,2);line(7,6,11,11);box(5,0,4,4);box(0,9,4,4);box(10,9,4,4);box(6,5,3,3);break;
    case 'jobs':
      box(2,2,10,12);cut(3,3,8,10);box(5,0,4,4);
      for(let y of [5,8,11]){box(4,y);box(6,y,4,1)}break;
    case 'flag':
      box(1,1,2,12);for(let i=0;i<5;i++)for(let j=0;j<4;j++)if(!((i+j)%2))box(3+i*2,1+j*2,2,2);break;
    case 'crew':case 'notes':
      for(const [x,y] of [[7,1],[1,3]]){box(x+1,y,4,5);box(x,y+1,6,2);box(x-1,y+7,8,3);box(x,y+6,6,2)}box(6,8,1,5,inky);break;
    case 'map':
      box(0,3,2,10);box(12,1,2,10);box(5,1,1,10);box(9,3,1,10);
      for(let y of [0,9]){line(1,y+3,5,y+1);line(5,y+1,9,y+3);line(9,y+3,12,y+1)}break;
    case 'settings':
      for(let y=2;y<=10;y+=4){box(0,y,14,1);box(y===6?8:3,y-1,4,3)}break;
    case 'lock':
      ring(6,5,4,2);box(1,6,11,7);cut(6,8,1,3);break;
    case 'bolt':case 'power':
      for(let i=0;i<6;i++){box(6-floor(i*.68),i,4,1);box(8-floor(i*.69),7+i,3,1)}
      box(2,5,10,2);box(3,13);break;
    case 'nut':
      box(2,1,10,4);box(4,0,6,2);box(5,5,4,8);
      for(let j=6;j<13;j+=3)box(4,j,6,1);break;
    case 'timer':case 'sleep':
      ring(7,7,6,2);box(6,3,2,5);box(7,7,3,1);break;
    case 'beam':
      ring(4,7,4,2);for(let y of [3,6,9])box(10,y,4,2);break;
    case 'grip':ring(7,7,6,3);ring(7,7,2,1);break;
    case 'wind':box(0,3,14,3);box(2,6,2,5);box(10,6,2,5);box(1,10,12,2);break;
    case 'spring':for(let y of [1,5,9]){box(3,y,8,2);line(10,y+1,3,y+3,1)}break;
    case 'paint':for(let i=0;i<5;i++)box(6-i,1+i*2,2+2*i,3);box(4,11,6,2);box(4,8,1,2,inky);break;
    case 'star':box(6,0,2,10);box(5,2,4,7);box(0,5,14,2);box(3,4,8,6);
      line(4,8,2,11,2);line(8,8,10,11,2);break;
    case 'peak':line(0,11,5,3,2);line(5,3,11,11,2);line(7,6,9,3);line(9,3,13,9);box(0,11,13,2);break;
    case 'left': case 'right': {
      const flip=id==='left'?a=>a:a=>12-a;
      line(flip(1),5,flip(5),1,2);line(flip(1),5,flip(5),9,2);
      box(flip(10)<5?2:3,5,9,2);box(flip(10),6,2,7);break
    }
    case 'next':line(4,2,9,7,2);line(9,7,5,11,2);break;
    case 'prev':line(9,2,4,7,2);line(4,7,8,11,2);break;
    default:box(2,6,10,2);box(6,2,2,10)
  }
  iconCache.set(key,a);return a
}
function icon(name,x,y,w,c=white){
  const smooth=ui.imageSmoothingEnabled;ui.imageSmoothingEnabled=false;
  ui.drawImage(glyph(name,c),Math.round(x),Math.round(y),w,w);ui.imageSmoothingEnabled=smooth
}
function rect(x,y,w,h,c){ui.fillStyle=c;ui.fillRect(x,y,w,h)}
function type(str,x,y,h,c=white,w=10000,align=0){
  str=String(str);const step=min(h*.834,w/max(1,str.length));
  Pixel.draw(ui,str,x-step*str.length*align,y,step,h,c)
}
function shadow(on=true){
  ui.shadowColor=on?'#090615fa':'transparent';ui.shadowBlur=on?3.1*pxRatio*k:0;
  ui.shadowOffsetX=on?1.5*k*pxRatio:0;ui.shadowOffsetY=on?2*k*pxRatio:0
}
function layoutHUD(){
  nav.style.padding='env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
  const inset=window.getComputedStyle?.(nav)||{};
  hudBounds.left=parseFloat(inset.paddingLeft)||0;hudBounds.top=parseFloat(inset.paddingTop)||0;
  const vp=max(1,innerWidth-hudBounds.left-(parseFloat(inset.paddingRight)||0));
  const yp=max(1,innerHeight-hudBounds.top-(parseFloat(inset.paddingBottom)||0));
  hudBounds.touch=vp<750||window.matchMedia?.('(pointer:coarse)')?.matches;
  k=min(max(1,min(vp/1366,yp/768)),vp/320,yp/(vp<528?400:yp>=350?396:310));
  hw=vp/k;hh=yp/k;
  pxRatio=min(window.devicePixelRatio||1,4096/max(innerWidth,innerHeight,1),Math.sqrt(8454144/max(1,innerWidth*innerHeight)));
  hud.width=Math.round(innerWidth*pxRatio);hud.height=Math.round(innerHeight*pxRatio);
  margin=min(39,hw*.041);mt=min(32,hh*.047);mb=min(28,hh*.033);
  dirty=true;if(logo)placeButtons()
}
let bookOrigin;
function switchMenu(which){
  const entering=which==='book'&&menu!=='book',returning=menu==='book'&&which==='home';
  if(returning&&buttons.some(b=>b.padBox.id==='rally-unlock'))Trip.data.practiceSeen=true;
  if(entering)bookOrigin=document.activeElement?.padBox?.id;
  cursor=-1;hot='';menu=which;hidden=false;asleep=false;placeButtons();dirty=true;
  if(keyboard&&!GamepadInput.active&&(entering||returning&&(bookOrigin||drive.pause))&&document.activeElement?.padBox?.id!=='cancel'){
    const target=entering?controlById('tab'+Book.tab()):
      controlById(drive.pause?'boost':bookOrigin)||controlById('garage');
    (target||buttons[0])?.focus({preventScroll:true})
  }
}
function updateMenu(){placeButtons();dirty=true}
function changeCamera(){nextCamera();updateMenu()}
function setPause(on){
  drive.pause=on;Radio.setPaused(on||document.hidden);last=0;Trip.save();updateMenu()
}
function toggleHUD(){
  hidden=!hidden;menu='home';updateMenu()
}
async function toggleRadio(){
  if(drive.pause&&!Radio.playing)setPause(false);
  const playback=Radio.toggle();
  Trip.save();if(!Rally.running())updateMenu();
  try{await playback}catch{Trip.show('audio unavailable')}
}
let screenMode=false;
function isFull(){return !!(document.fullscreenElement||document.webkitFullscreenElement||screenMode)}
async function fullScreen(){
  const root=document.documentElement;
  try{
    if(screenMode)screenMode=false;
    else if(isFull())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else if(root.requestFullscreen||root.webkitRequestFullscreen)await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
    else screenMode=true
  }catch{screenMode=!isFull()}
  if(screenMode){switchMenu('home');Trip.show('cinema  •  tap to exit')}
  updateMenu()
}
// A handful of pixel stars for a purchase. Cups throw a wider arc and a
// new chassis or championship gets two showers from the screen edges.
let spark=null,tabAt=-1,tabTime=0,tabOrigin=null,tabPosition=null;
function celebrate(now){
  const {time,x,y,big,c}=spark;
  const age=max(0,now-time)/(big?1550:x?510:950);
  if(age>=1){spark=null;return}
  ui.save();shadow(false);
  ui.globalAlpha=clamp(3-3*age);
  const reach=min(350,hh*.55);
  for(let i=0;i<(big?54:x?10:22);i++){
    const r=rand(i+41),s=rand(i+9),side=i%2?1:-1;
    const dx=x?x+(r-.5)*136*age:big?hw*(.5+.45*side)-side*hw*(.2+.49*r)*age:hw*(.5+(r-.5)*age);
    const dy=x?y-(.75+s)*(spark.reward?18:48)*age*(1.4-age):hh*.48-reach*age*(1.3+s-2.65*age);
    const tint=spark.part?(i%4?c:white):[c,cyan,white,pink,lavender][i%5];
    if(i%4)rect(floor(dx),floor(dy),2+floor(3*s),3+floor(3*r),tint);
    else icon('star',dx,dy,7+floor(5*s),tint)
  }
  ui.restore()
}
// One lookup for pointer, keyboard, gamepad and live HUD updates.
function controlById(id){return buttons.find(b=>b.padBox.id===id)}
function describeLast(text){buttons.at(-1).setAttribute('aria-description',text)}
function button(label,x,y,w,h,action,id){
  const b=document.createElement('button');
  b.padBox={id,cx:x+w/2,cy:y+h/2,w,h};b.type='button';b.title=label;b.setAttribute('aria-label',label);
  b.style.cssText='left:'+(hudBounds.left+x*k)+'px;top:'+(hudBounds.top+y*k)+'px;width:'+w*k+'px;height:'+h*k+'px;min-height:0';
  let pending,repeat;
  const release=()=>{pending=null;b.removeAttribute('data-press')};
  b.addEventListener('pointerdown',ev=>{
    keyboard=false;pending=null;
    // A repeat can land on a replacement control and lift after the guard.
    repeat=ev.button===0&&repeatedReview(ev,true,id)?ev.pointerId:null;
    if(ev.button===0&&b.getAttribute?.('aria-disabled')!=='true')b.setAttribute('data-press','')
  });
  b.addEventListener('pointercancel',()=>{repeat=null});
  // Fast touch down and up can arrive before a single paint. Keep the
  // highlight through that frame if click is delayed. Never synthesize it.
  b.addEventListener('pointerup',ev=>{
    if(ev.pointerType!=='touch')return release();
    const token=pending={};
    requestAnimationFrame(()=>requestAnimationFrame(()=>{if(pending===token)release()}))
  });
  for(const name of ['pointerleave','lostpointercapture'])b.addEventListener(name,()=>{if(!pending)release()});
  for(const name of ['pointercancel','blur','click'])b.addEventListener(name,release);
  b.addEventListener('pointermove',ev=>{if(ev.pointerType==='touch'||GamepadInput.active||hot===id)return;keyboard=false;hot=id;dirty=true});
  b.addEventListener('pointerleave',()=>{if(!GamepadInput.active&&!keyboard&&hot===id){hot='';dirty=true}});
  b.addEventListener('click',ev=>{
    ev.stopPropagation();
    if(!buttons.includes(b)||b.getAttribute?.('aria-disabled')==='true')return;
    const held=ev.detail&&repeat!=null&&(ev.pointerId==null||repeat===ev.pointerId);
    repeat=null;
    if(held||repeatedReview(ev,false,id))return;
    if((/^(part|skill)[0-9]/.test(id)||['garage','all','repair','target','setup','fitPack','viewEngine','cupGuide','cup','entryFee','rally','rally-second',
      'rally-unlock','rally-first','dispatch','sponsor','claimStage','goal','cargo','fit','firstBolt','payRecord','endTrip','setting5'].includes(id)||
      id==='cancel'&&Book.tab()===0||id==='boost'&&(drive.pause||Trip.pace.window&&Trip.data.charge<100))&&ev.detail){
      // Rally can put a paid entry under the same finger after a slow scene change.
      reviewUntil=(ev.timeStamp??performance.now())+480;paidUntil=id.startsWith('rally')?reviewUntil+620:0;reviewX=ev.clientX;reviewY=ev.clientY
    }
    hot='';
    const d=Trip.data,before=[d.season,d.cup,d.model,d.medals,d.won,d.wallet,d.bolts,d.level.slice()];
    const points=id==='learn'&&Trip.availablePoints();
    action();dirty=true;
    if(points&&ev.detail&&Trip.availablePoints()<points){
      reviewUntil=(ev.timeStamp??performance.now())+480;reviewX=ev.clientX;reviewY=ev.clientY
    }
    const [season,cup,model,medals,won,wallet,bolts,levels]=before;
    const i=Trip.fitted.i;
    const fit=i>=0&&d.level[i]>levels[i];
    if(fit||d.bolts>bolts||d.cup>cup)Radio.feedback?.(fit,d.cup>cup);
    if(reduce)return;
    if(d.earned===0&&id==='erase')spark=null;
    else if(d.season>season||d.cup>cup||d.model!==model||d.medals!==medals){
      spark={time:performance.now(),big:d.season>season||won!==d.won,c:gold}
    }else if(i>=0&&d.level[i]>levels[i]&&menu==='book'){
      const tile=controlById('part'+i)?.padBox;
      spark={time:performance.now(),x:tile?.cx||x+w/2,y:tile?.cy||y,c:Trip.tints[Trip.tierFor(i)],part:true}
    }else if(d.season===season&&(wallet!==d.wallet||bolts!==d.bolts)&&menu==='book'){
      const reward=d.wallet>wallet||d.bolts>bolts;
      spark={time:performance.now(),x:x+w/2,y:reward?y+12:y,c:reward?gold:green,part:reward,reward}
    }
  });
  b.addEventListener('focus',()=>{if(keyboard){hot=id;cursor=buttons.indexOf(b);dirty=true}});
  b.addEventListener('blur',()=>{if(hot===id){hot='';dirty=true}});
  buttons.push(b);nav.appendChild(b)
}
let paidUntil=0,reviewUntil=0,reviewX,reviewY;
// A slow frame can delay delivery of a rapid second tap past the guard.
function repeatedReview(ev,down=false,id){
  return (down||ev.detail)&&(ev.timeStamp??performance.now())<(id==='rally-paid'?Math.max(reviewUntil,paidUntil):reviewUntil)&&
    Math.hypot(ev.clientX-reviewX,ev.clientY-reviewY)<28
}
// All road prompts share the free space between Settings and the Quest.
const wideTitle=()=>hw>=930;
const questLeft=()=>max(margin+39,hw-margin-578);
const headerStart=()=>margin+(wideTitle()?271:49);
const headerRoom=()=>questLeft()-headerStart()-10;
const splitRoad=()=>hw>=528&&headerRoom()<250;
const roadHeight=()=>Math.ceil(44/min(1,k));
function reportBox(){
  if(splitRoad()){
    const w=min(310,hw-282);
    return [hw-10-w/2,mt+80,w]
  }
  const stacked=hw<528&&!drive.pause&&Service.roadCard();
  return [hw/2,mt+(stacked?143:86),min(310,hw-32)]
}
// The Quest already opens the transactional review of all pending sources.
const combined=()=>{
  const g=Trip.career.hud();
  return g.id==='bank'||g.club&&g.id==='collect'
};
function returnActions(){
  const {away,until}=Trip.notice;
  if(!away||performance.now()>=until||hw<242)return;
  const cargo=Trip.data.crate&&Trip.career.tab(3)&&!combined();
  if(!cargo&&!away.low)return;
  const [center,row,width]=reportBox();
  const w=width-8,y=row-6+43;
  if(y+roadHeight()+4>=hh-mb-(splitRoad()?94:120))return;
  const x=center-w/2,a=(cargo||away.arriving)&&away.low?(w-4)/2:w;
  return {fill:away.low&&[x,y,a,roadHeight()],cargo:cargo&&[x+w-a,y,a,roadHeight()]}
}
function firstPayout(){
  const d=Trip.data;
  return !d.jobs[0]&&Trip.career.guided()&&!d.cup&&!d.full&&!Trip.career.has('camera')&&Trip.claimable(0)
}
const walletWidth=()=>min(235,hw*.425-margin*.35);
function homeBoxes(){
  // Keep the flag, workshop and condition car together. The same rectangles
  // drive tab order, touch hit tests, hover feedback and the pixel artwork.
  const small=hw<600,sz=small?46:54;
  const left=margin-8,y=hh-mb-sz+4,right=hw-margin;
  const title=min(small?hw*.426:242,hh<440?154:242,hw*.49-margin-24);
  const speed=small?min(88,hw*.227):145;
  const space=right-speed-left;
  const C=Trip.career,early=!C.has('jobs'),first=!Trip.data.level[0]&&early;
  const stacked=small&&space<320&&C.has('photo')&&C.has('camera')&&C.has('pit');
  const count=+C.has('rally')+ +C.tab(0)+ +C.has('pit')+ +C.tab(5)+ +C.has('photo')+2*(!stacked&&C.has('camera'));
  // Reserve a thumb-width per action before stretching the flag and condition car.
  const wide=space>=404,unit=min(44,space/max(1,count)),limit=(space-unit*max(0,count-2))/2;
  const flag=wide?110:max(unit,min(56,limit,space*.15)),pit=wide?74:max(unit,min(66,limit,space*.171));
  const rest=space-(C.has('rally')?flag:0)-(C.has('pit')?pit:0);
  const col=min(sz,rest/max(1,count- +C.has('rally')- +C.has('pit'))),seat=max(32/k,col);
  const slot=col-(seat-col)/4;
  const cashX=questLeft();
  const items=[];
  let x=left;
  function add(label,id,w,action){
    items.push([label,x,y,w,sz,action,id]);x+=w
  }
  if(C.has('rally'))add('Rally','rally',flag,()=>RallyUI.open());
  if(first&&C.tab(0)&&Trip.can(0))add('Buy engine','fit',min(215,space),()=>{
    if(!Trip.data.level[0]&&Trip.buy(0))placeButtons()
  });
  else if(C.tab(0))add('Garage','garage',slot,()=>Book.open(0));
  if(firstPayout())add('Claim bolt','firstBolt',min(185,right-x-101),()=>{
    if(firstPayout()&&Trip.claim(0))placeButtons()
  });
  if(C.has('pit'))add('Pit stop','pit',pit,()=>Pit.open());
  if(C.tab(5))add('Radio stations','fm',slot,()=>Book.open(5));
  if(C.has('photo'))add('Take postcard','shot',slot,()=>{Trip.snap();dirty=true});
  function viewControl(label,id,width,action){
    if(stacked)items.push([label,right+6-(id==='full'?44:96),y-66,44,44,action,id]);
    else add(label,id,width,action)
  }
  if(C.has('camera'))viewControl(drive.cam===5?'Exterior view':'Cockpit view','cockpit',seat,toggleCockpit);
  if(C.has('camera')||isFull())viewControl(isFull()?'Exit full screen':'Full screen','full',slot,fullScreen);
  if(drive.pause||C.has('boost'))items.push([drive.pause?'Resume drive':'Boost',right-speed,y,speed+6,sz,()=>{
    if(drive.pause)setPause(false);
    else if(!Trip.boost()&&!Trip.follow())Trip.show(Trip.data.boost?'boost active':'boost '+floor(Trip.data.charge)+'%')
  },'boost']);
  items.push(['Drive settings',margin-5,mt-6,early&&!Trip.data.season?title+24:wideTitle()?266:44,early&&!Trip.data.season||wideTitle()?max(44,title*.18+20):54,()=>Book.open(7),'title']);
  const {fill,cargo}=returnActions()||{};
  // When the recap leaves, keep the same cargo action on the balance.
  const pending=!cargo&&Trip.data.crate&&C.tab(3)&&!combined();
  const rewards=!Trip.data.crate&&!fill&&C.tab(2)&&(Trip.stages.ready()||[0,1,2].some(Trip.claimable));
  const goal=C.hud(),tasks=rewards&&!goal.club&&!/^(bank|stage|job|rookie|discoverCrew|practice|bolts)/.test(goal.id);
  const dock=pending||tasks?walletWidth()+12:0;
  if(!early||Trip.data.season)items.push(['Open quests',cashX,mt-6,right-cashX+6-dock,56,()=>{const g=C.hud();Book.open(2,false,-1,null,g.direct?4:g.task?0:6)},'cash']);
  if(fill&&Trip.fuelFactor()<1)items.push(['Refuel free',...fill,()=>{
    if(returnActions()?.fill&&Trip.fuelFactor()<1&&Trip.refuel())placeButtons()
  },'fill']);
  if(tasks)items.push(['Review task rewards',right+6-dock,mt-6,dock,64,()=>Book.open(2,false,-1,null,0),'payout']);
  if(cargo||pending)items.push(['Review crew cargo',...(cargo||[right+6-dock,mt-6,dock,64]),()=>{
    if(!Trip.data.crate)return;
    const report=returnActions()?.cargo&&Trip.notice.away;
    if(report){Trip.notice.until=0;Trip.notice.away=null}
    Book.open(3,false,-1,report||{})
  },'cargo']);
  return items
}
const controlKey=boxes=>boxes.map(b=>b[6]==='garage'&&b[3]>54?'garage.wide':b[6]==='cargo'?'cargo'+b[2]+'-'+Trip.data.crate:b[6]==='fill'?'fill'+b[2]:b[6]).join('.');
// Compare at this frame's boost and wear, never against a new car.
function fuelGap(){
  const rate=Trip.rate();
  return Trip.dec(rate/Trip.fuelFactor()-rate)
}
function nameFuel(button){
  if(!button)return;
  const note=Trip.fuelFactor()<1?'Low fuel. A free refuel restores '+fuelGap()+' CR/s':'';
  if(button.fuel!==note)button.setAttribute('aria-description',button.fuel=note)
}
let fuelStart=0;
let roadKeys='',newBadge=null,questKey,questAt;
function nameJourney(b,goal){
  const name='Quest • '+(Trip.fitted.test?'Road test':goal.label);
  if(b&&b.getAttribute?.('aria-label')!==name)b.setAttribute('aria-label',name)
}
function placeButtons(){
  const old=keyboard&&document.activeElement?.padBox?.id;
  const previousReview=keyboard&&controlById('cancel');
  clearEventControl?.();clearEventControl=null;controlEvent=null;
  nav.replaceChildren();buttons=[];
  if(menu==='welcome')Guide.draw(false);
  else if(menu==='pit'){
    const {x,y,W,H}=Pit.layout();
    const backing=document.createElement('div');
    backing.style.cssText='position:absolute;pointer-events:auto;left:'+(hudBounds.left+x*k)+'px;top:'+(hudBounds.top+y*k)+'px;width:'+W*k+'px;height:'+H*k+'px';
    nav.appendChild(backing);
    Pit.attach(backing)
  }else if(menu==='book')Book.buttons();
  else if(menu==='rally')RallyUI.draw(false);
  else if(menu==='pad')GamepadInput.guide(false);
  else if(screenMode)button('Exit cinema view',hw-56,hh-56,50,50,fullScreen,'full');
  else if(!hidden){
    const boxes=homeBoxes();
    roadKeys=controlKey(boxes);
    boxes.forEach(b=>{
      button(...b);
      if(b[6]==='cash')nameJourney(buttons.at(-1),Trip.career.hud());
      if(b[6]==='cargo')describeLast((Trip.notice.away?.pending||Trip.fmt(Trip.data.crate)+' bolts  '+Trip.fmt(Trip.data.haul)+' CR')+' ready to collect')

      if(b[6]==='pit'||b[6]==='fill')nameFuel(buttons.at(-1));
      if(b[6]==='firstBolt')describeLast(Trip.fmt(Trip.reward(0))+' credits and one bolt.');
      if(b[6]==='fit')describeLast('12 credits. +'+Trip.dec(Trip.gain(0))+' credits per second and +6 kilometres per hour.');
      if(shortcuts[b[6]])buttons.at(-1).setAttribute('aria-keyshortcuts',shortcuts[b[6]])
    });
    const e=Service.event();
    if(!drive.pause&&e&&!e.won)eventControl(e)
  }
  if(GamepadInput.active)GamepadInput.layout();
  else if(keyboard){
    // Keep focus on the same action as the book grows. Enter every
    // confirmation on Cancel, including reviews opened from a shortcut.
    const cancel=controlById('cancel');
    const preview=buttons.some(b=>b.padBox.id==='car4');
    const fallback=old==='fill'?'pit':old==='sponsor'?'stage'+Trip.data.stage:
      old==='cancel'&&menu==='book'&&Book.tab()===7?'close':
      preview&&(old==='again'||old==='cancel')?'car'+(Trip.data.season===3?4:Trip.data.model):
      menu==='welcome'&&old==='prev'?'learn':
      menu==='home'&&drive.pause&&old==='goal'?'boost':'goal';
    const target=menu==='rally'&&Rally.state?.paused&&old!=='rally-first'?controlById('rally-second'):
      cancel&&previousReview?.title!==cancel.title?cancel:
      controlById(old)||
      controlById(previousReview?.returnTo)||
      controlById(old==='picker'?Book.selection():'picker')||
      controlById(fallback)||
      (menu==='book'&&old?controlById('close'):null);
    target?.focus({preventScroll:true})
  }
}
// Only owned or previously spent bolts reveal the counter. Cargo is pending.
function boltBalance(d){return d.bolts||d.seenBolts||d.cup||d.season||d.shop.some(Boolean)}
let totals,flash=0,skillBalance,skillFlash=0;
function money(r,y,maxW,mini=false,heading){
  const d=Trip.data,kits=Service.state.kits,small=mini||maxW<202;
  // Borrow the rate slot briefly. The live wallet and pending rewards stay put.
  const fit=Trip.fitted,debit=!mini&&!drive.pause&&fit.debit&&performance.now()-fit.at<1400;
  const cash=Trip.credits()+' CR',velocity=drive.pause?'paused':debit?'Auto -'+fit.debit:'+'+Trip.dec(Trip.rate())+'/s';
  const bolts=boltBalance(d);
  const h=small?15:19,n=Trip.fmt(d.bolts),boltW=bolts?min(maxW*.46,20+n.length*h*.83):0;
  const divide=r-boltW;
  const button=controlById(mini?menu==='pit'?'leave':'close':'cash');
  const pts=Trip.availablePoints(),unlocked=pts>0||Trip.career.has('skills');
  if(pts!==skillBalance){
    if(skillBalance!=null&&!reduce)skillFlash=performance.now()+900;
    skillBalance=pts
  }
  const star=Trip.notice.scenic&&performance.now()<Trip.notice.until;
  const counts=[d.bolts,kits,d.cup].join();
  if(counts!==totals){
    if(totals&&!reduce)flash=performance.now()+720;
    totals=counts
  }
  const pulse=reduce?0:sin(Math.PI*clamp((max(flash,Trip.notice.scenic||0)-performance.now())/720));
  if(!mini){
    rect(r-maxW-5,y-5,maxW+10,h+26,'#100c22df');
    rect(r-maxW-5,y-5,maxW+10,2,gold)
  }
  if(pulse)rect(r-maxW,y+h+2,maxW*pulse,2,cyan);
  const held=(n,key)=>', '+n+' '+key+(n===1?'':'s');
  const summary=cash+(bolts?held(d.bolts,'bolt'):'')+(unlocked?held(pts,'skill point')+' (Skill stars)':'')+(kits?held(kits,'kit'):'')+(d.cup?held(d.cup,'cup'):'');
  if(mini&&button&&button.balance!==summary)button.setAttribute('aria-description',button.balance=summary);
  if(bolts)rect(divide+1,y-2,boltW+2,h+4,'#143a50');
  type(cash,divide,y,h,gold,maxW-boltW,1);
  if(bolts){
    icon('nut',divide+4,y,h,cyan);
    type(n,r,y,h,cyan,boltW-h-6,1)
  }
  const ty=y+h+5,parts=mini&&(menu==='pit'||Book.tab()===0&&Trip.career.has('pit')),cups=mini&&menu==='book'&&Book.tab()===2&&League.title()==='milestones'&&d.cup;
  const detail=parts&&kits?Trip.fmt(kits)+(kits===1?' kit':' kits'):cups?d.cup+'/8 Cups won':velocity;
  if(mini&&['garage','skills','quests'].includes(heading)&&!(parts&&kits))return;
  type(detail,r,ty,12,parts?green:cups?lavender:drive.pause?ash:star||debit?gold:green,cups?maxW:heading?maxW*.48:!mini&&unlocked?maxW*.51:maxW,1);
  if(mini&&cups)return;
  if(mini)return !parts&&type(heading,r-maxW,ty,12,lavender,maxW*.48);
  if(unlocked){
    const lift=sin(Math.PI*clamp((skillFlash-performance.now())/900))*3;
    icon('skills',r-maxW-lift,ty-lift,13+2*lift,lavender);
    type('Skill '+pts,r-maxW+16,ty,12,pts?lavender:ash,maxW*.47-16)
  }
  if(hidden||screenMode||!button)return;
  const link=buttons.find(b=>b.padBox.id==='payout'||b.padBox.id==='cargo'&&b.padBox.cy<mt+50);
  if(link){
    const left=r-maxW-5;
    const waiting=Trip.fuelFactor()<1&&hot!==link.padBox.id;
    rect(left,ty+14,maxW+10,15,waiting?'#223448':hot===link.padBox.id?white:green);
    type(d.crate?'Cargo '+Trip.fmt(d.crate)+' bolts >':'Tasks ready >',left+5,ty+16,11,waiting?cyan:'#142124',maxW)
  }
  const goal=Trip.career.hud(),tint=hot==='cash'?white:goal.ready?green:gold;
  let [title,prize]=goal.quest||[goal.label,Trip.fitted.test?'1 km road test':goal.id==='stage'?'Kit + bolts':'View quests'];
  if(Trip.notice.training&&performance.now()<Trip.notice.until&&goal.id==='stage'&&!goal.ready)prize=Trip.notice.training;
  const x=max(margin+39,r-578)+2,w=r-maxW-11-x,top=y-5;
  nameJourney(button,goal);
  const spoken=summary+(debit?'. Auto spent '+fit.debit+' CR on '+Trip.upgrades[fit.i]:'')+'. '+(goal.fund?goal.fund+'. ':'')+title+'. '+prize+(goal.direct?'. Review permanent upgrades':goal.task?'. Open tasks':'. Open quests');
  if(button.balance!==spoken)button.setAttribute('aria-description',button.balance=spoken);
  rect(x,top,w,48,'#101429f7');
  const key=goal.id+goal.ready+(goal.checkpoint??'');
  if(questKey!==key){questKey=key;questAt=performance.now()}
  const age=performance.now()-questAt;
  if(goal.fund&&age>8000){title=Trip.series[d.cup]+' tune';prize=goal.fund}
  const size=w<155?13:17,beat=(goal.ready||goal.checkpoint)&&!reduce&&age<2400?sin(age*Math.PI/800)**2*3:0;
  const side=w<154?0:34;
  if(side)rect(x+3,top+3,side,38,goal.ready?'#104244':'#313856');
  if(side)icon(Guide.symbol(goal.id),x+3+side*.15-beat/2,top+22-side*.35-beat/2,side*.7+beat,tint);
  const lead=side+5;
  const single=prize?.endsWith('if won');
  type(title,x+lead,top+(single?15:7),size,tint,w-lead-4);
  if(!single)type(prize,x+lead,top+26,13,white,w-lead-4);
  rect(x,top+45,w,3,'#544960');
  const fill=w*clamp(goal.ratio);
  rect(x,top+45,fill,3,tint);
  if(Trip.fitted.test||goal.task){
    for(let j=1;j<4;j++)rect(x+w*j/4,top+44,2,4,white);
    rect(x+max(0,min(fill-3,w-6)),top+42,6,6,tint)
  }

}
function toast(now,x,y,w){
  if(now>=Trip.notice.until)return Guide.popup(now);

  if(w<90)return;
  let str=Trip.notice.text,b=min(str.length*11+23,w);
  ui.save();shadow(false);ui.globalAlpha=clamp((Trip.notice.until-now)/380);
  const reward=Trip.notice.reward;
  if(Trip.notice.away&&w>=210&&y>35&&y+39<=hh){
    const {title,gains}=Trip.notice.away;
    const batch=combined(),pending=!batch&&Trip.notice.away.pending;
    const fuel=(!pending||Trip.notice.away.low)&&Trip.notice.away.fuel;
    const {fill,cargo}=menu==='home'&&returnActions()||{};
    const h=45+(fuel&&!fill?20:0)+(cargo||fill?roadHeight()+2:pending?22:0);
    const width=min(310,w),left=x-width/2,top=min(y-6,hh-h-4);
    rect(left,top,width,h,'#140f20ed');
    type(title,x,top+5,12,cyan,width-12,.5);
    if(fill){
      const [u,v,a,b]=fill,low=Trip.fuelFactor()<1;
      rect(u,v,a,b,!low?'#292338':hot==='fill'?white:gold);
      const ink='#142124';
      type(low?'Fill free':'Tank full',u+a/2,v+5,14,low?ink:green,a-8,.5);
      type(low?'+'+fuelGap()+' CR/s':Trip.dec(Trip.rate())+' CR/s',u+a/2,v+25,12,low?ink:white,a-8,.5)
    }
    if(fill&&!pending&&Trip.notice.away.arriving)type('Crew en route',x+width/4,fill[1]+15,12,white,width/2-12,.5);
    if(pending){
      const line=(dy,label,value,symbol,c)=>{
        rect(left+4,top+dy,width-8,19,'#292338');
        icon(symbol,left+9,top+dy+3,12,c);
        type(label,left+26,top+dy+3,12,c,60);
        type(value,left+width-9,top+dy+3,12,white,width-99,1)
      };
      line(21,'Banked',gains.replaceAll('  +','  ').slice(1),'coin',gold);
      if(cargo){
        const [u,v,a,b]=cargo;
        const wait=fill&&Trip.fuelFactor()<1&&hot!=='cargo',ink=wait?cyan:'#142124';
        rect(u,v,a,b,wait?'#223448':hot==='cargo'?white:green);
        type(fill?'Crew cargo >':'Review crew cargo >',u+a/2,v+5,14,ink,a-14,.5);
        type(pending,u+a/2,v+25,12,ink,a-10,.5)
      }else line(43,'Crew',pending,'nut',green)
    }else type((batch?'Banked ':'')+gains,x,top+23,14,gold,width-12,.5);
    if(fuel&&!fill)type(fuel,x,top+(pending&&!cargo?66:44),13,Trip.fuelFactor()<1?gold:white,width-12,.5)
  }else if(Trip.notice.print!=null&&menu==='home'&&w>=210&&y+52<hh-mb-90){
    const d=Trip.data,id=Trip.notice.print,img=Trip.photo(id),width=min(292,w),left=x-width/2;
    const top=y-10+(reduce?0:9*clamp((Trip.notice.until-now-2700)/300)**2);
    const [pay,progress]=str.split('\n');
    rect(left,top,width,58,'#140f20f7');
    rect(left+5,top+4,82,50,white);
    if(img)ui.drawImage(img,left+7,top+6,78,46);
    else icon('camera',left+32,top+15,26,'#142124');
    type(drive.places[id%10],left+94,top+6,13,white,width-100);
    type(pay,left+94,top+23,13,Trip.notice.color,width-100);
    type(progress||(d.cup<8&&Trip.gallery()<=Trip.targets()[1][2]?Trip.series[d.cup]+' '+Trip.gallery()+'/'+Trip.targets()[1][2]:'Print earned'),left+94,top+40,12,green,width-136);
    if(progress)for(let i=0;i<2;i++){
      const fill=i<Trip.gallery(),r=reduce||!fill?0:4*sin(Math.PI*clamp((Trip.notice.until-now-2300)/700));
      icon('camera',left+width-36+i*16-r/2,top+39-r/2,13+r,fill?green:ash)
    }
  }else if(Trip.notice.diamonds){
    const size=reduce?20:20+6*sin(Math.PI*clamp((Trip.notice.until-now-3200)/800));
    const top=y-10,progress=reduce?1:smooth(clamp((now-Trip.notice.until+4000)/700));
    rect(x-w/2,top,w,49,'#14132bef');
    rect(x-w/2,top+47,w*progress,2,cyan);
    icon('diamond',x-w/2+18-size/2,top+15-size/2,size,cyan);
    type(str,x-w/2+35,top+7,14,cyan,w-42);
    type(Trip.notice.diamonds,x,top+27,13,white,w-12,.5)
  }else if(Trip.notice.plate&&w>=210&&y>=20){
    const cup=Trip.notice.plate,width=min(310,w),left=x-width/2,top=y-18;
    rect(left,top,width,47,'#150f23f7');
    for(let i=0;i<8;i++)rect(left+4+(i%2)*5,top+3+i*5,5,5,i<4?gold:white);
    type(str,x+6,top+6,14,gold,width-27,.5);
    type('Income '+Trip.career.cupGain(cup-1)+' • total +'+25*cup+'% base',x+6,top+26,12,green,width-27,.5)
  }else if(reward&&w>=210){
    const rise=reduce?0:8*(1-clamp((now-reward.at)/250))**3;
    const club=menu==='book'&&Trip.data.cup===1&&reward.tip&&y>mt+36;
    const width=min(284,w),left=x-width/2,top=y+rise-8-(club?19:0);
    const earned=reduce?1:1-(1-clamp((now-reward.at)/320))**3;
    const tip=club||reward.tip&&menu==='home'&&top+51<hh-mb-100;
    const h=tip?51:32;
    rect(left,top,width,h,'#140f20f7');
    rect(left,top,3,h,gold);
    rect(left+4,top+h-2,(width-4)*earned,2,'#766043');
    if(tip)type(reward.tip,x,top+30,12,white,width-16,.5);
    icon('coin',left+10,top+7,18,gold);
    type('+'+Trip.fmt(floor(reward.cr*earned))+' CR',left+34,top+9,14,gold,width*.53-39);
    const pop=reduce?0:4*sin(Math.PI*clamp((now-reward.at)/540));
    icon('nut',x+6-pop,top+7-pop,18+2*pop,cyan);
    type('+'+Trip.fmt(reward.bolts)+(reward.bolts===1?' bolt':' bolts'),x+30,top+9,14,cyan,width/2-36)
  }else{
    if(Trip.notice.scenic&&!str.includes('\n'))str=str.replace('  +','\n+');
    const [line,hint]=str.split('\n');
    if(hint)y=min(y,hh-mb-46);
    rect(x-b/2,y-9,b,hint?51:32,'#140f20e6');
    if(Trip.notice.road!=null&&b>200){
      routeCard(Trip.notice.road,x-b/2+3,y-6,49,hint?45:26);
      x+=26;b-=52
    }
    if(Trip.notice.scenic){
      icon('star',x-b/2+5,y-1,16,gold);
      x+=10;b-=20
    }
    type(line,x,y,13,Trip.notice.color,b-15,.5);
    if(hint)type(hint,x,y+20,12,green,b-15,.5)
  }
  ui.restore()
}
// A side elevation of the coupe. The lights, apron, hood, cabin and
// wheels are independently painted from the five live service records.
const statusCar=(()=>{
  let sheet,last='';
  return (x,y,w)=>{
    const paints=Service.jobs.map((_,j)=>Service.color(j));
    const key=paints.join('');
    if(!sheet||last!==key){
      sheet||=canvas(38,17);last=key;
      const g=sheet.getContext('2d'),[motor,lamps,intake,cool,wheel]=paints;
      g.clearRect(0,0,38,17);
      const box=(x,y,w,h,t)=>{g.fillStyle=t;g.fillRect(x,y,w,h)};
      const bg='#151226',rim='#d5dad9';
      // Body shadow and raked glass.
      box(0,9,38,5,bg);box(2,7,34,4,bg);box(5,6,9,2,bg);
      for(let i=0;i<6;i++)box(17-i,1+i,10+i*2,2,bg);
      box(17,2,10,1,intake);
      for(let i=0;i<4;i++){box(16-i,3+i,2,1,intake);box(27+i,3+i,2,1,intake)}
      box(23,3,1,5,intake);box(26,3,1,4,intake);box(13,7,18,1,intake);
      box(1,10,36,3,intake);box(3,8,32,2,intake);
      box(5,7,8,3,motor);box(3,8,11,2,motor);box(6,7,5,1,'#daf8d3');
      box(1,10,4,3,cool);box(2,11,2,1,bg);
      box(3,6,4,2,bg);box(3,6,3,1,lamps);box(2,8,4,2,lamps);
      box(30,6,6,1,intake);box(33,7,2,2,intake);box(34,8,2,2,lamps);
      box(13,8,1,5,bg);box(25,8,1,5,bg);
      box(18,8,5,5,'#e5e6da');box(19,9,3,1,bg);box(21,10,1,1,bg);box(20,11,1,1,bg);
      box(13,12,2,1,intake);
      for(const x of [9,30]){
        box(x-3,9,7,7,bg);box(x-2,8,5,9,bg);box(x-4,10,9,4,bg);
        box(x-2,10,5,5,wheel);box(x-1,9,3,7,wheel);box(x-3,11,7,3,wheel);
        box(x-1,11,3,3,bg);box(x,12,1,1,rim)
      }
    }
    const aa=ui.imageSmoothingEnabled;ui.imageSmoothingEnabled=false;
    ui.drawImage(sheet,Math.round(x),Math.round(y),Math.round(w),Math.round(w*17/38));
    ui.imageSmoothingEnabled=aa
  }
})();
function conditionButton(x,y,w,h,small,filling){
  const n=Service.pending(),loss=filling?0:Math.round(100*(1-Service.output()*Trip.fuelFactor())),cw=min(w-3,small?58:64);
  const cx=x+w/2,cy=y+h/2;
  const low=Trip.fuelFactor()<1;
  if(!low)fuelStart=0;
  if(!filling&&low){
    if(!fuelStart)fuelStart=performance.now();
    const age=performance.now()-fuelStart,lift=reduce||age>1800?0:2*sin(age*Math.PI/600)**2;
    const ink='#171628';
    shadow(false);
    rect(x+1,y+1,w-2,h-2,hot==='pit'?white:gold);
    icon('fuel',cx-7,y+4-lift,14,ink);
    type('Free',cx,cy-4,12,ink,w-5,.5);
    type('+'+fuelGap()+'/s',cx,y+h-14,11,ink,w-5,.5);
    shadow();
    return
  }else{
    statusCar(cx-cw/2,cy-cw*.224-(loss?5:2),cw);
    if(loss)type('-'+loss+'% CR',cx,cy+cw*.224-2,small?10:11,pink,w-3,.5);
    if(filling)return;
    rect(cx-cw/2,y+2,cw,2,'#584660');
    rect(cx-cw/2,y+2,cw*Trip.data.fuel/Trip.capacity,2,cyan)
  }
  if(n||Service.state.kits)rect(cx+cw*.35,cy-cw*.224-4,5,5,n?gold:cyan)
}
function rallyButton(x,y,w,h,hover){
  const wide=w>70,W=w-(wide?8:4),H=min(W,36),X=x+(w-W)/2,Y=y+(h-H)/2-1;
  const tint=hover?white:gold;
  // A cut-corner brass start plate, the one solid control on the road.
  shadow(false);
  rect(X+3,Y,W-6,H,tint);rect(X,Y+3,W,H-6,tint);
  rect(X+3,Y,W-6,2,'#fff0c8');rect(X+3,Y+H-2,W-6,2,'#c38352');
  const side=min(24,H-7);
  const u=wide?X+8:X+(W-side)/2,v=Y+(H-side)/2+1;
  icon('flag',u,v,side,'#23172a');
  if(wide)type('rally',u+side+6,Y+H/2-9,15,'#23172a',W-44);
  shadow()
}
let controlEvent=null,clearEventControl=null;
function roadBox(){
  const room=headerRoom();
  if(room>=250){
    const W=min(room,275);
    return {W,X:headerStart()+(room-W)/2,Y:mt}
  }
  const W=min(hw-2*margin,250);
  return {W,X:splitRoad()?10:(hw-W)/2,Y:mt+64}
}
function burstLabel(){
  return drive.burst&&!drive.burstWait?'Burst':drive.burstCooldown?'Tap in '+Math.ceil(drive.burstCooldown)+'s':''
}
function sprintAction(){
  const d=Trip.data;
  if(!d.boost&&d.charge>=100)return 'boost';
  const wait=d.charge>=100?min(drive.burstCooldown,d.boost):drive.burstCooldown;
  return wait?'wait '+Math.ceil(wait)+'s':'burst'
}
// The event strip is a second steering surface. It works even in the
// cockpit view, where the driver's car can't be grabbed from outside.
function eventControl(e){
  controlEvent=e;
  const {W,X,Y}=roadBox(),target=Service.gate(e);
  const live=()=>Service.event()===e&&!e.won&&driving();
  if(!target){
    const sprint=e.kind==='sprint';
    button(sprint?'Sprint boost':'Night photo',X,Y,W,roadHeight(),()=>{
      if(!live())return;
      if(sprint){if(!Trip.boost())quickBurst()}
      else if(!Trip.snap()&&Trip.data.shot>.01)Trip.show('camera  '+Math.ceil(Trip.data.shot)+'s')
    },'road');
    return
  }
  button('Steer into green • drag or hold J or L',X,Y,W,53,()=>{},'road');
  const b=buttons[buttons.length-1];
  b.style.touchAction='none';b.style.cursor='ew-resize';
  let id=null;
  function slide(ev){
    if(ev.pointerId!==id||!live())return;
    const pos=clamp(((ev.clientX-hudBounds.left)/k-X-16)/(W-32));
    steer.target=laneLimit((steer.sign>0?pos:1-pos)*3.9-.69);
    dirty=true
  }
  b.addEventListener('pointerdown',ev=>{
    if(!live()||ev.button!==0||ev.isPrimary===false||pointer||steer.keys||id!==null)return;
    id=ev.pointerId;b.setPointerCapture?.(id);
    interruptShot(true);steer.held=true;steer.sign=cos(look.yaw)<0?-1:1;
    steer.coast=0;slide(ev)
  });
  b.addEventListener('pointermove',slide);
  function end(ev){
    if(id===null||ev&&ev.pointerId!==id)return;
    id=null;releaseCar()
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,end);
  clearEventControl=end
}
// Advise the input now. The white pin and earned progress follow the car.
function lineCue([lo,hi],coast,sign){
  const manual=steer.held||steer.keys;
  if(coast)return manual?'release':'coasting';
  const aim=manual?steer.target:steer.x;
  if(aim>=lo&&aim<=hi)return manual?'hold':'press';
  return (aim-lo)*sign>0?'< drag':'drag >'
}
function roadPrompt(e){
  const S=Service,coast=e.kind==='heat'&&e.phase;
  const target=S.gate(e),left=e.won?1-(e.wonAt-e.left)/3.6:e.left/e.duration,accent=e.won?green:e.kind==='heat'||e.kind==='sprint'?gold:cyan;
  if(left<=0)return;
  const title=S.names[e.kind];
  const inside=target&&steer.x>=target[0]&&steer.x<=target[1];
  const sign=steer.held||steer.keys?steer.sign:cos(look.yaw)<0?-1:1;
  const word=target?lineCue(target,coast,sign):'photo';
  const {W,X,Y}=roadBox();
  const sprint=!e.won&&e.kind==='sprint';
  const h=e.won?35:target?53:roadHeight();
  const win=e.won;
  const iconName=win?'check':target?'grip':e.kind==='sprint'?'bolt':'camera';
  ui.save();shadow(false);
  rect(X+3,Y,W-6,h,'#120f1feb');rect(X,Y+3,W,h-6,'#120f1feb');
  rect(X+4,Y+h-2,W-8,2,'#514362');
  rect(X+4,Y+h-2,(W-8)*left,2,accent);
  icon(iconName,X+10,Y+(sprint?12:7),18,accent);
  const winLabel='+'+Trip.fmt(e.prize)+' CR  +1 bolt'+(e.kit?'  +1 kit':'');
  if(win)type(winLabel,X+36,Y+10,13,green,W-47);
  else if(sprint){
    const action=sprintAction(),wait=action.startsWith('wait'),x=X+W-100;
    const b=controlById('road');
    if(b&&b.sprintAction!==action){
      b.sprintAction=action;
      b.setAttribute('aria-disabled',String(wait));
      b.setAttribute('aria-description',wait?action:action==='burst'?'Quick burst without spending charge':'Activate charged boost')
    }
    type('sprint  '+Math.ceil(e.left)+'s',X+36,Y+14,13,white,W-144);
    rect(x,Y+6,94,30,wait?'#40384c':hot==='road'?white:gold);
    type(wait?action:action+' >',x+47,Y+14,13,wait?white:'#171125',84,.5)
  }
  else{
    type(title,X+36,Y+10,13,white,W*.48);
    type(word,X+W-11,Y+10,13,inside&&word==='hold'?green:accent,W*.32,1);
    if(target){
      const control=controlById('road');
      if(control&&control.cue!==word){
        control.cue=word;
        control.setAttribute('aria-description',{release:'Release steering',coasting:'Coasting to center',hold:'Hold position',press:'Press and hold in green','< drag':'Drag left','drag >':'Drag right'}[word])
      }
      const width=W-32;
      const pos=x=>X+16+width*(sign>0?(x+.69)/3.9:(3.21-x)/3.9);
      const a=pos(target[0]),b=pos(target[1]),w=Math.abs(a-b);
      rect(X+16,Y+34,width,5,'#5d506f');
      rect(min(a,b),Y+32,w,9,'#409880');rect(min(a,b),Y+32,w*clamp(e.hold),9,green);
      rect(min(a,b),Y+31,2,11,green);rect(max(a,b)-2,Y+31,2,11,green);
      if(steer.held||steer.keys){
        const aim=pos(steer.target),c=word==='hold'?green:gold;
        rect(aim-5,Y+24,10,2,c);rect(aim-2,Y+26,4,2,c)
      }
      const px=pos(steer.x);rect(px-3,Y+29,6,15,'#0e0a17');rect(px-2,Y+30,4,13,white)
    }
  }
  ui.restore()
}
// The first road has no toolbar. A pocket-sized odometer shows just
// the next reward, then gives its space back to the driving view.
function driveMeter(x,line,w,part,symbol,now){
  const u=x+(w-39)*part,y=line-21;
  rect(x,y+21,w,3,'#6b586b');rect(x,y+21,(w-39)*part,3,green);
  const bob=reduce?0:Math.round(sin(now*.008));
  icon(symbol,x+w-15,y+7,15,gold);
  // A tiny moving coupé with a two-pixel windscreen and blinking tail.
  rect(u,y+15+bob,20,5,white);rect(u+6,y+11+bob,9,5,white);
  rect(u+9,y+12+bob,5,3,'#504264');rect(u,y+16+bob,3,2,pink);
  rect(u+2,y+18+bob,4,4,'#35253b');rect(u+14,y+18+bob,4,4,'#35253b');
}
function firstMiles(now,garage){
  const d=Trip.data;
  if(garage&&!d.level[0])return;
  const x=margin+(garage?54:0),y=hh-mb-31,w=min(154,hw-x-margin-88);
  const part=garage?clamp(d.progress[0]):clamp(d.earned/12);
  const n=garage?Math.ceil((1-part)*1000)+' m to bolt':Math.ceil(12-d.earned)+' CR to engine';
  shadow(false);
  driveMeter(x,y+21,w,part,garage?'nut':'garage',now);
  type(n,x,y-9,13,part>=.9?green:gold,w);
  shadow();
  type(Math.round(drive.speed)+' km/h',hw-margin,y+6,hw<600?13:18,cyan,85,1)
}
// Keep the road clear. A new song gets a short ident. Repeating the same
// loop, seeking and opening another menu never retrigger it.
let shownSong=0,songAt=0;
function songBox(boxes,length){
  const small=hw<600||hh<390,size=small?13:17,h=size+14;
  const pit=boxes.find(b=>b[6]==='pit'),seat=boxes.find(b=>b[6]==='cockpit');
  const bottom=pit?pit[2]:hh-mb-(hw<600?42:50);
  const right=seat&&seat[2]<bottom?seat[1]-6:hw-margin;
  const x=margin-4,w=min(right-x,Math.ceil(length*size*.834)+size+23);
  return {x,y:bottom-h-(pit&&Trip.fuelFactor()<1?27:8),w,h,size}
}
function songCard(now,boxes){
  const tag=Radio.banner;
  if(!tag||Trip.pace.window&&Trip.data.charge<100||(!hudBounds.touch&&shortcuts[hot])||Service.roadCard()||Guide.teaching||now<Trip.notice.until)return;
  if(!Trip.data.jobs[0]&&!Trip.data.cup&&!Trip.data.season)return;
  if(tag.serial!==shownSong){shownSong=tag.serial;songAt=now}
  const age=now-songAt;
  if(age<0||age>=5600)return;
  const title=Radio.tracks[tag.index].title;
  const {x,y,w,h,size}=songBox(boxes,title.length);
  ui.save();shadow(false);
  ui.globalAlpha=reduce?1:smooth(age/310)*clamp((5600-age)/540);
  rect(x,y,w,h,'#110e20cc');
  icon('FM',x+6,y+6,size+2,lavender);
  type(title,x+size+16,y+7,size,cyan,w-size-22);
  ui.restore()
}
const shortcuts={garage:'B',rally:'G',pit:'W',fm:'R',shot:'P',cockpit:'V',full:'F'};
// Mouse and keyboard share the same hint. Keep touch and event lanes clear.
function shortcutHint(boxes){
  if(hudBounds.touch||GamepadInput.active||Service.roadCard()||!shortcuts[hot])return;
  const target=boxes.find(item=>item[6]===hot);
  if(!target)return;
  const [label,x,top,w]=target,width=44+label.length*11;
  const y=top-(Trip.fuelFactor()<1&&boxes.some(b=>b[6]==='pit'&&b[2]===top)?21:0);
  const left=max(margin,min(hw-width-margin,x+w/2-width/2));
  shadow(false);
  rect(left,y-36,width,31,'#151120fa');
  rect(left+5,y-31,22,21,gold);
  type(shortcuts[hot],left+16,y-27,13,'#231830',20,.5);
  type(label,left+34,y-27,13,white,width-38);
  shadow()
}
function home(now){
  const boxes=homeBoxes(),small=hw<600,d=Trip.data;
  const box=id=>boxes.find(item=>item[6]===id);
  // Pool contrast under the controls without darkening the whole road.
  if(!hidden&&!screenMode&&box('boost')){
    const strip=ui.createLinearGradient(0,hh-mb-76,0,hh);
    strip.addColorStop(0,'#100d1c00');strip.addColorStop(.64,'#100d1c9e');strip.addColorStop(1,'#100d1cd9');
    rect(0,hh-mb-76,hw,mb+76,strip)
  }
  shadow();money(hw-margin,mt+4,walletWidth());
  if(hidden||screenMode){if(screenMode)icon('exit',hw-43,hh-43,24);return}
  songCard(now,boxes);
  const current=controlKey(boxes);
  if(roadKeys!==current){
    const fresh=boxes.find(b=>!roadKeys.split('.').includes(b[6])&&!['title','cash','full','cargo','payout','fill'].includes(b[6]));
    if(fresh&&!reduce)newBadge={key:fresh[6],at:now};
    placeButtons()
  }
  if(Trip.fuelFactor()<1){
    for(const b of buttons)if(b.padBox.id==='pit'||b.padBox.id==='fill')nameFuel(b)
  }
  if(box('cash')&&!wideTitle()){
    rect(margin-5,mt-1,41,48,'#100c22e8');
    icon('settings',margin+4,mt+4,23,hot==='title'?white:lavender);
    type(!Trip.stored?'NO SAVE':GamepadInput.active?'R3':'',margin+15,mt+31,11,Trip.stored?lavender:pink,40,.5)
  }else{
    const sw=box('title')[3]-18;
    ui.drawImage(logo,margin,mt-7,sw,sw*56/306);
    const versionY=mt+sw*.181-1;
    type('v'+RELEASE,margin+2,versionY,small?10:12,lavender,Trip.stored?sw:sw*.48);
    if(!Trip.stored){
      type('save off',margin+sw,versionY,small?10:12,pink,sw*.48,1)
    }else if(GamepadInput.active){
      const offset=(small?65:86)+max(0,RELEASE.length-5)*(small?8:10);
      type('R3 help',margin+offset,versionY,small?10:12,cyan,sw-offset)
    }
    // A persistent mark makes the title's settings shortcut discoverable.
    if(sw+margin+19<(box('cash')?.[1]??hw*.502))icon('settings',margin+sw+3,mt+4,14,hot==='title'?white:lavender);
    else if(!GamepadInput.active&&Trip.stored)icon('settings',margin+sw-16,versionY-1,12,lavender);
  }
  const r=hw-margin;
  const icons={garage:'garage',fm:'FM',shot:'camera',full:isFull()?'exit':'full',cockpit:'cockpit'};
  const colors={garage:green,fm:lavender,shot:d.shot>.01?ash:white,full:white,cockpit:drive.cam===5?green:cyan};
  for(const [,x,y,w,h,,key] of boxes){
    if(key==='cargo'||key==='payout'||key==='fill')continue;
    const hover=hot===key,cx=x+w/2,cy=y+h/2;
    if(newBadge?.key===key){
      const f=clamp((now-newBadge.at)/1050);
      if(f>=1)newBadge=null;
      else{
        const lift=sin(f*Math.PI)*9;
        icon('star',cx-11,cy-27-lift,12*(1-f),gold);
        icon('star',cx+5,cy-21-2*lift,9*(1-f),cyan)
      }
    }
    if(key==='fit'||key==='firstBolt'){
      const job=key==='firstBolt';
      shadow(false);
      rect(x,cy-22,w,44,hover?white:green);
      icon(job?'nut':'garage',x+7,cy-11,22,'#142124');
      type(job?'Claim bolt':'Fit engine  12 CR',x+36,cy-16,14,'#142124',w-43);
      type(job?'+'+Trip.fmt(Trip.reward(0))+' CR  +1 bolt':'+'+Trip.dec(Trip.gain(0))+' CR/s  +6 km/h',x+36,cy+3,12,'#142124',w-43);
      shadow();continue
    }
    if(key==='rally'){rallyButton(x,y,w,h,hover);continue}
    if(key!=='pit'&&!icons[key])continue;
    if((key==='full'||key==='cockpit')&&h===44){
      shadow(false);rect(x+2,y+2,w-4,h-4,'#19152bdf');shadow()
    }
    if(hover){shadow(false);rect(x+2,y+2,w-4,h-4,'#352640b8');shadow()}
    if(key==='pit'){conditionButton(x,y,w,h,small,box('fill'));continue}
    const size=min(27,w-9,small?23:27),top=cy-size/2-2;
    const xx=cx-size/2;
    icon(icons[key],xx,top,size,hover?white:colors[key]);
    if(key==='garage'&&Trip.career.tab(1)&&Trip.availablePoints()>0)rect(xx+size-2,top-5,5,5,gold);
    if(key==='shot'){
      const aim=Trip.notice.camera;
      if(aim&&now<aim.until&&aim.id===10*d.station+drive.scene&&drive.weights[drive.scene]>=.8&&d.shot<=.01){
        const lift=reduce?0:2+2*sin(now*.006);
        rect(x+2,y+1,w-4,h-2,'#142124');
        rect(x+3,y+2,w-6,h-12,green);
        icon('camera',cx-size/2,top-lift,size,'#142124')
      }
      const ty=top+size+5,band=Trip.band(),width=min(w-6,36),left=cx-width/2;
      rect(left,ty,width,3,'#635976');
      if(d.shot>.01)rect(left,ty,width*(1-d.shot/5),3,lavender);
      else{
        const hit=Trip.perfect();
        rect(cx-width*band,ty-1,2*width*band,5,green);
        rect(left-1+width*Trip.sweep(),ty-3,2,9,white);
        if(hit&&!reduce)rect(cx-9,top+size+1,18,2,green)
      }
    }
  }
  shortcutHint(boxes);
  if(!box('boost')){
    if(drive.burstCooldown)type(burstLabel(),r,hh-mb-47,12,green,80,1);
    if(!Trip.career.tab(2)&&!box('fit'))firstMiles(now,!!box('garage'));
    else type(Math.round(drive.speed)+' km/h',r,hh-mb-28,small?14:19,cyan,105,1);
    toast(now,...reportBox());return
  }
  const [,x,y,w,h]=box('boost'),cy=y+h*.5;
  const active=d.boost>0,charged=d.charge>=100,sz=small?21:32;
  if(drive.pause){
    shadow(false);
    rect(x,cy-18,w-2,36,hot==='boost'?white:green);
    icon('play',x+6,cy-7,14,'#142124');
    type('resume',x+24,cy-7,14,'#142124',w-31);
    toast(now,...reportBox())
    return
  }
  const speed=Math.round(drive.speed)+'';
  const col=drive.burst?green:active?gold:hot==='boost'?white:cyan;
  const bonus=now<Trip.notice.bonusUntil&&Trip.notice.bonus;
  const turn=Trip.pace.turn,call=Trip.pace.window&&!charged;
  // Change the action in place so a bend never steals focus or a press.
  const boost=controlById('boost');
  const name=call?'Boost: '+(turn?'follow '+(turn<0?'left':'right')+' bend for ':'claim ')+'charge and credits':'Boost';
  if(boost&&boost.title!==name){boost.title=name;boost.setAttribute('aria-label',name)}
  const burst=burstLabel();
  if(boost&&(boost.burst||'')!==burst){
    boost.burst=burst;
    if(burst)boost.setAttribute('aria-description','Car tap • '+burst+'. Separate from charged boost.')
    else boost.removeAttribute('aria-description')
  }
  const test=Trip.fitted.test&&(call?turn?'Bend':'+CR':charged&&!active?'Boost':'');
  const cue=!test&&call&&!bonus&&!active&&!(box('full')?.[2]<y)&&!Service.roadCard();
  if(boost&&!!boost.cue!==!!cue){
    boost.cue=cue;
    const extra=cue?23:0;
    boost.style.top=hudBounds.top+(y-extra)*k+'px';
    boost.style.height=(h+extra)*k+'px'
  }
  if(cue){
    const label=(GamepadInput.active?'A ':hudBounds.touch?'Tap ':'X ')+(d.charge>82?'to fill':'+18%');
    rect(x,y-20,w-2,18,green);
    type(label,x+w/2,y-17,12,'#171125',w-15,.5);
    if(!reduce)rect(x,y-3,(w-2)*clamp(Trip.pace.window/5),2,white)
  }
  icon(call&&turn?(turn<0?'left':'right'):'bolt',x,cy-(small?10:15),small?16:23,call?green:charged||active?gold:lavender);
  if(test){
    const pad=small?18:26,mid=x+(w+pad-5)/2;
    rect(x+pad,y+2,w-pad-5,17,call?green:gold);
    type(test,mid,y+4,13,'#171125',w-pad-8,.5);
    type(speed+' km/h',mid,y+21,11,white,w-pad-6,.5)
  }else{
    type(speed,x+(small?19:30),cy-sz*.5-5,sz,col,small?w-51:67);
    type('km/h',r,cy-2,small?10:15,col,small?26:49,1)
  }
  if(active||bonus){
    const label=active?Trip.dec(Trip.surge())+'x '+Math.ceil(d.boost)+'s':bonus;
    const top=y-20;
    rect(x,top,w-5,18,active?gold:green);
    type(label,x+(w-5)/2,top+3,12,'#171125',w-10,.5)
  }
  const fy=cy+sz*.5+3;
  rect(x,fy,w-5,3,'#453c52');rect(x,fy,(w-5)*clamp(active?d.boost/Trip.duration():d.charge/100),3,charged||active?gold:lavender);
  // Four ticks under the bolt refill over four seconds. Keep the earned
  // boost meter independent and remove these ticks as soon as taps work.
  if(drive.burstCooldown>0){
    if(!active&&!bonus&&!cue)type(burst,r,cy-sz*.5-23,12,green,w,1);
    const piece=small?4:6;
    for(let i=0;i<4;i++){
      const progress=clamp(4-drive.burstCooldown-i);
      rect(x+i*piece,fy-6,piece-1,3,'#554564');
      if(progress>0)rect(x+i*piece,fy-6,(piece-1)*progress,3,green)
    }
  }
  const e=Service.roadCard();
  if(controlEvent!==(e&&!e.won?e:null))placeButtons();
  if(e){
    roadPrompt(e);
    if(!e.won&&!Service.gate(e)&&(e.kind!=='sprint'||sprintAction()==='boost')){
      const [,ux,uy,uw]=box(e.kind==='sprint'?'boost':'shot');
      rect(ux+4,uy+3,uw-8,2,e.kind==='sprint'?gold:cyan)
    }
  }
  if(e||Trip.notice.away)toast(now,...reportBox());
  else toast(now,hw/2,mt+86,min(315,hw-32))
}
function renderHUD(now,force=false){
  const tabMoving=menu==='book'&&!reduce&&tabAt>=0&&now-tabTime<190;
  if(!force&&!dirty&&now-lastHUD<(tabMoving?16:spark||menu==='pit'||menu==='rally'?33:drive.pause?150:menu==='home'?50:76))return;
  lastHUD=now;dirty=false;if(menu!=='book'){tabAt=-1;tabPosition=null}
  ui.setTransform(1,0,0,1,0,0);ui.clearRect(0,0,hud.width,hud.height);
  ui.setTransform(k*pxRatio,0,0,k*pxRatio,hudBounds.left*pxRatio,hudBounds.top*pxRatio);
  if(menu==='welcome')Guide.draw(true,now);
  else if(menu==='pit')Pit.draw(now);
  else if(menu==='book'){
    Book.draw(now);
    // Keep the actual buttons fixed under the pointer. Draw a brief
    // accent across the selected tab without shifting its touch area.
    if(!reduce){
      if(tabAt!==Book.tab()){
        tabOrigin=tabPosition;tabAt=Book.tab();tabTime=now
      }
      const q=clamp((now-tabTime)/185);
      const to=controlById('tab'+tabAt)?.padBox;
      if(to){
        const from=tabOrigin?.row===to.cy?tabOrigin.x:to.cx;
        const x=mix(from,to.cx,1-(1-q)**3);
        tabPosition={row:to.cy,x};
        if(q<1){
          const width=(to.w-4)*(.5+.45*sin(Math.PI*q));
          rect(x-width/2,to.cy+to.h/2-3,width,3,'rgba(255,255,255,'+(1-q*q)+')')
        }
      }else tabPosition=null
    }
  }
  else if(menu==='rally')RallyUI.draw(true);
  else if(menu==='pad')GamepadInput.guide(true);
  else home(now);
  if(spark?.part&&!spark.reward&&(menu!=='book'||Book.tab()!==0))spark=null;
  if(spark)celebrate(now)
}
function initHUD(){
  logo=makeWordmark();Guide.start();
  // Building the atlas and renderer must not consume the return summary.
  if(Trip.notice.away)Trip.notice.until=performance.now()+Trip.notice.away.ms;
  placeButtons();renderHUD(performance.now(),true);
  view.addEventListener('click',ev=>{
    if(repeatedReview(ev))return;
    if(menu==='rally'||menu==='welcome'||ignoreTap())return;
    if(screenMode){fullScreen();return}
    keyboard=false;
    if(menu!=='home')switchMenu('home');
    else if(drive.pause)setPause(false);
    else if(hidden)toggleHUD()
  });
  document.addEventListener('fullscreenchange',updateMenu);document.addEventListener('webkitfullscreenchange',updateMenu);
  bindHUDKeys()
}
function bindHUDKeys(){
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const key=e.key.toLowerCase();
    if(menu==='welcome'){
      if(key==='tab'){Guide.hold();keyboard=true;return}
      if((key==='enter'||key===' ')&&buttons.includes(document.activeElement)){Guide.hold();keyboard=true;return}
      if(e.repeat)return;
      if(key==='escape')Guide.skip();
      else if(key==='arrowleft')Guide.previous();
      else if(key==='enter'||key===' '||key==='arrowright'){Guide.hold();Guide.next()}
      else if(key==='m')toggleRadio();
      else return;
      e.preventDefault();return
    }
    if(menu==='rally'){
      if(key==='tab')keyboard=true;
      RallyUI.key(e);
      return
    }
    if(screenMode){if(!e.repeat&&['f','escape','h','enter'].includes(key)){e.preventDefault();fullScreen()}return}
    if(key==='tab'){keyboard=true;if(hidden)toggleHUD();return}
    if(key==='escape'){
      if(e.repeat)return;
      const cancel=menu==='book'&&controlById('cancel');
      if(cancel){keyboard=true;cancel.click()}else switchMenu('home');
      return
    }
    if((key==='enter'||key===' ')&&document.activeElement?.tagName==='BUTTON'){keyboard=true;return}
    if(key==='arrowup'||key==='arrowdown'){
      e.preventDefault();keyboard=true;if(hidden)toggleHUD();
      cursor=mod((cursor<0?-1:cursor)+(key==='arrowup'?-1:1),buttons.length);
      buttons[cursor]?.focus({preventScroll:true});dirty=true;return
    }
    if(e.repeat)return;
    if(['b','enter','r','w','g'].includes(key))keyboard=true;
    switch(key){
      case 'enter': if(hidden)toggleHUD();else Book.open(0);break;
      case ' ': if(hidden)toggleHUD();setPause(!drive.pause);break;
      case 'f':if(Trip.career.has('camera')||isFull())fullScreen();break;
      case 'm':toggleRadio();break;
      case 'b':if(menu==='book')switchMenu('home');else Book.open();break;
      case 'p':Trip.snap();break;
      case 'r':Book.open(5);break;
      case 'h':if(Trip.career.has('camera')||hidden)toggleHUD();break;
      case 'g':if(menu==='home')RallyUI.open();break;
      case 'w':if(menu==='pit')switchMenu('home');else Pit.open();break;
      case 'a':if(!Trip.career.has('camera'))break;setDirector(!drive.director);Trip.save();Trip.show(drive.director?'director on':'director off');break;
      case '=':case '+':case '-':case '0':zoomCamera(key==='0'?0:key==='-'?-1:1);break;
      case 'c':changeCamera();break;
      case 'v':toggleCockpit();break;
      case 'd':nextCamera(drive.cam===4?look.previous:4);updateMenu();break;
      case 's':Book.open(4);break;
      case 'x':Trip.boost()||Trip.follow();break;
      case 'arrowright':case 'arrowleft':
        if(menu==='pit')Pit.change(key==='arrowright'?1:-1);
        else if(menu==='book')Book.cycle(key==='arrowright'?1:-1);
        else if(Trip.pin(nextRoad(key==='arrowright'?1:-1)))switchMenu('home');
        break;
      default:return
    }
    e.preventDefault()
  })
}
startGame()
