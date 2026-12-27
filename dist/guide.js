'use strict';
// Each entry points at an actual career gate. The same words and symbols
// guide a new driver on the road and explain earlier unlocks in Journey.
const Guide=(()=>{
  const C=Trip.career,d=Trip.data;
  const hints={
    garage:'Fit the engine for +65% income',
    jobs:'Claim your first bolt',
    camera:'Tap wheel  •  Hire in Garage',
    get boost(){return d.level[1]?'Tap calls for CR + charge':'Use Boost at 100% charge'},
    cups:'Spend CR and bolts on a plate',
    photo:'Tap the camera in the green zone',
    map:'Pick a route for new postcards',
    radio:'Change songs or tune a station',
    crew:'Send a scout to bring back bolts',
    pit:'Fix parts or fill up free at Pit',
    skills:'Fixed until ascension or new game',
    pace:'FM aerial boosts radio income',
    events:'Follow the prompt for a reward',
    shop:'Spend bolts on crew upgrades',
    rally:'Start with a free practice run',
    stages:'Pick a goal to earn bolts and kits',
    builds:'Fit several car parts at once',
    ascend:'Review your next car in Journey',
    plus:'Trade this season for a new car',
    tune:'Spend medals on lasting upgrades'
  };
  const path=[
    ['garage',0,'garage','garage'],...C.roads.filter(a=>a[1]<C.gates.rally),
    ['ascend',0,'NG+ preview','star'],...C.roads.filter(a=>a[1]>=C.gates.rally),
    ['plus',0,'ascension','flag'],['tune',0,'tuning','settings']
  ];
  function earned(key){
    return key==='plus'?d.season>0||Trip.canPrestige():C.has(key)
  }
  const pendingAction=key=>!d.cup&&!d.season&&
    (key==='jobs'&&!d.jobs[0]?'claim bolt':key==='garage'&&!d.level[0]?'fit engine':'');
  const complete=key=>earned(key)&&!pendingAction(key);
  function gate([key,km]){
    if(key==='garage')return '12 CR';
    if(key==='ascend')return 'Club';
    if(key==='plus')return '3 cups';
    if(key==='tune')return 'first NG+';
    if(km>=C.gates.rally&&!d.season&&d.cup<2)return 'Club + '+km+' km';
    if(km>=4&&!d.season&&!d.cup)return 'Rookie + '+km+' km';
    if(km>=1.8&&pendingAction('jobs'))return '1 job + '+km+' km';
    if(pendingAction('garage'))return 'engine + 1 km';
    return floor(min(km,d.explored)*10)/10+' / '+km+' km'
  }
  function symbol(id){
    if(id.startsWith('job'))return 'jobs';
    if(id.startsWith('print'))return 'camera';
    if(id.startsWith('part'))return Trip.actions[+id.slice(4)]||'garage';
    if(id==='discover')return C.trail()?.[3]||'map';
    return ({fuel:'fuel',tune:'settings',finish:'star',plus:'star',cup:'flag',garage0:'engine',garage2:'camera',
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
    if(menu!=='home'||drive.pause||Service.roadCard()||document.hidden||Trip.notice.camera?.first&&Trip.notice.camera.until>now)return;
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
      const name=batch.length>1?title+' +'+(batch.length-1)+' more':title;
      const hint=batch.length>1?'Tap CR, then path to review':hints[key];
      card={name,hint,image,first:batch.length>1?batch[0]:null,key:batch.length===1?key:null};last=now;age=0;
      announce('Unlocked '+name+'. '+hint)
    }
    age+=max(0,min(250,now-last));last=now;
    if(age>=5100){card=null;announce('');return}
    if(card.key==='garage'||card.key==='jobs'&&firstPayout())return;
    const {name,hint,image}=card;
    const w=min(368,hw-2*margin),x=floor(hw/2-w/2);
    const t=reduce?1:smooth(age/270)*smooth((5100-age)/320);
    const y=(hw>=1020?mt:mt+(hh<390?65:76))+floor((t-1)*9);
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
    ['jobs','First job','Fit engine. Claim a bolt at 1 km.',4200]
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
    const back=slide>0;
    const play=splash?'Show me':done?'Drive':'Next';
    if(!ink){
      const side=min(90,floor((w-a-18)/2)),left=mid-a/2-side-9;
      button(play,back?mid-a/2+side+9:mid+(skipWidth-a)/2+9,y,a,h,next,'learn');
      if(back){
        button('Previous tip',left,y,side,h,previous,'prev');
        button('Skip intro',left+side+9,y,side,h,skip,'skip')
      }else button('Skip intro',mid-(skipWidth+a)/2-9,y,skipWidth,h,skip,'skip');
      return
    }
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
      for(let j=0;j<3;j++)rect(l+(r-l)*j/3,line,(r-l)/3,3,[pink,gold,cyan][j]);
      const run=clamp(d.wallet/12);
      rect(l,line,(r-l)*run,3,green);
      const u=floor(mix(l,r-23,run));
      rect(u,line-8,22,5,white);rect(u+6,line-12,9,4,white);
      rect(u+9,line-11,4,3,'#574359');rect(u,line-7,3,2,pink);rect(u+20,line-8,3,2,gold);
      for(const wheel of [3,16])rect(u+wheel,line-5,4,4,'#191020');
      icon('flag',r-10,line-16,15,gold);
      if(hh>=420)type('Your car drives itself',mid,y-49,15,white,w-12,.5);
      type(floor(12*run)+' / 12 CR   engine +6 km/h',mid,y-26,15,run===1?green:gold,w-12,.5)
    }else{
      const color=[gold,green,cyan][slide-1],s=hh<390?18:22;
      const py=bottom+2,left=mid-82;
      for(let j=1;j<=3;j++){
        const xx=left+(j-1)*82,done=j<=slide;
        if(j>1)rect(xx-62,py+s/2,43,2,done?color:'#706577');
        icon(slides[j][0],xx-s*.5,py,s,j===slide?color:done?white:'#908397')
      }
      ui.globalAlpha=reduce?1:.6+.4*reveal;
      type(title,mid,py+s+5,hh<390?15:18,color,w,.5);
      type(hint,mid,py+s+(hh<390?28:34),wide?14:13,white,w,.5);
      ui.globalAlpha=1;
      money(hw-margin,mt+3,min(270,hw*.53),true);
      icon(image,margin,mt+4,20,color);
      type(slide+' / 3',margin+29,mt+8,13,white)
      const ratio=done?clamp(d.km):clamp(d.wallet/12),barW=min(180,hw*.44);
      const marker=done?floor(ratio*1000)+' / 1000 m':floor(ratio*12)+' / 12 CR';
      const yy=mt+55;
      type(marker,hw-margin,yy,13,color,barW,1);
      rect(hw-margin-barW,yy+19,barW,3,'#574359');
      rect(hw-margin-barW,yy+19,barW*ratio,3,color)
    }
    for(const b of buttons){
      const {id,cx,cy,w:width}=b.padBox,ok=id==='learn';
      const tint=hot===id?white:ok?gold:'#393049';
      const u=cx-width/2;
      rect(u+3,y,width-6,h,tint);rect(u,y+3,width,h-6,tint);
      const shade=ok||hot===id?'#21172b':white;
      type(ok?play:id==='prev'?'Back':'Skip',cx-(ok?8:0),cy-7,14,shade,width-(ok?29:12),.5);
      if(ok)icon(done?'flag':'next',u+width-24,cy-7,14,shade)
    }
    if(!manual&&!reduce&&!splash)rect(mid-w*.4,hh-5,w*.8*(slide-1+age/duration)/(slides.length-1),2,lavender);
    ui.restore()
  }
  return {get teaching(){return !!card},start,restore,skip,next,previous,hold,draw,popup,path,pathStart,hints,gate,complete,pendingAction,symbol}
})();
