'use strict';
// Each entry points at an actual career gate. The same words and symbols
// guide a new driver on the road and explain earlier unlocks in Quests.
const Guide=(()=>{
  const C=Trip.career,d=Trip.data;
  const hints={
    garage:'Fit engine for more CR and +6 km/h',
    jobs:'Claim your first bolt',
    camera:'Tap wheel  •  Hire in Garage',
    get boost(){return d.level[1]?'Tap calls for CR + charge':'Use Boost at 100% charge'},
    cups:'CR + bolts enter Cups for more CR',
    photo:'Tap the camera in the green zone',
    map:'Pick a route for new postcards',
    radio:'Change songs or tune a station',
    crew:'Send Recon for 2 Club bolts',
    pit:'Fix wear for CR • kits upgrade parts',
    get skills(){return C.tab(1)?Trip.availablePoints()+' Skill stars from CR and milestones':'CR and milestones bank stars for Skills'},
    pace:'FM aerial boosts radio income',
    events:'Follow the prompt for a reward',
    shop:'Spend bolts on crew upgrades',
    rally:'Start with a free practice run',
    stages:'Pick a goal to earn bolts and kits',
    builds:'Fit several car parts at once',
    ascend:'Review your next car in Quests',
    plus:'Trade this season for a new car',
    tune:'Spend Diamonds on lasting upgrades'
  };
  const path=[
    ['garage',0,'garage','garage'],...C.roads.filter(a=>a[1]<C.gates.rally),
    ['ascend',0,'NG+ preview','star'],...C.roads.filter(a=>a[1]>=C.gates.rally),
    ['plus',0,'ascension','flag'],['tune',0,'tuning','settings']
  ];
  function earned(key){
    return key==='plus'?d.season>0||Trip.canPrestige():C.has(key)
  }
  const pendingAction=key=>!d.cup&&C.guided()&&
    (key==='jobs'&&!d.jobs[0]?'claim bolt':key==='garage'&&!d.level[0]?'fit engine':'');
  const complete=key=>earned(key)&&!pendingAction(key);
  function gate([key,km]){
    if(key==='garage')return '12 CR';
    if(key==='ascend')return 'Club';
    if(key==='plus')return '3 cups';
    if(key==='tune')return 'first NG+';
    if(km>=C.gates.rally&&C.guided()&&d.cup<2)return 'Club + '+km+' km';
    if(km>=4&&C.guided()&&!d.cup)return 'Rookie + '+km+' km';
    if(km>=1.8&&pendingAction('jobs'))return '1 task + '+km+' km';
    if(pendingAction('garage'))return 'engine + 1 km';
    return floor(min(km,d.explored)*10)/10+' / '+km+' km'
  }
  function symbol(id){
    if(id.startsWith('job'))return 'jobs';
    if(id.startsWith('print'))return 'camera';
    if(id.startsWith('part'))return Trip.actions[+id.slice(4)]||'garage';
    if(id==='discover')return C.trail()?.[3]||'map';
    return ({service:'mechanic',air:'FM',scenic:'star',bank:'jobs',fuel:'fuel',tune:'diamond',finish:'star',plus:'star',cup:'flag',garage0:'engine',garage2:'camera',
      skill:'skills',discoverCrew:'crew',collect:'nut',send:'crew',stage:'peak',bolts:'nut',trips:'crew',build:'garage',save:'coin',drive:'map'})[id]||'flag'
  }
  const announce=text=>{$('coach').textContent=text};
  let fresh=false,card,age=0,last=0;
  function restore(s){
    // Snapshot existing unlocks before settling offline earnings. Migrated
    // drivers get new lessons only, even after a long absence.
    fresh=!s.format&&!s.time&&!s.earned;
    d.lessons=path.filter(([key])=>Array.isArray(s.lessons)?s.lessons.includes(key):earned(key)).map(a=>a[0]);
    card=null;age=last=0
  }
  function pathStart(){
    if(card?.first){
      const i=path.indexOf(card.first);
      card=null;announce('');
      return i
    }
    const next=path.findIndex(([key])=>!complete(key));
    return next<0?path.length-1:next
  }
  function popup(now){
    if(menu!=='home'||Trip.fitted.test||drive.pause||Service.roadCard()||document.hidden||Trip.notice.camera?.first&&Trip.notice.camera.until>now)return;
    // A player can complete both early steps before an away report clears.
    // Never ask for a second purchase, or a job already claimed.
    for(const key of ['garage','jobs']){
      if(!complete(key))continue;
      if(!d.lessons.includes(key))d.lessons.push(key);
      if(card?.key===key){card=null;announce('')}
    }
    if(!card){
      const pending=path.filter(([key])=>!d.lessons.includes(key)&&earned(key));
      if(!pending.length)return;
      // Coalesce a long offline return into one signpost. All explanations
      // are still available in the path with no need to wait through a queue.
      const batch=pending.length>2?pending:pending.slice(0,1);
      const [key,,title,image]=batch[0];
      d.lessons.push(...batch.map(a=>a[0]));
      if(d.cup===2&&batch.length===1&&(key==='ascend'||key==='rally'))return;
      const name=batch.length>1?title+' +'+(batch.length-1)+' more':title;
      const hint=batch.length>1?'Quests  >  Unlocks':hints[key];
      card={name,hint,image,first:batch.length>1?batch[0]:null,key:batch.length===1?key:null};last=now;age=0;
      announce('Unlocked '+name+'. '+hint)
    }
    age+=max(0,min(250,now-last));last=now;
    if(age>=5100){card=null;announce('');return}
    if(card.key==='crew'&&C.hud().club||card.key==='garage'||card.key==='jobs'&&firstPayout())return;
    const {name,hint,image}=card;
    const w=min(368,hw-2*margin),room=headerRoom(),fits=room>=w;
    const x=floor(fits?headerStart()+(room-w)/2:(hw-w)/2);
    const t=reduce?1:smooth(age/270)*smooth((5100-age)/320);
    const y=(fits?mt:mt+76)+floor((t-1)*9);
    ui.save();shadow(false);
    ui.globalAlpha=t;
    rect(x+4,y,w-8,56,'#141121ed');rect(x,y+4,4,48,'#141121ed');rect(x+w-4,y+4,4,48,'#141121ed');
    if(!reduce)rect(x+7,y+54,(w-14)*(1-age/5100),2,green);
    rect(x+10,y+10,36,36,'#33344c');
    icon(image,x+17,y+17,21,green);
    type('NEW',x+55,y+10,11,green);
    type(name,x+93,y+8,15,white,w-104);
    type(hint,x+55,y+31,12,cyan,w-65);
    ui.restore()
  }

  const slides=[
    ['flag','Welcome to Rally & Chill','Your car drives itself. Earn 12 CR for an engine.',6500],
    ['coin','Cruise','Earn CR even while you’re away.',4300],
    ['garage','Upgrade','Fit the engine for 12 CR and gain 6 km/h.',4200],
    ['jobs','First task','Fit engine. Claim a bolt at 1 km.',4200]
  ];
  let slide=0,since=0,manual=false;
  // Once a driver goes back or starts using the keyboard, keep the
  // lesson and its controls in place until they choose to continue.
  function hold(){manual=true}
  function previous(){
    if(menu!=='welcome'||slide===0)return;
    hold();enter(slide-1);updateMenu()
  }
  function enter(i){
    slide=i;since=performance.now();
    const [,title,hint]=slides[i];
    announce(title+'. '+hint)
  }
  function start(){
    if(!fresh)return;
    fresh=false;manual=false;menu='welcome';enter(0)
  }
  function skip(){
    if(menu!=='welcome')return;
    announce('');Trip.save();switchMenu('home')
  }
  function next(){
    if(menu!=='welcome')return;
    if(slide===slides.length-1)return skip();
    enter(slide+1);updateMenu()
  }
  function draw(ink,now){
    const splash=slide===0,done=slide===slides.length-1;
    const [image,title,hint,duration]=slides[slide],wide=hw>=750;
    const w=min(hw-2*margin,wide?486:418),x=floor((hw-w)/2);
    const h=hh<390?44:46,y=floor(hh-mb-h-5);
    const a=wide?138:109,skipWidth=86,mid=hw*.5;
    const back=slide>0,fit=back&&Trip.can(0),yy=mt+16;
    const play=splash?'Show me':done?'Drive':'Next';
    if(!ink){
      const side=min(90,floor((w-a-18)/2)),left=mid-a/2-side-9;
      button(play,back?mid-a/2+side+9:mid+(skipWidth-a)/2+9,y,a,h,next,'learn');
      if(back){
        if(fit){button('Fit engine 12 CR',mid-95,yy,190,46,()=>{if(!d.level[0]){announce('');Trip.buy(0);switchMenu('home')}},'fit');describeLast(engineBenefit())}
        button('Previous tip',left,y,side,h,previous,'prev');
        if(!done)button('Skip intro',left+side+9,y,side,h,skip,'skip')
      }else button('Skip intro',mid-(skipWidth+a)/2-9,y,skipWidth,h,skip,'skip');
      return
    }
    if(fit&&!controlById('fit')){since=now-450;updateMenu()}
    const age=max(0,now-since);
    if(!manual&&age>=duration&&!document.hidden&&(splash||!reduce)){if(splash)skip();else next();return}
    const reveal=reduce?1:smooth(age/430);
    ui.save();shadow(false);
    // Letterbox the running 3D drive. On phones leave the centre clear so
    // the car remains visible above the controls.
    const bottom=y-(splash?23:hh<390?73:90),sky=hh*(hh<390?.48:.40);
    for(const [from,to] of [[0,sky],[hh,bottom-min(hh*.12,87)]]){
      const shade=ui.createLinearGradient(0,from,0,to);
      shade.addColorStop(0,'#100d1bf7');shade.addColorStop(.52,'#120e20a8');shade.addColorStop(1,'#130d1e00');
      rect(0,min(from,to),hw,Math.abs(to-from),shade)
    }
    if(splash){
      const scale=min(w/306,hh/336),lw=306*scale,lh=56*scale;
      const top=floor(hh*(hh<420?.185:.20)-lh*.5);
      const length=floor(min(76,lw*.18)*reveal);
      rect(mid-72-length,top-5,length,2,pink);rect(mid+72,top-5,length,2,gold);
      type('WELCOME TO',mid,top-11,13,lavender,137,.5);
      ui.imageSmoothingEnabled=false;
      ui.globalAlpha=reduce?1:.4+.6*reveal;
      ui.drawImage(logo,floor(mid-lw/2),floor(top+3+10*(1-reveal)),lw,lh);
      ui.globalAlpha=1;
      const l=floor(mid-lw*.45),r=floor(mid+lw*.45),line=top+lh+21;
      const run=clamp(d.wallet/12);
      driveMeter(l,line,r-l,run,'garage',now);
      if(hh>=420)type('Your car drives itself',mid,y-49,15,white,w-12,.5);
      type(floor(12*run)+' / 12 CR   engine +6 km/h',mid,y-26,15,run===1?green:gold,w-12,.5)
    }else{
      const color=[gold,green,cyan][slide-1],s=hh<390?18:22;
      const py=bottom+2;
      icon(image,mid-s/2,py,s,color);
      ui.globalAlpha=reduce?1:.6+.4*reveal;
      type(title,mid,py+s+5,hh<390?15:18,color,w,.5);
      type(hint,mid,py+s+(hh<390?28:34),wide?14:13,white,w,.5);
      ui.globalAlpha=1;
      if(fit){
        rect(mid-95,yy,190,46,hot==='fit'?white:gold);
        type('Fit engine 12 CR',mid,yy+6,15,'#21172b',175,.5);
        type(engineBenefit(),mid,yy+26,12,'#21172b',175,.5)
      }else{
        type(floor(d.wallet)+' / 12 CR',mid,yy,15,color,240,.5);
        driveMeter(mid-120,yy+36,240,d.wallet/12,'garage',now)
      }
    }
    for(const b of buttons){
      const {id,cx,cy,w:width}=b.padBox,ok=id==='learn';
      if(id==='fit')continue;
      const tint=hot===id?white:ok&&!fit?gold:'#393049';
      const u=cx-width/2;
      rect(u+3,y,width-6,h,tint);rect(u,y+3,width,h-6,tint);
      const shade=ok&&!fit||hot===id?'#21172b':white;
      type(ok?play:id==='prev'?'Back':'Skip',cx-(ok?8:0),cy-7,14,shade,width-(ok?29:12),.5);
      if(ok)icon(done?'flag':'next',u+width-24,cy-7,14,shade)
    }
    if(!manual&&!reduce&&!splash)rect(mid-w*.4,hh-5,w*.8*(slide-1+age/duration)/(slides.length-1),2,lavender);
    ui.restore()
  }
  return {get teaching(){return !!card},start,restore,skip,next,previous,hold,draw,popup,path,pathStart,hints,gate,complete,pendingAction,symbol}
})();
