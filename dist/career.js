'use strict';
// Career progress is derived from the same transactions as the garage.
// Prompts can be skipped. Opening a page never consumes or awards anything.
function createCareer(d,saveChange){
  const chapters=['ignition','club tour','high country','world tour'];
  const gifts=['auto dash cam','auto recon','double stage pay','Proto (+25% pay)'];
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
    d.practiceSeen=s.practiceSeen===true;
    d.explored=0;
    // A v1.11 driver keeps every earned gate. Only translate qualifications,
    // never add to the odometer, job credit or the miles still being driven.
    const legacy=s.passExplore===undefined&&s.format===2;
    d.passExplore=num(s.passExplore,86);
    if(legacy&&s.explored>4){
      // v1.11 had half-kilometre gates at 8.5, 11.5 and 12.5.
      const km=num(s.explored),whole=Math.floor(km);
      const old=whole+([8,11,12].includes(whole)&&km-whole>=.5?.5:0);
      d.passExplore=Math.min(86,old===13?19:Math.round((old-4)*1.6+4))
    }
    // A confirmed new run explicitly starts with full=false.
    d.full=s.full===true||s.full===undefined&&(d.cup>=3||d.season>0);
    d.hasPrint=s.hasPrint===true||Array.isArray(s.cards)&&s.cards.some(Boolean);
    d.savedRoute=int(s.savedRoute??s.pin,9);
    d.savedFM=int(s.savedFM??s.station,15);
    d.skillPass=s.skillPass===true||!!(s.full===undefined&&Array.isArray(s.builds)&&s.builds.some(b=>Array.isArray(b)&&b.some(Boolean)));
    d.passKm=prior?d.km:num(s.passKm,d.km);
    d.early=d.season>=3&&d.season<=4&&d.cup>=d.season+3&&(prior?d.cup<8:s.early===true);
    d.skillTip=s.skillTip===true;d.medalTip=s.medalTip===true;
    d.scout=num(s.scout,120);
    d.film=num(s.film,1800);
    d.cut=int(s.cut,3);
    d.oldPlate=legacy?d.km*(d.cut>=count()?1.25:1):num(s.oldPlate);
    d.elapsed=num(s.elapsed);
    d.won=s.won===true&&d.season>=3;
    d.finishTime=d.won?num(s.finishTime):0;
    // An older Legend save already crossed the finish.
    finish()
  }
  // CR alone cannot buy the whole dashboard. Miles, one deliberate
  // engine fit, a delivered job and the first two plates teach it in order.
  const roads=[
    ['jobs',1,'distance task','jobs'],['camera',1.8,'cockpit','cockpit'],
    ['boost',2.6,'boost','bolt'],['cups',3,'cups','flag'],
    ['photo',4,'postcards','camera'],['map',6,'routes','map'],
    ['radio',7,'radio','FM'],['crew',9,'crew','crew'],
    ['pit',11,'pit stop','garage'],['skills',12,'skills','skills'],
    ['pace',14,'FM aerial','FM'],['events',16,'road events','left'],
    ['shop',18,'workshop','nut'],['rally',20,'Rally','flag'],
    ['stages',26,'stages','peak'],['builds',38,'team builds','notes']
  ];
  const gates=Object.fromEntries(roads.map(([key,km])=>[key,km]));
  const complete=()=>d.full;
  const reached=km=>Math.max(d.explored,d.passExplore)>=km;
  const guided=()=>!d.season||d.newRun;
  const club=()=>d.cup>=2||!guided();
  // A long absence earns real miles and credits. New lessons wait at
  // the engine, the first task and each of the first two plates, so a
  // returning driver never skips the controls they just earned.
  function explore(km){
    const limit=club()?86:d.cup===1?gates.rally:!d.level[0]?1:!d.jobs[0]?1.8:4;
    d.explored=Math.min(limit,d.explored+km);
    if(reached(86))d.full=true;
  }
  function has(key){
    if(key==='tune')return d.season>0;
    if(key==='ascend')return club()||d.season>0;
    if(complete()||!guided()&&gates[key]<=gates.rally)return true;
    if(key==='garage')return club()||!!d.cup||!!d.level[0]||d.earned>=12;
    if(key==='skills'&&d.skillPass||key==='builds'&&d.skillPass)return true;
    if(key==='rally'&&!d.newRun&&d.records?.[0])return true;
    if(key==='crew'&&(d.trips||d.run>=0||d.crate))return true;
    if(key==='photo'&&(d.level[2]||d.hasPrint))return true;
    const km=gates[key];
    if(km===undefined)return false;
    if(km>=gates.rally)return club()&&reached(km);
    if(km>=4&&d.cup<1)return false;
    if(km>=1.8&&!d.cup&&!d.jobs[0])return false;
    return !!(d.cup||d.level[0])&&reached(km)
  }
  const timeForPart=['garage','camera','photo','radio','pit','pace','rally','stages'];
  const part=i=>!!Trip.upgrades[i]&&(d.level[i]>0||d.earned>=Trip.at[i]&&
    (i<8?has(timeForPart[i]):complete()||club()&&reached(i===8?49:70)));
  const sceneKm=[0,6,10,15,26,20,36,47,65,86];
  const scene=i=>i===0||!!drive.places[i]&&d.earned>=Trip.routeAt[i]&&
    (complete()||has('map')&&reached(sceneKm[i])||i===d.savedRoute);
  function nextSceneHint(){
    if(!has('map'))return '';
    const i=route.find(n=>!scene(n));
    if(i===undefined)return '';
    const lead=drive.places[i]+': ';
    if(!complete()&&!reached(sceneKm[i])&&i!==d.savedRoute){
      if(!club()&&sceneKm[i]>gates.rally)return lead+'buy Club cup';
      const km=sceneKm[i]-d.explored;
      return lead+'drive '+(km<1?Math.ceil(km*1000)+' m':Math.ceil(km*10)/10+' km')
    }
    return lead+'earn '+Trip.fmt(Math.ceil(Trip.routeAt[i]-d.earned))+' CR'
  }
  const station=i=>i===0||!!Trip.stations[i]&&Trip.musicAt[i]<=d.earned&&
    (complete()||has('radio')&&reached([0,7,12,19,23,33,42,52,63,78,7,10,17,25,38,58][i])||i===d.savedFM);
  function tab(i){
    if(i===7||i===2&&d.season)return true;
    if(i===4&&d.savedRoute>0||i===5&&d.savedFM>0)return true;
    return has(['garage','skills','jobs','crew','map','radio','photo'][i])
  }
  const stages=()=>has('stages');
  const pitCount=()=>complete()?5:!has('pit')?0:!club()?1:1+ +has('rally')+ +reached(36)+ +reached(58)+ +reached(86);
  const events=()=>has('events');
  function trail(){
    if(complete())return;
    if(!has('garage'))return ['garage',12,'engine','garage'];
    if(!d.level[0]&&!d.cup&&guided())return ['fit',12,'fit engine','power'];
    if(!d.jobs[0]&&!d.cup&&guided()&&has('jobs'))return ['claim',1,'claim bolt','nut'];
    return roads.find(([key])=>!has(key))
  }

  const cupGain=(i=d.cup)=>'+'+Trip.dec(100/(4+i))+'%';
  const prize=()=>d.cup===8&&d.won?'world champion  •  gold trim':
    d.cup===1&&guided()?'rookie  •  postcards':
    d.cup===2&&guided()?(has('rally')?'Club  •  free Rally practice':'club  •  Rally at 20 km'):
    Trip.canPrestige()?'Ascension ready  •  View NG+':Trip.series[d.cup-1]+' cup  '+cupGain(d.cup-1)+' CR';

  // An optional specialist challenge shortens the course. Mileage itself
  // always means real distance. A failed challenge never takes distance away.
  const tasks=['repair','star shots','road wins','Rally win'];
  const count=()=>[1,3,2,1][chapter()];
  // A new season can offer the win shortcut before this run unlocks Rally.
  const rallyLocked=()=>chapter()===3&&!has('rally');
  const shortcut=()=>d.cut>=count()?'shortcut  •  -20% km':
    rallyLocked()?'Rally needs Club + '+gates.rally+' km':tasks[chapter()]+' '+d.cut+'/'+count()+'  •  -20% km';
  function mark(which,quiet=false){
    if(which!==chapter()||d.cut>=count()||++d.cut!==count())return false;
    if(!quiet)Trip.show('shortcut  •  -20% km','#ffda89');
    return true
  }
  function distance(i){
    const old=[4,10,20,36,60,95,145,210][i];
    const last=[4,14,55,100,360,465,590,720][i];
    const km=d.passKm>=old?old:d.oldPlate>=last?last:[4,20,55,100,360,485,610,720][i];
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
      if(n===quota)break;
      if(!Trip.career.station(station))continue;
      for(let i=0;i<10&&n<quota;i++){
        const pair=station*10+i;
        if(!d.cards[pair]&&scene(i)){d.cards[pair]=1;n++}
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
      if(l[i]>=t.limit[i]||!part(i))continue;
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
  // Short workshop stops before full team builds. A part bought individually
  // counts toward the same four-level steps. No second reward or save counter.
  function funding(){
    return (d.cup===1||d.cup===2)&&guided()&&d.trips&&d.bolts>=d.cup*3&&Trip.gallery()>=d.cup*2
  }
  function nextTune(){
    const levels=parts.reduce((n,i)=>n+d.level[i],0);
    return [0,2000,5000,10000,20000,40000][Math.floor(levels/4)]
  }
  function starter(){
    return !has('builds')&&funding()&&(d.level[0]<4||d.wallet>=nextTune())
  }
  function pack(){
    const early=starter();
    if(!early&&!has('builds'))return null;
    const l=d.level.slice(),levels=l.map(()=>0),limit=Math.min(999999999,d.wallet*.25);
    let price=0,count=0;
    while(count<(early?4:8)){
      const i=best(l,limit-price);
      if(i<0)break;
      price+=Trip.cost(i,l[i]++);
      levels[i]++;count++
    }
    if(count<2)return null;
    const ratio=Trip.motor(l)/Trip.motor(d.level);
    if(early){
      const gap=Trip.targets()[4][2]-d.wallet;
      if(gap<=60*Trip.rate()/(d.boost>0?Trip.surge():1)||price>=gap*(ratio-1))return null
    }
    return {levels,count,price,ratio,key:buildKey()}
  }
  // Compare equal windows at current cruise. Ignore transient Boost, future
  // discoveries and claims. A reviewed offer keeps its original price.
  function clubForecast(offer){
    if(!funding())return;
    const rate=Trip.rate()/(d.boost>0?Trip.surge():1),rank=d.tree[0];
    const gap=Trip.targets()[4][2]-d.wallet;
    const torque=tab(1)&&rank<Trip.caps[0]&&Trip.availablePoints()?rate*Trip.torque(rank+1)/Trip.torque(rank):0;
    const tuned=offer&&offer.key===buildKey()?rate*offer.ratio:0;
    const payback=tuned>rate?offer.price/(tuned-rate):Infinity;
    return {rate,gap,torque,tuned,payback,saveFirst:gap/rate<=payback,
      net:tuned?Math.round(60*tuned-offer.price):0}
  }
  function validPack(quote){
    // Production can continue behind the preview. New income should not
    // change the price. A mechanic altering the car invalidates the order.
    if(!has('builds')&&(!starter()||quote?.count>4)||!quote||!Array.isArray(quote.levels)||quote.key!==buildKey()||quote.price>d.wallet||
      quote.levels.length!==d.level.length||quote.count<2||quote.count>8)return false;
    let price=0,count=0;
    for(const [i,n] of quote.levels.entries()){
      if(!n)continue;
      if(!Number.isInteger(n)||n<0||!parts.includes(i)||d.level[i]+n>Trip.limit[i]||!part(i))return false;
      for(let j=0;j<n;j++)price+=Trip.cost(i,d.level[i]+j);
      count+=n
    }
    return price===quote.price&&count===quote.count
  }
  function fitPack(quote){
    if(!validPack(quote)){
      Trip.show('car changed  •  review again','#ffda89');
      return false
    }
    const cruise=()=>Trip.dec(Trip.rate()/(d.boost>0?Trip.surge():1)),before=cruise();
    const {wallet,autos}=d,levels=d.level.slice(),previous={...Trip.fitted};
    d.wallet-=quote.price;
    quote.levels.forEach((n,i)=>{for(let j=0;j<n;j++)Trip.install(i,true)});
    if(!saveChange()){
      d.wallet=wallet;d.autos=autos;
      Object.assign(d.level,levels);Object.assign(Trip.fitted,previous);
      return false
    }
    fitCar(!!quote.levels[0]);
    Trip.show(before+' > '+cruise()+' CR/s');
    return true
  }
  // Recommend a single action. Readiness is evaluated again by the real
  // transaction. A request to spend CR or a bolt always shows the fee first.
  function clubView(){
    if(d.cup===1&&guided()&&has('map')&&(!has('crew')||d.explored>=gates.map)&&Trip.gallery()===1)
      return route.find(i=>scene(i)&&!d.cards[d.station*10+i])
  }
  // A preview never changes the station or route. Only count a photo the
  // driver can actually take on the current station toward the next Cup.
  function photoTarget(i){
    return d.cup<8&&has('photo')&&scene(i)&&!d.cards[d.station*10+i]&&Trip.gallery()<Trip.targets()[1][2]
  }
  function routeTask(i){
    if(photoTarget(i))return {icon:'camera',label:seriesName()+' photo',detail:Trip.gallery()+'/'+Trip.targets()[1][2]+' prints'};
    const left=remaining(d.visits[i]);
    if(Number.isFinite(left))return {icon:'star',label:Math.ceil(left)+'s here',detail:'+'+Trip.dec(Trip.starGain())+' base CR/s'};
    return {icon:'check',label:'Mastered',detail:'3/3 stars'}
  }
  // Prefer an uncollected view on this station before changing the dial.
  function nextPrint(){
    for(let n=0;n<d.cards.length;n++){
      const id=(d.station*10+n)%d.cards.length,i=id%10,j=Math.floor(id/10);
      if(!d.cards[id]&&scene(i)&&(tab(4)||i===drive.scene)&&
        (j===d.station||tab(4)&&tab(5)&&station(j)))return id
    }
    return -1
  }
  const engineWorthIt=price=>Trip.can(0)&&Trip.cost(0)*Trip.rate()<(price-d.wallet)*Trip.gain(0);
  const gaps=targets=>[3,4,2,1,0].filter(i=>targets[i][1]<targets[i][2]);
  const seriesName=()=>Trip.series[d.cup]||'World';
  function rewards(){
    const jobs=[0,1,2].filter(Trip.claimable).length,s=Trip.stages;
    const kits=s.names.filter((_,j)=>s.ready(j)).length;
    const list=[jobs&&jobs+(jobs===1?' task':' tasks'),kits&&kits+(kits===1?' stage':' stages'),d.crate&&'crew'].filter(Boolean).join('  •  ');
    const bolts=d.crate+jobs+s.bolts.reduce((sum,b,j)=>sum+(s.ready(j)?b:0),0);
    return {jobs,kits,list,bolts,total:jobs+kits+Number(!!d.crate)}
  }
  const item=(id,title,have,need,unit,hint,next,action,run,label=title,offer)=>
    ({id,title,have,need,unit,hint,next,action,run,label,offer});
  const firstPhoto=()=>item('print0','first postcard',0,2,'Club photos',
    'Keep 2 different views for Club',drive.pause?'Resume to take a photo':Trip.autoPeriod()?'Dash cam on  •  tap for more CR':'Free shot  •  green pays more CR',
    'show camera',(_,__,go)=>{go();Trip.aimCamera(true)},'first photo');
  // The camera hint expires. The two Club photos still count.
  function quest(){
    const g=goal();
    if(d.cup===2&&!d.practiceSeen&&!d.records[0]&&has('rally')&&!/^print/.test(g.id)&&!['bank','collect','cup','fuel','send'].includes(g.id))
      return item('practice','Free Rally',1,1,'','First win +1 bolt','Auto gas  •  steer','Free practice',RallyUI.practice);
    if(d.cup!==1||!guided()||!has('photo')||g.id==='fuel'||g.id==='bank')return g;
    const n=Trip.gallery();
    if(!n)return firstPhoto();
    if(n===1&&!has('map'))
      return item('discoverMap','Club postcards',d.explored,gates.map,'km','1/2 kept  •  unlock Map','Next  •  photo on a new road',null,null,'Club 1/2');
    return g
  }
  function goal(){
    const t=Trip, i=d.cup, target=t.targets();
    const champion=i===8&&done();
    if((!champion||d.crate&&!t.reporting()&&t.stages.pending()>=0)&&stages()&&(!t.eligible()||t.canPrestige())){
      const r=rewards();
      if(r.total>1)return item('bank','rewards ready',d.bolts,target[3][2],'bolts held',r.list,
        '+'+t.fmt(r.bolts)+' bolts'+(r.kits?' + '+r.kits+' kit':''),'Collect all',()=>t.collectAll(),'collect '+r.total)
    }
    if(champion)return item('finish','World champion',8,8,'cups','Gold trim unlocked','Keep driving or race another year','view finish',(_,open)=>open(7),'champion');
    if(t.canPrestige()&&(!d.early||i===8)){
      const [unit,have,need]=i<8&&target[gaps(target)[0]]||['',1,1];
      const g=item('plus',seriesName(),have,need,unit,'','',i<8?'New Game+':'ascension',(_,open)=>open(3));
      if(unit==='unique prints')g.print=nextPrint();
      if(unit==='CR')g.next=t.fuelFactor()<1?'Refuel free':engineWorthIt(need)?'Review engine':'';
      g.extra=i===8?0:i===7?3:1;
      g.repair=unit==='km'&&!d.season&&!d.cut&&Service.pending();
      return g
    }
    const cup=t.series[i]+' cup',price=target[4][2],fee=target[3][2];
    const teaser=i===0&&guided()?'Rookie opens postcards':
      i===1&&guided()?'Rally  •  Club + 20 km':
      i===7?'Legend unlocks gold trim':i+1===t.requiredCups()?'next  •  '+gifts[d.season]:'win '+cup+' for '+cupGain()+' CR';
    if(t.eligible())return item('cup',cup,d.km,target[0][2],'km','fee  '+t.fmt(price)+' CR + '+fee+(fee===1?' bolt':' bolts'),
      teaser,'buy '+cup,()=>t.promote(),'buy '+t.series[i]);
    if(d.newRun&&!i&&!has('garage'))return item('garage0','first engine',d.wallet,12,'CR','Drive to earn 12 CR','Then fit the engine',null,null,'drive to 12 CR');
    if(!d.level[0]&&!i)return item('garage0','fit the engine',d.wallet,12,'CR','engine  •  +'+t.dec(t.gain(0))+' CR/s',
      d.season?'rebuild for the next cup':'next  •  drive 1 km for a bolt','open garage',visit=>visit(0,0),'fit engine');
    if(guided()&&!i&&!d.jobs[0])return item('job0','first kilometre',d.progress[0],1,'km','distance task  •  +1 bolt',
      'save your bolt for Rookie',t.claimable(0)?'claim task':null,()=>t.claim(0),t.claimable(0)?'claim task':'drive 1 km');
    if(t.fuelFactor()<1){
      const loss=Math.round(100*(1-t.fuelFactor()));
      return item('fuel','free pit stop',d.fuel,t.capacity,'L',
        'Fuel reduces income by '+loss+'%','Fill up to earn '+t.dec(t.rate()/t.fuelFactor())+' CR/s','open pump',()=>Pit.open(),'refuel free')
    }
    if(i===1&&guided()&&has('photo')&&!t.autoPeriod()&&!t.notice.camera&&!t.gallery())return firstPhoto();
    const view=clubView();
    const here=view!==undefined&&drive.weights[drive.scene]>=.8&&photoTarget(drive.scene);
    if(view!==undefined&&!here&&view!==d.pin)return item('print'+view,'Club postcards',1,2,'prints',
      'Photo  •  '+drive.places[view],drive.auto?'Auto tour or drive there':'Drive there or resume auto tour',
      'view route',visit=>visit(4,view),'Club photo');
    const clubPrints=i===1&&guided()&&t.gallery()>=target[1][2];
    // Honour a deliberate route choice before offering automatic photography.
    if(here||i&&d.pin>=0&&photoTarget(d.pin)){
      const road=here?drive.scene:d.pin;
      return item('print'+(d.station*10+road),seriesName()+' postcard',t.gallery(),target[1][2],'prints',
        drive.places[road]+'  +  '+t.stations[d.station],'Take a new photo for '+cup,
        'show camera',(_,__,go)=>{go();t.aimCamera()},'Photo '+drive.places[road])
    }
    if(!clubPrints&&!(i===2&&d.records[0])&&!t.autoPeriod()&&t.career.part(2))return item('garage2','fit a dash cam',d.wallet,t.cost(2),'CR',
      'Auto photos while driving','Earn a print every 30 min away','view dash cam',visit=>visit(0,2),'dash cam');
    // The trip is required even if Tasks have already covered the fee.
    const trips=target[2][2],prints=target[1][2],km=target[0][2];
    if(clubPrints&&has('crew')){
      const missing=fee-d.bolts,j=[0,1,2].find(t.claimable);
      const fund=(id,hint,next,action,run)=>item(id,missing>0?'Club  •  need '+missing+' more':'Club trip',d.bolts,fee,'bolts held',hint,next,action,run,action);
      if(d.crate&&(missing>0||d.trips<trips))
        return fund('collect','Ready  +'+t.fmt(d.crate)+' bolts  +'+t.fmt(d.haul)+' CR',missing>d.crate&&j!==undefined?'Task ready  •  +1 bolt':'Collect to bank','collect crate',()=>t.collect());
      const pending=d.run===0?'Recon  •  '+t.bolts[0]+' bolts pending':'';
      if(d.trips<trips&&d.run<0&&!d.crate&&d.season<2){
        const time=Math.ceil(t.journeyTime(0));
        return fund('send','Recon  '+(time%60?time+'s':time/60+' min')+'  •  +'+t.bolts[0]+' bolts + CR',
          missing>t.bolts[0]?j!==undefined?'Task ready  •  +1 bolt':'Tasks earn the last bolt':'1 trip required for Club','send recon',()=>t.send(0))
      }
      if(j!==undefined&&missing>(pending?t.bolts[0]:0))
        return fund('job'+j,'Task  +1 bolt +'+t.fmt(t.reward(j))+' CR',pending||'Claim to bank the bolt','claim task',()=>t.claim(j));
      if(pending&&(missing>0||d.trips<trips))return fund('trips',pending,'Returns in '+Math.ceil(d.left)+'s','view crew',visit=>visit(3))
    }
    if(i===1&&(!clubPrints||d.trips)&&has('skills')&&guided()&&!d.tree.some(Boolean)&&t.spare()>0&&!d.skillTip){
      const view=visit=>{d.skillTip=true;visit(1,0)};
      if(clubPrints&&d.bolts>=fee&&d.wallet<price)
        return item('skill','Club fund',d.wallet,price,'CR','Save '+Math.ceil(price-d.wallet)+' more CR',
          'Torque  •  1 point, no CR','view skills',view,'Club fund',pack());
      return item('skill','first skill',t.spare(),1,'pt','pick torque for more CR','1 Skill star','view skills',view,'pick a skill')
    }
    if(!i&&(d.km<1||d.newRun)&&!d.medalTip&&t.legacy.affordable()>=0)
      return item('tune','tune your career',d.medals,d.medals,'Diamonds','spend Diamonds or save them','kept through every ascension','legacy tuning',(_,open)=>{d.medalTip=true;open(4)},'legacy tuning');
    if(d.crate&&(d.trips<trips||d.bolts<fee||d.wallet<price))
      return item('collect','crew returned',d.crate,d.crate,'bolts','+'+t.fmt(d.haul)+' CR in the crate',
        teaser,'collect crate',()=>t.collect(),'collect crate');
    // A returning crew can cover a missing bolt even after the trip quota.
    if(d.newRun&&d.trips>=trips&&d.bolts<fee&&d.run<0&&has('crew')&&d.season<2&&![0,1,2].some(t.claimable))
      return item('send','fund '+cup,d.bolts,fee,'bolts held','Recon  •  2 bolts and CR','Or wait for a task','send recon',()=>t.send(0),'send crew');
    if(d.trips<trips&&d.run<0&&has('crew')&&d.season<2)
      return item('send','send the crew',d.trips,trips,'trips','recon  •  2 bolts and CR','your crew works while away','send recon',()=>t.send(0),'send crew');
    if(stages()&&t.stages.ready())return item('stage',t.stages.names[d.stage],1,1,'clear',
      'stage  •  +'+t.stages.bolts[d.stage]+' bolts and a kit',teaser,'claim stage',()=>t.stages.claim(),'claim stage');
    const claim=j=>item('job'+j,t.tasks[j]+' task',d.progress[j],t.goal(j),j?'':'km',
      '+1 bolt and '+t.fmt(t.reward(j))+' CR',i===2&&d.bolts<fee?'Touring  •  '+d.bolts+'/'+fee+' bolts held':teaser,'claim task',()=>t.claim(j),'claim task');
    // Keep the entry goal through incidental camera and Boost unlocks.
    if(!i&&guided()&&!d.full&&d.bolts&&d.jobs[0]){
      const left=Math.max(km-d.km,gates.cups-Math.max(d.explored,d.passExplore));
      const cost=t.cost(0),gain=t.gain(0);
      const tune=d.level[0]===1&&engineWorthIt(price);
      const job=[0,1,2].find(t.claimable),task=job!==undefined&&claim(job);
      if(left>0||task||tune){
        const tip=task?task.hint:
          tune?'Engine '+cost+' CR • +'+t.dec(gain/(d.boost?t.surge():1))+' CR/s':'Cruise to save CR';
        return item('rookie','Entry costs 1 bolt',d.wallet,price,'CR',
          left>0?Math.ceil(left*1000)+' m left  •  postcards':teaser,tip,
          task?task.action:tune?'Review engine':null,
          task?task.run:visit=>visit(0,0),task?'Rookie task':'Rookie cup')
      }
    }
    if(!has('cups')||i===1&&!has('crew')){
      const [key,need,name]=clubPrints?['crew',gates.crew,'crew']:trail();
      const calls=key==='boost'&&d.level[1];
      const title=calls?'bend calls':name;
      return item(clubPrints?'discoverCrew':'discover',clubPrints?'Unlock crew':'next  •  '+title,d.explored,need,'km',
        'Drive '+Math.ceil(Math.max(0,need-d.explored)*1000)+' m more',clubPrints?'A crew trip earns 2 bolts for Club':calls?'Tap car to get there faster':i?'Crew brings back bolts':'Save your bolt for Rookie',null,null,(calls?'calls':name)+'  '+need+' km')
    }
    if(d.bolts<fee){
      const job=[0,1,2].find(t.claimable);
      if(job!==undefined)return claim(job);
      return item('bolts','save for '+cup,d.bolts,fee,'bolts','tasks pay a bolt each',has('rally')?'try Rally practice':'return after a distance task','view tasks',(_,open)=>open(0),'earn bolts')
    }
    if(has('radio')&&t.gallery()<prints){
      const pair=nextPrint();
      if(pair>=0)return item('print'+pair,'collect new prints',t.gallery(),prints,'prints',
        drive.places[pair%10]+'  +  '+t.stations[Math.floor(pair/10)],'Tap camera or let it auto shoot','drive new pair',(visit,open,go)=>{
          if(t.frameShot(pair%10,Math.floor(pair/10)))go()
        },'new prints')
    }
    if(has('crew')&&d.trips<trips)return item('trips','crew on tour',d.trips,trips,'trips',d.season>=2?'auto recon is running':'crew returns in '+Math.ceil(d.left)+'s',
      teaser,'view crew',visit=>visit(3),'crew on tour');
    // A longer overnight stint helps the final two tours. Offer a rack
    // level only with cash left after reserving the current cup fee.
    if(d.season>=2&&part(7)&&d.km<km&&t.cap()<12&&d.wallet>=price+t.cost(7))
      return item('part7','overnight drive',d.wallet,t.cost(7),'CR',
        'roof rack  •  +1h away','bank up to 12h overnight','view roof rack',visit=>visit(0,7),'roof rack');
    // While driving toward a distant plate, invest only the surplus.
    // Keeping the next fee in reserve avoids a late-season income stall.
    const boost=d.boost>0?t.surge():1;
    const cruise=t.rate()/boost;
    const wait=(price-d.wallet)/cruise;
    const saving=wait<=60;
    const quote=(!saving||i!==2&&d.wallet>=price*4/3&&d.km<km)&&pack();
    if(quote&&!(i<=2&&d.wallet<price&&clubForecast(quote)?.saveFirst))return item('build',cup+' fund',d.wallet,price,'CR','team build  •  +'+Math.round(100*(quote.ratio-1))+'% income',
        quote.price+' CR  •  review first','review build',(_,open)=>open(8),'team build',i<=2&&quote);
    if(d.wallet<price){
      const j=[0,1,2].find(t.claimable);
      if(j!==undefined)return claim(j);
      // Use an otherwise passive funding interval for a finite driving goal.
      // The existing route star pays once, even across a reload or Auto tour.
      if(i>=2&&!saving&&has('map')){
        const road=d.pin>=0?d.pin:t.visible(),seconds=d.visits[road],left=remaining(seconds);
        if(scene(road)&&left<=wait&&left<=60){
          const place=drive.places[road];
          return item('scenic',place,Math.floor(seconds),Math.round(seconds+left),'s',
            routeTask(road).detail+'  •  route star','Drive while saving for '+t.series[i],
            'view route',visit=>visit(4,road),place)
        }
      }
      if(i>=2&&!saving&&has('radio')){
        const air=d.air[d.station],toStar=remaining(air);
        if(toStar<=60)return item('air',t.stations[d.station],Math.floor(air),Math.round(air+toStar),'s',
          '+'+t.dec(t.starGain())+' base CR/s  •  FM star','Drive tuned in  •  music optional',
          null,null,'FM')
      }
      if(i>=2&&!saving&&has('pit')&&Service.pending()){
        const j=Service.recommend();
        if(j>=0&&!Service.state.records[j].bench)return item('service',Service.jobs[j].name,
          1,1,'repair ready','Earn a kit for parts + a bolt','Restore income or keep cruising',
          'open pit',()=>Pit.open(j),'Repair')
      }
      const part=saving?-1:best(d.level,d.wallet);
      if(part>=0&&t.cost(part)<wait*t.gain(part)/boost)return item('part'+part,cup+' fund',d.wallet,price,'CR',
        t.upgrades[part]+'  •  '+t.fmt(t.cost(part))+' CR','raise your income or save up','view '+t.upgrades[part],visit=>visit(0,part),t.series[i]+' fund');
      return item('save',cup+' fund',d.wallet,price,'CR',wait<=120?'save  •  about '+Math.ceil(wait)+'s at cruise':'save for the entry fee',teaser,'milestones',(_,open)=>open(2),t.series[i]+' fund')
    }
    const n=chapter(),attempt=d.cut<count()&&!rallyLocked()&&(n!==0||Service.pending());
    const route=['open pit','show camera',null,'open Rally'];
    const tip=['Repair for a '+Trip.dec(km*.8)+' km target','tap camera on green','follow the road prompts','win a paid race'][n];
    const action=(_,open,go)=>{
      if(!attempt)return open(2);
      if(!n)return Pit.open(Math.max(0,Service.recommend()));
      if(n===3)return RallyUI.open();
      if(n===1){go();t.aimCamera()}
    };
    return item('drive','drive for '+cup,d.km,km,'km',attempt?shortcut():'Cruise '+Math.ceil(km-d.km)+' km',attempt?tip+' or cruise':rallyLocked()?shortcut():teaser,
      attempt?route[n]:'milestones',action,t.series[i]+' '+Math.floor(d.km)+' km')
  }
  const remaining=t=>([60,300,1200][Trip.grade(t)]||Infinity)-t;
  // Route mastery lasts for this run. Offer a preview without changing the road.
  function nextStar(){
    let best=-1,wait=Infinity;
    if(Trip.legacy.tourBonus()||d.perks.every((n,j)=>n===Trip.legacy.limits[j]))for(const j of route){
      const t=remaining(d.visits[j]);
      if(t<wait&&scene(j)){best=j;wait=t}
    }
    return best
  }
  function objective(g){
    const t=Trip,id=g.id,fmt=t.fmt,cup=seriesName();
    const progress=fmt(Math.min(g.have,g.need))+'/'+fmt(g.need);
    if(id==='rookie')return [g.label,g.have<g.need?progress+' CR':g.hint];
    if(id==='skill'&&g.unit==='CR')return ['Club fund',progress+' CR'];
    if(id==='service')return ['Repair','Kit + bolt'];
    if(id==='air')return ['FM '+(g.need-g.have)+'s','+'+t.dec(t.starGain())+' base CR/s'];
    if(id==='scenic')return [g.label.split(' ')[0]+' '+(g.need-g.have)+'s',g.hint.split('  •')[0]];
    if(g.print>=0)return [cup+' '+progress,'Photo • '+drive.places[g.print%10].split(' ')[0]];
    if(id.startsWith('print')){
      const road=Number(id.slice(5))%10;
      return [cup+' '+progress,g.action==='view route'?'Photo • '+drive.places[road].split(' ')[0]:
        g.action==='drive new pair'?'New FM photo':drive.weights[drive.scene]>=.8?t.autoPeriod()?'Auto • or tap':'Tap camera':'Wait for view']
    }
    if(id.startsWith('job'))return [g.label,'+1 bolt • +'+fmt(t.reward(+id.slice(3)))+' CR'];
    if(id==='discoverMap')return [g.label,Math.ceil((g.need-g.have)*1000)+'m to Map'];
    if(id.startsWith('discover'))return [g.label,Math.ceil(Math.max(0,g.need-g.have)*1000)+' m to unlock'];
    if(id.startsWith('part'))return [g.action,id==='part7'?'+1h away':'Raise CR/s • '+cup];
    if(id==='bank'){
      const r=rewards();
      return ['Collect '+r.total,'+'+fmt(r.bolts)+' bolts'+(d.cup===8?' +'+r.kits+(r.kits===1?' kit':' kits'):' • '+cup)]
    }
    if(id==='trips'&&d.run>=0)return ['Crew • '+Math.ceil(d.left)+'s','+'+t.bolts[d.run]+' bolts pending'];
    return ({
      cup:[g.label,cupGain()+' income'],garage2:['Dash cam','Auto photos'],garage0:[g.label,'12 CR • +6 km/h'],
      fuel:['Refuel free','Restore CR/s'],skill:['Torque','1 Skill star • +16%'],stage:['Claim stage','Kit + bolts'],
      collect:['Collect cargo','+'+fmt(d.crate)+' bolts'],send:['Send Recon','+2 bolts • '+cup],
      bolts:[progress+' bolts',cup+' • view tasks'],save:[cup+' fund',progress+' CR'],
      build:['Review build',g.hint.split('•').pop().trim()],drive:[cup+' • '+Math.floor(g.have)+'/'+g.need+' km',g.action==='open pit'?'Repair > '+t.dec(g.need*.8)+' km':'Cup • '+cupGain()+' CR'],
      plus:[cup+' '+(g.have>=g.need?'ready':progress+' '+g.unit),g.next||(g.repair?'Repair • cut 20%':g.extra?'+'+g.extra+' Diamond'+(g.extra>1?'s':'')+' if won':'Ascend')]
    })[id]||[g.label,g.hint]
  }
  function canFollowTest(){
    return d.cup===1&&has('jobs')&&!d.crate&&!Trip.eligible()&&Trip.stages.pending()<0&&Trip.fuelFactor()===1
  }
  function hud(){
    // The championship is permanent. Only a banked reward should pulse.
    const {test,lap}=Trip.fitted;
    if(test)return {quest:['Test '+Math.floor(test.km*1000)+'/1000m','Drive +'+Trip.fmt(test.cr)+' CR'],id:'drive',label:'earned '+Trip.fmt(test.cr)+' CR',ratio:test.km,ready:false};
    const g=quest(),s=Trip.stages,l=Trip.legacy;
    // Spend nothing. The first kilometre continues while comparing options.
    if(g.id==='job0'&&d.newRun&&!d.medalTip&&!g.action&&Trip.fuelFactor()===1){
      const i=l.affordable();
      if(i>=0){
        const cost=l.cost(i),label=cost+(cost===1?' Diamond':' Diamonds');
        return {id:'tune',direct:true,label:'Review '+l.perks[i],quest:[l.outlook(i,1),'Cost '+label],ratio:1,ready:true}
      }
    }
    if(lap&&lap.job===d.jobs[0]&&canFollowTest()){
      const elapsed=d.tourTime-lap.time;
      if(elapsed<5&&performance.now()-lap.at<5000)
        return {id:'drive',label:'1 km complete',quest:['1 km complete','+'+lap.cr+' CR banked'],ratio:1,task:true,checkpoint:'finish'};
      const target=Trip.goal(0),left=Math.ceil((target-d.progress[0])*1000),ready=Trip.claimable(0);
      if(elapsed<120&&left<=2400){
        const label=ready?'Claim distance':left+'m to task';
        return {id:'job0',label,quest:[label,'+'+Trip.fmt(Trip.reward(0))+' CR +1 bolt'],ratio:Math.min(1,d.progress[0]/target),task:true,ready}
      }
    }
    if(g.offer&&clubForecast(g.offer)?.saveFirst===false){
      const o=g.offer,title='Tune '+o.price+' CR';
      return {id:'build',label:seriesName()+' '+title,quest:[title,'+'+Math.round(100*(o.ratio-1))+'% CR/s'],checkpoint:o.price,fund:Trip.fmt(d.wallet)+'/'+Trip.fmt(g.need)+' CR',ratio:d.wallet/g.need}
    }
    if(g.id==='finish'&&stages()&&l.featured()>=0){
      if(s.pending()>=0)return {id:'stage',label:'claim stage',ratio:1,ready:true};
      const offer=s.offer();
      if(offer){
        const label=d.stage===l.featured()?offer.title:'Track sponsor';
        return {id:'stage',label,quest:[d.stage===l.featured()?offer.left+' left':label,'+2 Diamonds at reset'],ratio:offer.ratio,ready:false}
      }
      if(l.sponsor()||d.stage!==l.featured()&&l.nextStop()){
        const j=l.sponsor()?nextStar():-1;
        const task=j>=0&&routeTask(j),target=l.nextStop();
        const i=d.stage,total=s.target(i),n=d.stageProgress[i],p=target&&l.pace();
        // Keep a record within ten base-income minutes ahead of repeat Long Road.
        const training=s.training(),leg=!i&&l.sponsor()&&n>0&&p&&p.left>Trip.baseRate()*600;
        if(training||leg){
          const title=i?['','Perfect','Wins','Repairs'][i]+' '+n+'/'+total:'Drive '+(Math.ceil((total-n)*10)/10)+' km';
          const prize=training?s.count()%3+'/3 > '+s.nextSet():'+'+s.bolts[i]+' bolts +1 kit';
          return {id:'stage',leg:!training,checkpoint:l.step(),label:title,quest:[title,prize],ratio:n/total,ready:false}
        }
        if(p){
          return {checkpoint:l.tier()*5,quest:[Trip.fmt(p.left)+' CR left',p.quote+'× after reset'],id:'plus',label:'NG+ '+l.award()+' Diamonds',ratio:p.part,ready:false}
        }
        return {quest:task?[(Trip.visible()===j?'':'Drive ')+drive.places[j].split(' ')[0]+' '+Math.ceil(remaining(d.visits[j]))+'s',task.detail]:null,id:'plus',label:j<0?'NG+ '+l.award()+' Diamonds':Trip.visible()===j?'star in '+Math.ceil(remaining(d.visits[j]))+'s':drive.places[j]+' star',ratio:j<0?1:d.visits[j]/(d.visits[j]+remaining(d.visits[j])),ready:false}
      }
      const i=l.featured(),tracked=i===d.stage;
      const n=tracked?Math.floor(d.stageProgress[i]):d.finishes[i],total=tracked?s.target(i):2;
      return {id:'stage',label:(tracked?['km','shots','wins','repairs'][i]:'sponsor')+' '+n+'/'+total,ratio:n/total,ready:false}
    }
    if(d.cup===1&&g.unit==='bolts held'&&g.id!=='bank'){
      const id=g.id,waiting=id==='trips',send=id==='send';
      return {id,label:g.label,club:true,ratio:Math.min(1,g.have/g.need),ready:!waiting&&!send,
        quest:[g.have<g.need?'Club '+g.have+'/'+g.need:'Club trip',waiting?Math.ceil(d.left)+'s • +'+Trip.bolts[0]+' pending':
          send?'Recon +'+Trip.bolts[0]+' bolts':id==='collect'?'Collect +'+Trip.fmt(d.crate):'Claim task +1']}
    }
    return {quest:objective(g),id:g.id,label:g.label,ratio:g.id==='bank'?1:Math.min(1,g.have/g.need),ready:g.id==='bank'||g.have>=g.need}
  }
  return {nextPrint,gaps,guided,nextTune,clubForecast,cupGain,routeTask,photoTarget,remaining,nextStar,rewards,clubView,explore,gates,has,part,scene,nextSceneHint,station,pitCount,events,trail,roads,pack,fitPack,chapters,gifts,chapter,done,finish,restore,tab,stages,prize,mark,distance,shortcut,mail,goal,quest,canFollowTest,hud}
}
