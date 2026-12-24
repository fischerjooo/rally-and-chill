'use strict';
// Career progress is derived from the same transactions as the garage.
// Prompts can be skipped. Opening a page never consumes or awards anything.
function createCareer(d){
  const chapters=['ignition','club tour','high country','world tour'];
  const gifts=['auto dash cam','auto recon','double stage pay'];
  const chapter=()=>Math.min(d.season,3),done=()=>d.won;
  function finish(){
    if(!d.won&&d.season>=3&&d.cup===8){
      d.won=true;
      d.finishTime=d.elapsed+d.tourTime
    }
  }
  function restore(s,int,num){
    // Honor existing skill builds and any mileage qualifications already
    // earned before v1.7. Neither exception repeats after retirement.
    const prior=s.format===2&&s.won===undefined;
    d.skillPass=s.skillPass===true||!!(prior&&Array.isArray(s.builds)&&s.builds.some(b=>Array.isArray(b)&&b.some(Boolean)));
    d.passKm=prior?d.km:num(s.passKm,d.km);
    d.early=d.season>=3&&d.season<=4&&d.cup>=d.season+3&&(prior?d.cup<8:s.early===true);
    d.skillTip=s.skillTip===true;d.medalTip=s.medalTip===true;
    d.scout=num(s.scout,120);
    d.film=num(s.film,1800);
    d.cut=int(s.cut,3);
    d.elapsed=num(s.elapsed);
    d.won=s.won===true&&d.season>=3;
    d.finishTime=d.won?num(s.finishTime):0;
    // An older Legend save already crossed the finish.
    finish()
  }
  const tab=i=>i===1?!!(d.season||d.cup||d.skillPass):
    i===3?d.earned>=220||!!d.season:i===4?d.earned>=42||!!d.season:
    i===6?d.earned>=90||!!d.season||d.cards.some(Boolean):true;
  const stages=()=>!!(d.season||d.cup||d.km>=4||d.stage||d.finishes.some(Boolean));
  const plus=()=>!!d.season||d.cup>=2;
  const prize=()=>d.cup===8&&d.won?'world champion  •  gold trim':
    d.cup===1&&!d.season?'rookie cup  •  skills open':
    Trip.canPrestige()?'season clear  •  NG+ ready':Trip.series[d.cup-1]+' cup  +25% CR';

  // An optional specialist challenge shortens the course. Mileage itself
  // always means real distance. A failed challenge never takes distance away.
  const tasks=['repair','star shots','road wins','Rally win'];
  const count=()=>[1,3,2,1][chapter()];
  const shortcut=()=>d.cut>=count()?'shortcut  •  -20% km':
    tasks[chapter()]+' '+d.cut+'/'+count()+'  •  -20% km';
  function mark(which){
    if(which!==chapter()||d.cut>=count()||++d.cut!==count())return false;
    Trip.show('shortcut  •  -20% km','#ffda89');
    return true
  }
  function distance(i){
    const old=[4,10,20,36,60,95,145,210][i];
    const km=d.passKm>=old?old:[4,14,65,190,360,465,590,720][i];
    return d.cut>=count()?km*8/10:km
  }

  // A camera posts a stamp every half hour away. Stamps never fabricate
  // pictures or stars. Visiting a stamped pair can still fill in its photo.
  function mail(seconds){
    if(!Trip.autoPeriod())return 0;
    d.film+=seconds;
    const quota=Math.floor(d.film/1800);
    d.film-=quota*1800;
    let n=0;
    for(const station of Trip.dial){
      if(n===quota||Trip.musicAt[station]>d.earned)break;
      for(let i=0;i<10&&n<quota;i++){
        const pair=station*10+i;
        if(!d.cards[pair]&&Trip.routeAt[i]<=d.earned){d.cards[pair]=1;n++}
      }
    }
    return n
  }
  // Rank income parts by extra CR per credit. Keep the driver's paint
  // intact. A quote is optional, pays normal prices and never buys bolts.
  const parts=[0,1,4,5];
  function best(l,budget){
    const t=Trip;
    let best=-1,score=0;
    const base=t.motor(l);
    for(const i of parts){
      if(l[i]>=t.limit[i]||d.earned<t.at[i])continue;
      const price=t.cost(i,l[i]);
      if(price>budget)continue;
      const next=l.slice();
      next[i]++;
      const gain=(t.motor(next)-base)/price;
      if(gain>score){score=gain;best=i}
    }
    return best
  }
  const buildKey=()=>[d.season,d.level.join(),d.station,d.tree[4]].join('/');
  function pack(){
    if(!d.season&&!d.cup)return null;
    const l=d.level.slice(),levels=l.map(()=>0),limit=Math.min(999999999,d.wallet*.25);
    let price=0,count=0;
    while(count<8){
      const i=best(l,limit-price);
      if(i<0)break;
      price+=Trip.cost(i,l[i]++);
      levels[i]++;count++
    }
    if(count<2)return null;
    return {levels,count,price,ratio:Trip.motor(l)/Trip.motor(d.level),key:buildKey()}
  }
  function applyPack(quote){
    // Production can continue behind the preview. New income should not
    // change the price. A mechanic altering the car invalidates the order.
    if(!quote||!Array.isArray(quote.levels)||quote.key!==buildKey()||quote.price>d.wallet||
      quote.levels.length!==d.level.length||quote.count<2||quote.count>8)return false;
    let price=0,count=0;
    for(const [i,n] of quote.levels.entries()){
      if(!n)continue;
      if(!Number.isInteger(n)||n<0||!parts.includes(i)||d.level[i]+n>Trip.limit[i]||d.earned<Trip.at[i])return false;
      for(let j=0;j<n;j++)price+=Trip.cost(i,d.level[i]+j);
      count+=n
    }
    if(price!==quote.price||count!==quote.count)return false;
    d.wallet-=price;
    quote.levels.forEach((n,i)=>{for(let j=0;j<n;j++)Trip.install(i,true)});
    fitCar();
    Trip.show('team build  •  +'+count+' levels');
    Trip.save();
    return true
  }
  function fitPack(quote){
    if(applyPack(quote))return true;
    Trip.show('car changed  •  review again','#ffda89');
    return false
  }
  // Recommend a single action. Readiness is evaluated again by the real
  // transaction. A request to spend CR or a bolt always shows the fee first.
  function goal(){
    const t=Trip, i=d.cup, target=t.targets();
    const item=(id,title,have,need,unit,hint,next,action,run,label=title)=>
      ({id,title,have,need,unit,hint,next,action,run,label});
    if(i===8&&done())return item('finish','World champion',8,8,'cups','Gold trim unlocked','Keep driving or race another year','view finish',(_,open)=>open(7),'champion');
    if(t.canPrestige()&&(!d.early||i===8)){
      const n=chapter(),gift=gifts[n],car=t.legacy.models[n+1];
      return item('plus','season clear',i,i>t.requiredCups()?8:t.requiredCups(),'cups',gift?'next car  •  '+car:'New Game+',
        gift?'keep '+gift+' on every car':'Earn medals for permanent tuning','view NG+',(_,open)=>open(3),'new game+')
    }
    const cup=t.series[i]+' cup',price=target[4][2],fee=target[3][2];
    const teaser=i===0&&!d.season?'win Rookie to open skills':
      i===1&&!d.season?'Club reveals your next car':
      i===7?'Legend unlocks gold trim':i+1===t.requiredCups()?'next  •  '+gifts[d.season]:'win '+cup+' for +25% CR';
    if(t.eligible())return item('cup',cup,d.km,target[0][2],'km','fee  '+t.fmt(price)+' CR + '+fee+(fee===1?' bolt':' bolts'),
      teaser,'buy '+cup,()=>t.promote(),'buy '+t.series[i]);
    if(!d.level[0]&&!i)return item('garage0','fit the engine',d.wallet,12,'CR','engine  •  +0.65 base CR/s',
      d.season?'rebuild for the next cup':'next  •  drive 1 km for a bolt','open garage',visit=>visit(0,0),'fit engine');
    if(!d.season&&!i&&!d.jobs[0])return item('job0','first kilometre',d.progress[0],1,'km','distance job  •  +1 bolt',
      'save your bolt for Rookie',t.claimable(0)?'claim job':'keep driving',(_,__,go)=>{if(!t.claim(0))go()},t.claimable(0)?'claim job':'drive 1 km');
    if(!t.autoPeriod()&&d.earned>=t.at[2])return item('garage2','fit a dash cam',d.wallet,t.cost(2),'CR',
      'collect photos as you drive','earn a print every 30 min away','view dash cam',visit=>visit(0,2),'dash cam');
    if(i===1&&!d.season&&!d.tree.some(Boolean)&&t.spare()>0&&d.km<8&&!d.skillTip)
      return item('skill','first skill',t.spare(),1,'pt','pick torque for more CR','refund for free any time','view skills',visit=>{d.skillTip=true;visit(1,0)},'pick a skill');
    if(!i&&d.km<1&&!d.medalTip&&d.medals&&t.legacy.perks.some((_,k)=>d.perks[k]<t.legacy.limits[k]&&t.legacy.cost(k)<=d.medals))
      return item('tune','tune your career',d.medals,d.medals,'medals','spend medals or save them','tuning survives every reset','legacy tuning',(_,open)=>{d.medalTip=true;open(4)},'legacy tuning');
    const trips=target[2][2],prints=target[1][2],km=target[0][2];
    if(d.crate&&(d.trips<trips||d.bolts<fee||d.wallet<price))
      return item('collect','crew returned',d.crate,d.crate,'bolts','+'+t.fmt(d.haul)+' CR in the crate',
        teaser,'collect crate',()=>t.collect(),'collect crate');
    if(d.trips<trips&&d.run<0&&d.earned>=220&&d.season<2)
      return item('send','send the crew',d.trips,trips,'trips','recon  •  2 bolts and CR','your crew works while away','send recon',()=>t.send(0),'send crew');
    if(stages()&&t.stages.ready())return item('stage',t.stages.names[d.stage],1,1,'clear',
      'stage  •  +'+t.stages.bolts[d.stage]+' bolts and a kit',teaser,'claim stage',()=>t.stages.claim(),'claim stage');
    const claim=j=>item('job'+j,t.tasks[j]+' job',d.progress[j],t.goal(j),j?'':'km',
      '+1 bolt and '+t.fmt(t.reward(j))+' CR',teaser,'claim job',()=>t.claim(j),'claim job');
    if(d.bolts<fee){
      const job=[0,1,2].find(t.claimable);
      if(job!==undefined)return claim(job);
      return item('bolts','save for '+cup,d.bolts,fee,'bolts','jobs pay a bolt each','try a free Rally practice too','view jobs',(_,open)=>open(0),'earn bolts')
    }
    if(t.gallery()<prints){
      const pair=d.cards.findIndex((v,j)=>!v&&t.musicAt[Math.floor(j/10)]<=d.earned&&t.routeAt[j%10]<=d.earned);
      if(pair>=0)return item('print'+pair,'collect new prints',t.gallery(),prints,'prints',
        'one print per route + FM','dash cam works while away','drive new pair',(visit,open,go)=>{
          t.pin(pair%10);t.tune(Math.floor(pair/10));go()
        },'new prints')
    }
    if(d.trips<trips)return item('trips','crew on tour',d.trips,trips,'trips',d.season>=2?'auto recon is running':'crew returns in '+Math.ceil(d.left)+'s',
      teaser,'view crew',visit=>visit(3),'crew on tour');
    if(d.wallet<price){
      const j=[0,1,2].find(t.claimable);
      if(j!==undefined)return claim(j);
      const saving=price-d.wallet<=60*t.rate();
      const quote=!saving&&pack();
      if(quote)return item('build',cup+' fund',d.wallet,price,'CR','team build  •  +'+Math.round(100*(quote.ratio-1))+'% income',
        'up to 25% of your wallet','review build',(_,open)=>open(8),'team build');
      const part=saving?-1:best(d.level,d.wallet);
      if(part>=0)return item('part'+part,cup+' fund',d.wallet,price,'CR',
        t.upgrades[part]+'  •  '+t.fmt(t.cost(part))+' CR','raise your income or save up','view '+t.upgrades[part],visit=>visit(0,part),t.series[i]+' fund');
      return item('save',cup+' fund',d.wallet,price,'CR','save for the entry fee',teaser,'view cups',(_,open)=>open(2),t.series[i]+' fund')
    }
    const n=chapter(),attempt=d.cut<count()&&(n!==0||Service.pending());
    const route=['open pit','take photos','drive events','open Rally'];
    const tip=['finish a repair test','tap camera on green','follow the road prompts','win a paid race'][n];
    const action=(_,open,go)=>{
      if(!attempt)return open(2);
      if(!n)return Pit.open();
      if(n===3)return RallyUI.open();
      go();t.show(tip)
    };
    return item('drive','drive for '+cup,d.km,km,'km',shortcut(),attempt?tip+' or cruise':teaser,
      attempt?route[n]:'view cups',action,t.series[i]+' '+Math.floor(d.km)+' km')
  }
  function hud(){
    const g=goal();
    return {label:g.label,ratio:Math.min(1,g.have/g.need),ready:g.have>=g.need}
  }
  return {pack,fitPack,chapters,gifts,chapter,done,finish,restore,tab,stages,plus,prize,mark,distance,shortcut,mail,goal,hud}
}
