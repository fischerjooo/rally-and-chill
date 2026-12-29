'use strict';
// The same local key is used by the original roadbook. Older photo IDs have
// six places per station. Version 2 remaps them once to the larger album.
const Trip=(()=>{
  // Keep the original local key and append stations without moving old postcard IDs.
  const key='watchorama.roadbook.v1';
  const stations=['night ride FM','pine echo','dune wave','violet FM','skyline FM','blue jazz','sea glass','snow tape','afterglow','moon garden',
    'apex rush','redline 86','disco lane','bit cruiser','gravel club','island dub'];
  const frequencies=['89.6','92.3','97.1','101.5','106.2','90.1','94.7','98.3','103.9','107.7','88.1','91.4','93.8','96.2','99.5','104.7'];
  const musicAt=[0,24,140,490,1520,7200,25500,122000,500000,2100000,0,0,80,330,980,3400];
  const dial=musicAt.map((_,i)=>i).sort((a,b)=>musicAt[a]-musicAt[b]||a-b);
  const radioTier=[0,1,2,3,4,5,6,7,8,9,0,0,1,2,3,4];
  const albumSize=stations.length*10;
  const routeAt=[0,42,260,850,4600,2500,14300,56000,255000,1150000];
  const upgrades=['engine','navigator','dash cam','spotlights','rally tyres','FM aerial','aero wing','roof rack','suspension','livery'];
  const paints=['factory','azure','sakura','ember','midnight'];
  const at=[0,32,90,160,265,430,700,1100,1800,2750];
  const prices=[12,32,65,110,155,240,395,620,985,1550];
  const growth=[1.54,1.58,2.25,1.93,1.87,1.86,1.99,2.05,1.95,2.15];
  const limit=[50,50,6,12,12,12,12,12,12,8];
  // Base touring speed. Temporary acceleration and terrain stay in drive.js.
  function cruiseSpeed(level=data.level){
    const engine=level[0];
    return [86,106,129][drive.pace]+(engine?6+Math.floor(Math.min(12,engine)/4)+Math.floor(Math.max(0,engine-12)/6):0)
      +Math.ceil(level[4]/2)+Math.ceil(level[6]/2)
  }
  function speedStep(i,from=data.level[i]){
    if(![0,4,6].includes(i))return null;
    const levels=data.level.slice();
    levels[i]=from;
    const current=cruiseSpeed(levels);
    while(levels[i]<limit[i]){
      levels[i]++;
      const gain=cruiseSpeed(levels)-current;
      if(gain>0)return {level:levels[i],gain}
    }
    return null
  }
  const tints=['#d7d9de','#80eb9b','#ffe164','#c195ff','#ff974d','#ff5966'];
  const thresholds={6:[1,2,3,4,5,6],8:[1,2,3,4,6,8],12:[1,2,3,5,8,12],50:[1,2,5,12,25,50]};
  const grades=i=>thresholds[limit[i]];
  const tierFor=(i,l=data.level[i])=>Math.max(0,grades(i).findLastIndex(n=>l>=n));
  const rankTint=(n,cap)=>tints[n?Math.ceil(5*n/cap):0];
  const parts=['intake','navigator','dash cam','light pod','wheels','aerial','spoiler','roof rack','ride height','team paint'];
  const fitted={i:-1,level:0,at:0,speed:0};
  function nextFit(i,l=data.level[i]){
    return grades(i).find(n=>n>l)
  }
  // Previous boost bursts should not make an expensive part look cheap.
  function payback(i){
    if(data.level[i]>=limit[i])return null;
    const extra=gain(i)/(data.boost>0?surge():1);
    if(!(extra>0))return null;
    const seconds=Math.ceil(cost(i)/extra);
    return seconds<60?seconds+'s':seconds<3600?Math.ceil(seconds/60)+'m':fmt(Math.ceil(seconds/3600))+'h'
  }
  function gain(i){
    const l=data.level.slice(),max=l[i]===limit[i];
    const factor=motor(l);
    l[i]=max?0:l[i]+1;
    return rate()*Math.abs(motor(l)/factor-1)
  }
  const actions=['power','notes','timer','beam','grip','tune','wind','sleep','spring','paint'];
  const tasks=['travel','photos','boosts'];
  const runs=['recon','service','enduro'],minutes=[2,10,60],bolts=[2,7,30],rewards=[28,112,510];
  const shop=['workshop','press','logistics','sponsors'];
  const skills=['torque','focus','reserve','overrun','stereo','scout','recharge','auto DJ','mechanic','auto boost','auto star','relay'];
  const caps=[5,4,4,3,4,3,3,1,upgrades.length,1,1,1];
  const steps=[...musicAt.map((n,i)=>({name:stations[i],at:n,station:i})),
    ...routeAt.map((n,i)=>({name:drive.places[i],at:n,scene:i})),
    ...at.map((n,i)=>({name:upgrades[i],at:n,part:i}))].filter(e=>e.at).sort((a,b)=>a.at-b.at);
  const number=(x,max=1e15)=>Number.isFinite(x)?Math.max(0,Math.min(max,x)):0;
  const int=(x,max)=>Math.floor(number(x,max));
  let guest=false,storage=true,state={},pending=null,saveAt=0,stamp=0,loadedAt=0;
  const images=new Map(),zeros=n=>Array(n).fill(0);
  const data={fuel:48,recordsBought:[],earned:0,wallet:0,km:0,level:zeros(10),cards:zeros(albumSize),prints:{},shot:0,auto:0,station:0,pin:-1,
    boost:0,charge:0,streak:0,chain:0,paint:0,cup:0,tree:zeros(12),jobs:zeros(3),progress:zeros(3),
    bolts:0,shop:zeros(4),run:-1,left:0,haul:0,crate:0,trips:0,dj:0,service:0,autos:[],
    visits:zeros(10),air:zeros(stations.length),build:0,builds:[zeros(12),zeros(12),zeros(12)]};
  Object.defineProperty(data,'target',{get:()=>data.autos[0]??-1});
  const season=createSeason(data,saveChange),career=createCareer(data,saveChange);
  const {stages,legacy,requiredCups,canPrestige}=season;
  const units=['','k','m','b','t','q'];
  const fmt=v=>{
    if(!Number.isFinite(v)||v<10000)return String(int(v));
    // Compare exact tier boundaries. log10 rounds 1e15 - 1 up to 15.
    let i=1,unit=1000;
    while(i<units.length-1&&v>=unit*1000){unit*=1000;i++}
    const scale=v>=100*unit?1:v>=10*unit?10:100;
    return Math.floor(v/(unit/scale))/scale+units[i]
  };
  const dec=n=>n>=100?fmt(n):n.toFixed(2).replace(/0+$/,'').replace(/\.$/,'');
  function litres(n){
    if(n>0&&n<.01)return '<0.01';
    const label=dec(n),shown=Number(label);
    // A rounded value just above a threshold still has different actions.
    return n>shown&&(shown===reserve||shown===topUp)?'>'+label:label
  }
  const tier=()=>Math.min(60,Math.floor(data.km/5));
  const gallery=()=>data.cards.reduce((s,n)=>s+ +(n>0),0);
  const stars=()=>data.cards.reduce((s,n)=>s+ +(n===2),0);
  const setCount=i=>data.cards.slice(i*10,i*10+10).filter(Boolean).length;
  function fullSets(){let sets=0;for(let i=0;i<stations.length;i++)if(setCount(i)===10)sets++;return sets}
  const grade=t=>+(t>=60)+ +(t>=300)+ +(t>=1200);
  const mastery=()=>data.air.concat(data.visits).reduce((s,t)=>s+grade(t),0);
  const visible=()=>drive.weights.indexOf(Math.max(...drive.weights));
  const jobsDone=()=>data.jobs.reduce((s,n)=>s+n,0);
  // One crew point for each credit milestone, plus exploration and jobs.
  const rank=(cr=data.tourCR)=>cr<50?0:Math.floor(Math.log(cr/50)/Math.log(2.04))+1;
  const skillTotal=(cr,jobs=jobsDone())=>rank(cr)+Math.floor(jobs/3)+Math.floor(gallery()/5)+Math.floor(data.trips/5);
  const spare=()=>skillTotal()-data.tree.reduce((a,b)=>a+b,0);
  const skillCapacity=caps.reduce((sum,n)=>sum+n,0);
  // Preserve the original Veteran income threshold alongside the new Mechanic ranks.
  const veteran=(total=skillTotal())=>Math.max(0,total-31);
  // Overflow still earns income. A point above 50 has diminishing
  // returns so a month of automatic crew trips cannot fill the wallet.
  function veteranPercent(n=veteran()){
    return 2*(Math.min(50,n)+Math.sqrt(Math.max(0,n-50)))
  }
  // Keep current-run milestones banked until the tree can actually be used.
  const availablePoints=()=>career.tab(1)?Math.max(0,spare()-Math.max(0,skillTotal()-skillCapacity)):0;
  const needed=i=>i>=3&&data.tree[i-3]===0;
  function rankProgress(){
    const level=rank(),end=50*2.04**level,start=level?end/2.04:0;
    if(end>1e15)return null;
    return {remaining:Math.max(1,Math.ceil(end-data.tourCR)),
      fraction:Math.max(0,Math.min(1,(data.tourCR-start)/(end-start)))}
  }
  const cap=(rank=data.perks[1])=>Math.min(24,8+data.level[7]+data.tree[2]+rank);
  const awayRate=(rank=data.perks[1])=>Math.min(1,.35+.03*data.level[7]+.07*data.tree[2]+.025*data.shop[2]+.04*rank+(data.model===2?.2:0));
  const duration=()=>15+3*data.tree[3];
  const surge=()=>2+.12*data.level[6]+(data.model===3?.8:0);
  const recharge=()=>100/(48-5*data.tree[6]);
  const period=()=>data.level[2]?28-4*data.level[2]:data.season&&(!data.newRun||career.has('photo'))?28:0;
  const photoFactor=(level=data.shop[1])=>(1+.13*data.level[3]+.25*level)*(data.model===1?1.5:1);
  const payout=(level=data.shop[3])=>(1+.14*data.level[8]+.2*level)*(data.model===4?1.25:1);
  const journeyTime=(i,crew=data.perks[2])=>minutes[i]*60*(1-.1*data.tree[5])*(1-.04*crew);
  const cost=(i,level=data.level[i])=>i===0&&level<3?[12,16,28][level]:Math.ceil(prices[i]*growth[i]**level*(1+.043*Math.min(8,level)));
  const shopCost=i=>Math.round([3,5,7,9][i]*1.48**data.shop[i]);
  const next=()=>steps.find(s=>s.at>data.earned);
  const can=i=>career.part(i)&&data.level[i]<limit[i]&&data.wallet>=cost(i);
  const ready=()=>upgrades.some((_,i)=>can(i));
  const goal=i=>[1+Math.min(11,data.jobs[0])*.5,3+Math.min(17,data.jobs[1]),1+Math.min(5,Math.floor(data.jobs[2]/2))][i];
  const claimable=i=>career.has(['jobs','photo','boost'][i])&&data.progress[i]>=goal(i);
  const jobPay=(i,rate)=>Math.ceil(rate*[27,16,24][i]*(1+Math.min(50,data.jobs[i])*.075)*payout());
  const reward=i=>jobPay(i,baseRate());
  // Quotes follow the same order as collectAll. Earlier payments can
  // cross a veteran threshold and raise the next job or stage payout.
  function quoteAll(){
    let wallet=data.wallet,cr=data.tourCR,jobs=jobsDone(),clears=stages.count();
    function pay(n){cr=number(cr+n);wallet=number(wallet+n)}
    const rate=()=>baseRate(undefined,undefined,veteranPercent(veteran(skillTotal(cr,jobs))),clears);
    for(let i=0;i<3;i++)if(claimable(i)){
      pay(jobPay(i,rate()));jobs++
    }
    stages.names.forEach((_,i)=>{if(stages.ready(i)){pay(stages.reward(i,rate()));clears++}});
    if(data.crate)pay(data.haul);
    return Math.round(wallet-data.wallet)
  }
  const notice={text:'',until:0,color:''};
  function show(text,color='#a6f1c0',seconds=2.7){
    notice.waiting=null;
    notice.purchase=notice.diamonds=false;notice.training=notice.after=notice.print=notice.road=null;notice.scenic=notice.failed=false;notice.away=null;notice.reward=null;notice.plate=0;notice.text=text;notice.color=color;notice.until=performance.now()+seconds*1000;
    if(typeof dirty!=='undefined')dirty=true
  }
  const reporting=()=>notice.away&&performance.now()<notice.until;
  function milestone(...args){
    // Keep only the latest passive message. Leaving the report discards it.
    if(reporting())notice.away.after=args;
    else if((notice.purchase||notice.reward||notice.print!=null)&&performance.now()<notice.until)notice.after=args;
    else show(...args)
  }
  function showReward(cr,bolts,tip=''){
    show('+'+fmt(cr)+' CR  +'+fmt(bolts)+(bolts===1?' bolt':' bolts'),'#ffdb93');
    if(data.cup===1&&career.guided()&&data.bolts>=3&&data.bolts-bolts<3)tip='Club  •  3 of 3 bolts';
    if(data.autos.length)notice.until+=2700;
    notice.reward={cr,bolts,tip,bank:notice.bank,at:performance.now()};
    $('receipt').textContent=notice.text+(tip?'. '+tip:'')
  }
  const torque=n=>1+.16*n;
  function motor(l,tierFM=radioTier[data.station]){
    const s=data.tree;
    const radio=1+l[5]*(.09+.01*tierFM)+.075*s[4]*(1+tierFM/5);
    const car=(1+.65*l[0])*(1+.2*l[1])*(1+.12*l[4]+.08*l[9])*torque(s[0]);
    return (car+(data.newRun?legacy.support()*torque(s[0]):0))*radio
  }
  function baseRate(fm,journal=1+.032*gallery()+.016*stars()+.08*tier()+.25*fullSets()+.025*mastery(),veteranBonus=veteranPercent(),clears){
    return motor(data.level,fm)*journal*legacy.bonus()*stages.driveFactor(clears)*(1+.22*data.shop[0])*(1+veteranBonus/100)*(1+.25*data.cup)*(typeof Service==='undefined'?1:Service.bonus())
  }
  // Quote the same per-star increment for a preview and a completed drive.
  const starGain=()=>baseRate(undefined,.025);
  // A cup lasts for the season. A promotion fits a new race plate and
  // leaves the crew, car, radio and album intact.
  const series=['rookie','club','touring','sport','pro','expert','elite','legend'];
  function targets(){
    const i=Math.min(7,data.cup);
    return [
      ['km',data.km,career.distance(i)],
      ['unique prints',gallery(),[0,2,4,8,14,20,26,32][i]],
      ['trips',data.trips,[0,1,1,2,4,8,16,24][i]],
      ['bolts',data.bolts,[1,3,6,9,16,24,36,60][i]],
      ['CR',data.wallet,[1000,20000,80000,300000,1000000,8000000,40000000,200000000][i]]
    ]
  }
  const eligible=()=>career.has('cups')&&data.cup<series.length&&targets().every(([,a,b])=>a>=b);
  function promote(){
    if(!eligible())return false;
    const goal=targets(),{wallet,bolts,cup,won,finishTime}=data;
    data.bolts-=goal[3][2];data.wallet-=goal[4][2];
    data.cup++;career.finish();
    if(!saveChange()){
      Object.assign(data,{wallet,bolts,cup,won,finishTime});
      return false
    }
    if(typeof fitCar==='function')fitCar(true);
    show(career.prize(),'#ffda89',4);
    notice.plate=data.cup;
    $('receipt').textContent=notice.text+'. Cup bonus '+25*data.cup+' percent.';
    return true
  }
  // Compute both thresholds once in centilitres. Keep the tank itself
  // unrounded so short drives and offline consumption still accumulate.
  const capacity=48,reserve=capacity*15/100,topUp=(capacity*100-1)/100;
  const consumption=(engine=data.level[0])=>(96-2*Math.floor(engine/5))/10;
  const rangeKm=()=>Math.floor(100*data.fuel/consumption());
  const fuelFactor=()=>!career.has('pit')?1:data.fuel<=0?.78:data.fuel<=reserve?.9:1;
  const canRefuel=()=>career.has('pit')&&data.fuel<=topUp;
  function refuel(){
    if(!canRefuel())return false;
    const old=data.fuel;
    data.fuel=capacity;
    if(!saveChange()){data.fuel=old;return false}
    if(reporting()){
      notice.away.fuel='Tank full';
      if(notice.away.pending)notice.until=performance.now()+notice.away.ms;
      $('receipt').textContent='Tank full. '+dec(rate())+' CR/s'
    }
    return true
  }
  const rate=()=>baseRate()*(data.boost>0?surge():1)*(typeof Service==='undefined'?1:Service.output())*fuelFactor();
  // Integrate wear in chronological order across reserve and empty.
  let boostBonus;
  function driveIncome(seconds,boosted,away,km,fm){
    const burn=seconds>0?km*consumption()/100/seconds:0;
    const production=t=>typeof Service==='undefined'?t:Service.tick(t,away);
    function run(t){
      if(!burn)return production(t)*fuelFactor();
      let paid=0;
      for(const floor of [reserve,0]){
        if(data.fuel<=floor||t<=0)continue;
        const span=(data.fuel-floor)/burn;
        const used=Math.min(span,t);
        paid+=production(used)*fuelFactor();
        data.fuel=used===span?floor:data.fuel-used*burn;
        t-=used
      }
      return paid+production(t)*fuelFactor()
    }
    const rate=baseRate(fm),span=run(boosted),factor=surge();
    // This is a receipt only. The normal credit path pays the whole amount.
    if(boosted&&boostBonus!=null)boostBonus+=rate*span*(factor-1)*(away?awayRate():1);
    const value=rate*(span*factor+run(seconds-boosted));
    return away?value*awayRate():value
  }
  function credit(value,quiet=false){
    const was=data.earned;
    data.tourCR=number(data.tourCR+value);data.earned=number(data.earned+value);data.wallet=number(data.wallet+value);
    let unlocked;
    for(const s of steps)if(was<s.at&&s.at<=data.earned&&(s.part!=null?career.part(s.part):s.scene!=null?career.scene(s.scene):career.station(s.station)))unlocked=s;
    if(unlocked&&!quiet)milestone('+ '+unlocked.name,'#ffe09e');
    return !!unlocked
  }
  // The first ten rewards arrive by the time their FM presets open.
  const songKm=[0,2,4,12,7,18,24,16,6,10,28,34,40,46,54,62,72,86];
  const songPrices=[100,300,800,2000,5000,12000,30000,75000];
  const songPrice=i=>songPrices[i-songKm.length];
  const ownsSong=i=>i===0||!!Radio.tracks[i]&&(i<songKm.length?
    data.full||Math.max(data.explored,data.passExplore)>=songKm[i]||
      data.savedFM>0&&Radio.featured(data.savedFM)===i:
    data.recordsBought.includes(Radio.tracks[i].file));
  function buySong(i){
    const price=songPrice(i);
    if(!price||ownsSong(i)||!career.tab(5))return false;
    if(data.wallet<price){show('need '+fmt(Math.ceil(price-data.wallet))+' CR');return false}
    const before=data.wallet;
    data.wallet-=price;
    data.recordsBought.push(Radio.tracks[i].file);
    if(!save()){
      data.recordsBought.pop();data.wallet=before;show('purchase could not be saved');return false
    }
    show('-'+fmt(price)+' CR  •  '+Radio.tracks[i].title+' added');
    $('receipt').textContent=notice.text;
    return true
  }
  function buy(i,automatic=false){
    if(!career.part(i))return false;
    if(!can(i)){
      if(!automatic)show(data.level[i]>=limit[i]?'fully upgraded':data.earned<at[i]?'at '+fmt(at[i])+' total CR':'need '+fmt(Math.ceil(cost(i)-data.wallet))+' CR','#ffe09e');
      return false
    }
    const wallet=data.wallet,price=cost(i);
    data.wallet-=price;
    if(!commitFit(i,automatic)){data.wallet=wallet;return false}
    if(automatic)fitted.debit=fmt(price);
    // Sum committed debits only. Passive income changes the wallet between fits.
    const bank=notice.bank;
    if(automatic&&bank){
      bank.spent+=price;
      bank.fit=++bank.count===1?upgrades[i]+' L'+data.level[i]:bank.count+' upgrades';
      bank.debit=' -'+fmt(bank.spent)+' CR';
      bank.line='Auto'+bank.debit+'  •  '+bank.fit;
      bank.pulse=performance.now();
      if((bank.pulse-bank.at<6400||typeof menu!=='undefined'&&menu==='book'&&Book.tab()===3)&&!reporting())$('receipt').textContent=bank.line
    }
    if(!automatic&&i===0&&data.level[0]===1)drive.pickup=.8;
    return true
  }
  // The caller stages and restores its own payment. Publish the part only after saving.
  function commitFit(i,automatic=false){
    const before={paint:data.paint,autos:data.autos},previous={...fitted};
    install(i,true);
    if(!saveChange()){
      data.level[i]--;Object.assign(data,before);Object.assign(fitted,previous);
      return false
    }
    if(typeof fitCar==='function'&&grades(i).includes(data.level[i]))fitCar(!i||i===9);
    announceFit(i,automatic);return true
  }
  function announceFit(i,automatic=false){
    const level=data.level[i],tier=tierFor(i);
    const speed=i===4&&level<=6&&career.has('rally')?'  Grip '+level+'/6':fitted.i===i&&fitted.speed?'  +'+fitted.speed+' km/h':'';
    if(automatic&&notice.bank&&!notice.bank.open&&performance.now()-notice.bank.at<6400)return;
    if(automatic&&reporting())return milestone(upgrades[i]+'  L'+level+' fitted',tints[tier],1.9);
    if(i===0&&level===1)show('cruise  '+cruiseSpeed()+' km/h'+speed+(career.has('boost')?'':'\nTap car to burst'),tints[tier],3.5);
    else if(i===0&&level===2&&!automatic&&!career.has('camera'))show('engine L2  '+dec(rate())+' CR/s',tints[tier],2.5);
    else if(i===0&&level%5===0&&!automatic){
      show('engine L'+level+'  '+consumption()+' L/100 km',tints[tier],2.7)
    }else if(grades(i).includes(level)&&level>1){
      show(parts[i]+(level===limit[i]?' mastered':' upgraded')+'  L'+level+speed,tints[tier],2.5)
    }else if(!automatic||level===1)show(upgrades[i]+'  L'+level+(speed||' fitted'),tints[tier],1.9);
  }
  function install(i,defer=false){
    const before=cruiseSpeed();
    data.level[i]++;
    Object.assign(fitted,{i,debit:'',speed:cruiseSpeed()-before,level:data.level[i],at:performance.now()});
    if(i===9&&data.level[i]<=4)data.paint=data.level[i];
    if(data.level[i]>=limit[i])data.autos=data.autos.filter(j=>j!==i);
    if(!defer&&typeof fitCar==='function'&&grades(i).includes(data.level[i]))fitCar(!i||i===9)
  }
  function paint(i){
    if(!paints[i]||i>data.level[9])return false;
    data.paint=i;if(typeof fitCar==='function')fitCar(true);save();return true
  }
  // The Garage and the three-second check must agree on order and protected fees.
  function autoNext(){
    const fee=eligible()?targets()[4][2]:0;
    return data.autos.find(j=>can(j)&&data.wallet-cost(j)>=fee)
  }
  function mechanic(i){
    const {autos,tree}=data;
    if(!Number.isInteger(i)||!career.part(i)||data.level[i]>=limit[i]||!tree[8])return false;
    if(autos.includes(i))data.autos=autos.filter(j=>j!==i);
    else if(autos.length<tree[8])data.autos=[...autos,i];
    else return false;
    const known=data.autoKnown;
    data.autoKnown=true;
    if(saveChange()){
      if(!data.autos.length)data.service=0;
      return true
    }
    data.autoKnown=known;data.autos=autos;return false
  }
  const retrySave='save failed  •  try again';
  const reserveFull=()=>cap()===24&&awayRate()>=1-1e-9;
  // Keep the Scout prerequisite and let completionists finish the tree last.
  const reserveBlocked=()=>data.tree[2]>0&&reserveFull()&&data.tree.some((n,i)=>i!==2&&n<caps[i]);
  // Like automatic scouting, a live trip keeps every second already driven.
  // Only dispatch grants cargo, including when the shorter trip is already due.
  function retime(previous){
    if(data.run>=0)data.left=Math.max(0,data.left-(previous-journeyTime(data.run)))
  }
  function train(i){
    if(i===2&&reserveBlocked())return false;
    if(!Number.isInteger(i)||!caps[i]||!career.tab(1)||needed(i)||data.tree[i]>=caps[i]||spare()<1)return false;
    const {left,run}=data,previous=run>=0&&journeyTime(run);
    data.tree[i]++;
    if(i===5)retime(previous);
    if(saveChange()){
      const rank=skills[i]+' '+data.tree[i]+'/'+caps[i];
      if(notice.text===retrySave&&performance.now()<notice.until)show(rank);
      $('receipt').textContent=rank+'. '+availablePoints()+' unspent.';
      return true
    }
    data.left=left;
    data.tree[i]--;
    data.builds[data.build]=data.tree.slice();
    return false
  }
  function claim(i,batch=false){
    if(!claimable(i))return false;
    const amount=reward(i);
    if(!batch){
      if(!bankReward(()=>claim(i,true)))return false;
      const first=!i&&data.jobs[0]===1&&!data.cup&&career.guided();
      showReward(amount,1,first?'Save this bolt for Rookie cup':'');return true
    }
    data.progress[i]=0;data.jobs[i]++;data.bolts++;
    credit(amount,true);return true
  }
  function send(i){
    if(!career.has('crew')||!runs[i]||data.run!==-1||data.crate)return false;
    data.run=i;data.left=journeyTime(i);
    if(saveChange()){
      if(notice.failed&&performance.now()<notice.until)show(runs[i]+" sent");
      return true
    }
    data.run=-1;data.left=0;return false
  }
  // The original crate and haul remain authoritative. Only split cargo
  // whose origin we observed, never infer a prior delivery from its value.
  function deliver(i,n,fm,auto){
    // Auto trips count toward veteran rank before pricing. Manual trips
    // have always priced against the departing rank.
    if(auto)data.trips+=n;
    const count=n*bolts[i],pay=n*Math.ceil(baseRate(fm)*rewards[i]*payout());
    if(auto){
      data.autoBolts+=count;data.autoPay+=pay
    }else if(data.crate===data.autoBolts)data.sent=i+1;
    if(!auto)data.trips+=n;
    data.crate+=count;data.haul+=pay
  }
  function dispatch(dt,fm,km=0){
    if(!dt)return;
    // The Alpine crew surveys independently of the player's chosen trip.
    if(data.season>=2){
      // Only time past the Crew gate earns automatic trips on a new run.
      const eligible=!data.newRun||career.has('crew')?dt:
        km&&data.cup?dt*Math.max(0,1-(career.gates.crew-data.explored)/km):0;
      const seconds=journeyTime(0);
      data.scout+=eligible;
      if(data.scout>=seconds){
        const n=Math.floor(data.scout/seconds);
        data.scout-=n*seconds;
        deliver(0,n,fm,true)
      }
    }
    if(data.run<0)return;
    const i=data.run;
    data.left-=dt;
    if(data.left>0)return;
    const repeat=data.tree[11],duration=journeyTime(i);
    const n=repeat?1+Math.floor(-data.left/duration):1;
    deliver(i,n,fm);
    if(repeat)data.left+=n*duration;
    else{data.left=0;data.run=-1}
  }
  function recall(){
    const {run,left}=data;
    if(run<0)return false;
    data.run=-1;data.left=0;
    if(saveChange())return true;
    data.run=run;data.left=left;return false
  }
  function collect(batch=false){
    if(!data.crate)return false;
    const {crate,haul}=data;
    if(!batch){
      if(!bankReward(()=>collect(true)))return false;
      showReward(haul,crate);return true
    }
    data.bolts+=crate;credit(haul,true);
    data.sent=data.autoBolts=data.autoPay=data.crate=data.haul=0;return true
  }
  // Each banked reward grants bolts. Publish receipts only after a durable write.
  function bankReward(apply,allowGuest=false){
    if(!loadedAt||document.hidden)return false;
    const before={...data},kits=Service.state.kits;
    for(const key of ['jobs','progress','finishes','stageProgress'])before[key]=data[key].slice();
    apply();
    if(data.bolts===before.bolts)return false;
    if(saveChange(allowGuest)){
      if(!notice.bank?.open)notice.bank={spent:0,count:0};
      notice.bank.open=false;notice.bank.at=performance.now();
      return true
    }
    Object.assign(data,before);Service.state.kits=kits;
    return false
  }
  function collectAll(){
    if(!career.stages())return false;
    const {wallet,bolts:initial}=data,kits=Service.state.kits,previous=stages.driveFactor(),priorSponsor=legacy.sponsor();
    if(!bankReward(()=>{
      for(let i=0;i<3;i++)claim(i,true);
      stages.names.forEach((_,i)=>stages.claim(i,true));
      collect(true)
    }))return false;
    const bolts=data.bolts-initial,parts=Service.state.kits-kits;
    show('+'+fmt(Math.round(data.wallet-wallet))+' CR  +'+fmt(bolts)+' bolts'+(parts?'  +'+parts+(parts===1?' kit':' kits'):''),'#ffdb93',4);
    stages.receipt(previous,priorSponsor);
    return true
  }
  const shopFull=i=>data.shop[i]>=30||i===2&&awayRate()>=1-1e-9;
  function invest(i){
    if(!career.has('shop')||!shop[i]||data.bolts<shopCost(i)||shopFull(i))return false;
    const price=shopCost(i);
    data.bolts-=price;data.shop[i]++;
    if(saveChange())return true;
    data.shop[i]--;data.bolts+=price;return false
  }
  function spendBoost(over){
    data.boost-=over;
    if(over&&!data.boost&&boostBonus!=null){
      notice.bonus='+'+fmt(boostBonus)+' CR';
      notice.bonusUntil=performance.now()+2800;
      const message='Boost bonus '+notice.bonus+', already credited';
      boostBonus=null;
      return message
    }
  }
  function boost(auto=false){
    if(!career.has('boost')||drive.pause||data.boost>0||data.charge<100)return false;
    boostBonus=auto?null:0;
    notice.launch=auto?0:duration();
    notice.bonus=undefined;
    if(!auto)$('receipt').textContent='Boost. '+dec(surge())+' times driving income for '+duration()+' seconds.';
    data.boost=duration();data.charge=0;data.progress[2]++;if(!auto&&typeof Service!=='undefined')Service.challenge('boost');save();return true
  }
  // The reader looks 34 metres ahead along the actual road. One call per
  // bend, with no penalty for letting it pass during unattended driving.
  const pace={turn:0,window:0,last:0};
  function readBend(dt){
    if(!career.has('boost')||!data.level[1]||typeof cruiseTurn!=='function')return;
    pace.window=Math.max(0,pace.window-dt);
    const bend=cruiseTurn(drive.meters);
    if(Math.abs(bend)<.012)pace.last=0;
    if(Math.abs(bend)>.038&&Math.sign(bend)!==pace.last){
      pace.last=pace.turn=Math.sign(bend);pace.window=5
    }
    // The claim can outlast the curve. Never point back into a passed turn.
    if(!pace.window||bend*pace.turn<.012)pace.turn=0
  }
  function follow(){
    if(!career.has('boost')||drive.pause||!(pace.turn||pace.window)||data.charge>=100)return false;
    // A live turn rewards a clean exit. A late tap retains the full call
    // payout. Never steer or finish an event on behalf of the player.
    const exit=pace.turn&&driving()&&!drive.burstCooldown&&!Service.event();
    pace.turn=0;pace.window=0;
    const gift=Math.ceil(rate()*((exit?8:4)+.4*data.level[1]));
    const gain=Math.min(100-data.charge,18);
    data.charge+=gain;
    credit(gift,true);
    if(exit)quickBurst();
    show((exit?'Burst  +':'+')+fmt(gift)+' CR  '+(gain<.01?'full charge':'+'+dec(gain)+'% charge'),'#ffda89',1.7);
    $('receipt').textContent=notice.text;
    save();return true
  }
  function tune(i,automatic=false){
    if(!career.tab(5)||!career.station(i))return false;
    data.station=i;data.dj=0;Radio.select(i);
    if(!automatic)Radio.choose(Radio.featured(i));
    save();return true
  }
  function pin(i,station=null){
    if(!career.tab(4)||i!==-1&&!career.scene(i))return false;
    if(station!==null&&(!career.tab(5)||!career.station(station)))return false;
    if(i===-1){
      if(!drive.auto)nextTourStop()
    }else if(i!==drive.scene)transition(i,4);
    drive.auto=i===-1;data.pin=i;
    // A postcard pairing changes the dial without restarting the song.
    if(station!==null)return tune(station,true);
    save();return true
  }
  function aimCamera(first=false){
    notice.camera={first,id:data.station*10+drive.scene,until:performance.now()+12000}
  }
  function frameShot(road,station){
    if(!career.has('photo')||!career.tab(5)&&station!==data.station)return false;
    if(career.tab(4)){
      if(!pin(road,career.tab(5)?station:null))return false
    }else if(road!==drive.scene||station!==data.station)return false;
    aimCamera();
    return true
  }
  const sweepRate=1.52,sweep=()=>.5-.5*Math.cos(drive.time*sweepRate);
  const band=(rank=data.tree[1])=>.18+.035*rank;
  // Duration of one pass through the sharp zone, in driving time.
  const focusMs=rank=>Math.round(2000*Math.asin(2*band(rank))/sweepRate);
  const perfect=()=>Math.abs(sweep()-.5)<=band();
  function snap(automatic=false){
    if(!career.has('photo')||drive.pause||pending||(!automatic&&data.shot>.01))return false;
    const scene=visible(),id=data.station*10+scene;
    // The old road can still fill the frame just after an album shortcut.
    const aim=notice.camera;
    const changing=aim&&aim.id===data.station*10+drive.scene&&scene!==drive.scene;
    if(changing||drive.weights[scene]<.8||!career.scene(scene)){if(!automatic)show('wait for the view','#efcc99',1.2);return false}
    if(notice.camera?.id===id)notice.camera=null;
    const sharp=automatic?!!data.tree[10]:perfect();
    const fresh=!data.cards[id],best=sharp&&data.cards[id]<2;
    if(!automatic){
      if(sharp)stages.advance(1)
      data.streak=sharp?Math.min(data.streak+1,5):0;data.chain=12;
      data.charge=Math.min(100,data.charge+(sharp?12:5))
    }
    const combo=automatic?1:1+.16*Math.max(0,data.streak-1);
    const amount=Math.max(1,Math.round(rate()*photoFactor()*combo*(automatic?sharp?3:2:sharp?(best?12:6):fresh?4:3)));
    data.cards[id]=Math.max(data.cards[id],sharp?2:1);data.progress[1]++;
    // A new stamp is not permission for the dash cam to replace a saved photo.
    if(!data.prints[id]||!automatic&&(fresh||best))pending={id};
    if(!automatic)data.shot=5;else data.auto=0;
    // Credit the print immediately without interrupting a live receipt or queuing a popup.
    const quiet=automatic&&performance.now()<notice.until;
    const manual=fresh&&!automatic;
    const unlock=!manual&&credit(amount,quiet);
    if(!quiet&&!unlock&&(!automatic||fresh)){
      const message=(sharp?'Perfect '+(data.streak>1&&!automatic?'x'+data.streak+' ':''):fresh?'new print ':'')+'+'+fmt(amount)+' CR';
      const goal=fresh&&data.cup<series.length&&targets()[1][2];
      const line=fresh&&setCount(data.station)===10?'set complete  +25%':message;
      const receipt=goal&&gallery()<=goal?line+'\n'+(data.cup===1?'Club':series[data.cup])+' prints '+gallery()+'/'+goal:line;
      show(receipt,sharp?'#ffda89':'#8de4e4',fresh&&!automatic?3:1.75);
      if(fresh&&!automatic){
        notice.print=id;
        $('receipt').textContent=drive.places[scene]+'. '+receipt
      }
    }
    if(manual)credit(amount);
    if(!automatic&&typeof Service!=='undefined')Service.challenge('photo');
    if(sharp&&!automatic)career.mark(1);
    save();return true
  }
  // Take the postcard from the actual composed frame while WebGL's buffer
  // is valid. The HUD is deliberately excluded from the album.
  function photograph(cam){
    if(!pending)return;
    const id=pending.id;pending=null;
    try{
      const paper=canvas(180,108),g=paper.getContext('2d');
      g.fillStyle='#14111a';g.fillRect(0,0,180,108);
      const ratio=view.width/view.height;
      // Fit a landscape album tile around the car even in tall portrait mode.
      const w=Math.max(180,108*ratio,cam?26*cam.W*cam.uni[2][3]/cam.focal:0),h=w/ratio;
      const x=Math.max(180-w,Math.min(0,90-w*(cam?.focusX??.5)));
      const y=Math.max(108-h,Math.min(0,54-h*(cam?.focusY??.56)));
      for(const src of [sky,view])g.drawImage(src,x,y,w,h)
      data.prints[id]=paper.toDataURL('image/jpeg',.79);images.set(id,paper);save()
    // The earned stamp remains available in restricted canvases.
    }catch{}
  }
  function photo(id){
    if(images.has(id))return images.get(id);
    const src=data.prints[id];if(!src)return;
    const img=new Image();images.set(id,null);
    img.onload=()=>{if(data.prints[id]===src){images.set(id,img);dirty=true}};
    img.src=src
  }
  function travel(dt,km,away=false){
    const before=Math.max(data.explored,data.passExplore);
    data.tourTime+=dt;data.km+=km;data.progress[0]+=km;career.explore(km);
    if(!away&&Math.floor(data.explored)>Math.floor(before)){
      const i=songKm.indexOf(Math.floor(data.explored));
      if(i>0)milestone('new song  •  '+Radio.tracks[i].title)
    }
    stages.advance(0,km,away||reporting())
  }
  function tick(dt,km,burstTime=0){
    if(document.hidden||drive.pause)return;
    if(notice.away?.after&&!reporting())show(...notice.away.after);
    if(notice.after&&performance.now()>=notice.until)show(...notice.after);
    const fuelKm=career.has('pit')?km:0;
    travel(dt,km);
    const rally=Rally.running();
    if(!rally)readBend(dt);
    const now=performance.now();
    if(now>fitted.until)fitted.finish=fitted.star=null;
    const road=visible(),before=grade(data.visits[road]);
    const starsWon=grade(data.visits[road]+=dt)-before;
    data.air[data.station]+=dt;
    // Compare the same setup without the route gain. Exclude Boost, fuel
    // and wear, and hold simultaneous station progress constant.
    if(starsWon&&driving()&&!rally){
      fitted.star=drive.places[road]+' star  +'+dec(starsWon*starGain())+' base CR/s';
      if(!fitted.finish)fitted.until=now+6000
    }
    const over=Math.min(dt,data.boost);
    const value=driveIncome(dt,over,false,fuelKm);
    credit(value);dispatch(dt);
    // Display only actual foreground drive credits. No bonus or second payment.
    const test=fitted.test;
    if(test&&driving()&&!rally){
      test.cr+=value;
      if((test.km+=km)>=1){
        if(career.canFollowTest()){
          // Foreground income is already banked. Keep the result clear of bend calls.
          fitted.lap={at:now,time:data.tourTime,job:data.jobs[0],cr:fmt(test.cr)};
          $('receipt').textContent='1 km complete. Earned '+fitted.lap.cr+' CR'
        }else{
          fitted.finish='1 km  •  earned '+fmt(test.cr)+' CR';
          if(!fitted.star)fitted.until=now+6000
        }
        fitted.test=null
      }
    }
    const message=spendBoost(over);
    if(message)$('receipt').textContent=message;
    // Earn four points over a full burst. Reloading cancels any unearned time.
    const bonus=Math.max(0,burstTime-over)*4/2.4;
    if(career.has('boost'))data.charge=Math.min(100,data.charge+(dt-over)*recharge()+bonus);
    if(data.tree[9]&&data.charge>=100&&!(typeof Service!=='undefined'&&Service.event(true)?.kind==='sprint'&&!Service.event(true).won))boost(true);
    data.chain=Math.max(0,data.chain-dt);if(!data.chain)data.streak=0;
    data.shot=Math.max(0,data.shot-dt);
    if(!rally&&period()&&(data.auto+=dt)>=period()&&data.shot<.1)snap(true);
    if(data.tree[7]&&(data.dj+=dt)>44){
      const onAir=dial.filter(career.station);
      tune(onAir[(onAir.indexOf(data.station)+1)%onAir.length],true)
    }
    if(data.tree[8]&&data.target>=0&&(data.service+=dt)>=3){
      data.service=0;
      // Preserve the entry fee once all other cup conditions are met.
      const {autos}=data,i=autoNext();
      if(i!==undefined){
        data.autos=[...autos.filter(j=>j!==i),i];
        if(!buy(i,true))data.autos=autos
      }
    }
    if((fitted.star||fitted.finish)&&driving()&&!rally&&now>=notice.until){
      show([fitted.star,fitted.finish].filter(Boolean).join('\n'));
      $('receipt').textContent=notice.text;
      if(fitted.star)notice.scenic=now+720;
      fitted.star=fitted.finish=null
    }
    if((saveAt+=dt)>5){saveAt=0;save()}
  }
  function snapshot(now){
    now=Math.max(now,number(state.time));
    data.builds[data.build]=data.tree.slice();
    return {...data,format:2,revision:number(state.revision)+1,time:now,paused:drive.pause,remaining:drive.remaining,timer:drive.timer,seconds:drive.time,pace:drive.pace,style:drive.style,
      repairs:typeof Service!=='undefined'?Service.state:null,music:Radio.playing,song:Radio.snapshot(),director:drive.director};
  }
  let lastWrite=null,futureFormat=false;
  // Two tabs may have read the same revision before either writer finished.
  // If another payload won that race, adopt it on resume, even on a tie.
  const diverged=(raw,other)=>lastWrite!==null&&raw!==lastWrite&&
    number(other.revision)===number(state.revision);
  function requireUpdate(report){
    if(storage||report)show('update game to save','#ffb18e');
    storage=false;return false
  }
  function persist(candidate,report=false){
    try{
      // Do not let an old background tab resurrect a retired season. Only
      // parse the (potentially large) postcard archive after another writer.
      const current=window.localStorage.getItem(key);
      if(futureFormat)return requireUpdate(report);
      if(current&&current!==lastWrite){
        let other;
        try{other=JSON.parse(current)}catch{}
        if(other?.format>2)return requireUpdate(report);
        if(other&&(diverged(current,other)||other.season>data.season||number(other.revision)>number(state.revision))){
          storage=false;show('newer save  •  reload first','#ffb18e');return false
        }
      }
      const payload=JSON.stringify(candidate);
      window.localStorage.setItem(key,payload);lastWrite=payload;storage=true;guest=false
    }catch{storage=false;if(report)show(retrySave)}
    return storage
  }
  function saveChange(allowGuest=true){
    if(guest&&allowGuest)return true;
    const next=snapshot(Date.now());
    const waiting=performance.now()<notice.until&&notice.waiting;
    if(persist(next,true)){state=next;return true}
    notice.waiting=waiting;notice.failed=true;
    $('receipt').textContent=notice.text;return false
  }
  function save(now=Date.now()){
    if(!loadedAt||document.hidden&&stamp)return;
    const candidate=snapshot(now);
    if(persist(candidate)){state=candidate;return true}
    // Resume from the actual pause and timer state, but never claim a
    // revision that failed to reach storage.
    state={...candidate,revision:state.revision};return false
  }
  // Replace only our own roadbook. A newer revision protects even a
  // season-zero restart against an older tab with a much higher cup tally.
  function adopt(next,clear=false){
    if(!persist(next))return false;
    pending=null;saveAt=loadedAt=stamp=0;pace.turn=pace.window=pace.last=0;
    drive.burst=drive.burstCooldown=drive.age=0;drive.from=null;
    if(clear){
      drive.meters=0;drive.speed=86;
      Book.reset();RallyUI.reset()
    }
    restore(next);fitCar(true);
    return true
  }
  function reset(){
    if(!loadedAt||document.hidden||Rally.running())return false;
    const s=snapshot(Date.now());
    // Retain personal preferences. No career values, old timers, photos,
    // station choice, route pins, offline backlog or workshop data carry over.
    const empty={format:2,revision:s.revision,time:s.time,season:0,won:false,
      music:s.music,song:{volume:s.song.volume},lessons:[],pace:0,style:s.style,
      paused:s.paused,director:s.director,repairs:{format:2,records:[],sound:s.repairs.sound}};
    if(!adopt(empty,true)){show('save failed  •  progress kept','#ffb18e');return false}
    show('fresh start','#ffda89');
    return true
  }
  function prestige(){
    if(!canPrestige()||document.hidden||!loadedAt)return false;
    const medals=legacy.award(),factor=legacy.comparison()[1];
    const next=season.restart(snapshot(Date.now()));
    if(!adopt(next,true)){show('save failed  •  season kept','#ffb18e');return false}
    const message=legacy.models[data.model]+'  •  +'+medals+(medals===1?' Diamond':' Diamonds');
    show(message+' ('+data.medals+' held)','#75edff',4);
    const pay=rate();
    notice.diamonds='Base '+dec(pay/legacy.bonus())+' ×'+factor+' • '+dec(pay)+' CR/s';
    $('receipt').textContent=message+'. Balance '+data.medals+' Diamonds. Starting CR per second with career bonus: '+notice.diamonds
    return true
  }
  function settle(now){
    const elapsed=Number.isFinite(state.time)&&state.time>0?Math.max(0,(now-state.time)/1000):0;
    const timer=number(state.timer,3600),remaining=number(state.remaining,timer);
    const active=state.paused?0:Math.min(elapsed,timer?remaining:Infinity,cap()*3600);
    if(timer&&!state.paused){
      drive.remaining=Math.max(0,remaining-elapsed);
      if(!drive.remaining){drive.timer=0;drive.pause=true;Radio.setPaused(true)}
    }
    if(active>0){
      const startCrate=data.crate,startHaul=data.haul;
      const startFuel=data.fuel,startWallet=data.wallet,boosted=Math.min(active,data.boost);
      // A returning driver from before wear was introduced keeps all
      // earnings from that absence. Begin the new schedule on return.
      const preWear=typeof Service!=='undefined'&&state.repairs?.format!==2;
      const km=preWear?0:active*cruiseSpeed()/(data.newRun?5400:10800);
      // Snapshot eligible FM tiers before away credits unlock any new stations.
      const fm=data.tree[7]?Math.max(...dial.filter(career.station).map(i=>radioTier[i])):radioTier[data.station];
      const income=preWear?baseRate(fm)*awayRate()*(active+boosted*(surge()-1)):driveIncome(active,boosted,true,Number.isFinite(state.fuel)&&career.has('pit')?km:0,fm);
      credit(income,true);dispatch(active,fm,km);
      if(preWear)Service.accrueKits(active);
      // Distance is awarded after payout so an absence cannot retroactively
      // raise its own CR multiplier. Pre-wear saves start at the next drive.
      else{
        travel(active,km,true);drive.distance+=km
      }
      const prints=career.mail(active);
      if(career.has('boost'))data.charge=Math.min(100,data.charge+(active-boosted)*recharge());
      const message=spendBoost(boosted);
      if(message&&active<=4)$('receipt').textContent=message;
      data.chain=Math.max(0,data.chain-active);
      if(!data.chain)data.streak=0;
      if(active>4){
        const hours=Math.floor(active/3600),minutes=Math.floor(active%3600/60);
        const duration=(hours?hours+'h ':'')+(minutes?minutes+'m':hours?'':Math.floor(active)+'s');
        const limited=elapsed>active+1;
        const reason=limited?(active>=cap()*3600?'cap':'timer'):'';
        const title=reason==='cap'?Math.floor(elapsed/3600)+'h away  •  '+hours+'h credit limit':
          duration.trim()+' credited'+(reason?' - timer':data.tree[2]?'  •  '+Math.round(awayRate()*1000)/10+'% away':'');
        const gains='+'+fmt(data.wallet-startWallet)+' CR'+(!preWear&&active>=120?'  +'+dec(km)+' km':'')+(prints?'  +'+prints+' prints':'');
        const fuel=startFuel-data.fuel>=.1||fuelFactor()<1?
          (fuelFactor()<1?'Fuel -'+Math.round(100*(1-fuelFactor()))+'%  •  Free fill at Pit':dec(startFuel-data.fuel)+' L used  •  '+rangeKm()+' km left'):'';
        show(title+'  '+gains+(fuel?'  '+fuel:''),'#ffdf95');
        const crew=data.crate>startCrate?'New crew cargo  +'+fmt(data.crate-startCrate)+' bolts  +'+fmt(data.haul-startHaul)+' CR':'';
        const cargo=()=>data.crate?fmt(data.crate)+' bolts  '+fmt(data.haul)+' CR':'',pending=cargo();
        const low=fuelFactor()<1,ms=pending||low?10000:fuel||limited?6000:4200;
        notice.until=performance.now()+ms;
        // The drive payout is historical. Crew trips may finish while it is visible.
        const arriving=data.run>=0&&data.left<=ms/1000||data.season>=2&&journeyTime(0)-data.scout<=ms/1000;
        notice.bank={spent:0,count:0,open:true,returned:true,at:performance.now()};
        notice.waiting=typeof Service!=='undefined'&&Service.state.event;
        notice.away={title,gains,fuel,crew,get pending(){return cargo()},arriving,low,ms};
        $('receipt').textContent=[title,pending?'Banked '+gains:gains,message,crew,pending&&'Crew total. '+pending,pending&&(career.hud().id==='bank'?'Review all rewards in Quests':'Collect in Crew'),fuel].filter(Boolean).join('. ')
      }
      data.shot=Math.max(0,data.shot-active)
    }
    stamp=0;save(now)
  }
  function restore(candidate){
    if(loadedAt)return;
    fitted.debit='';fitted.i=-1;fitted.star=fitted.finish=fitted.test=fitted.lap=null;
    const now=loadedAt=Date.now();
    try{
      if(!candidate)lastWrite=window.localStorage.getItem(key);
      state=candidate||JSON.parse(lastWrite)||{};
      // Never treat a newer format as one this cached build can overwrite.
      futureFormat=state.format>2
    }catch{state={};storage=false;guest=lastWrite===null}
    const arr=(key,n,cap)=>Array.from({length:n},(_,i)=>number(state[key]?.[i],cap));
    data.earned=number(state.earned);data.wallet=Math.min(data.earned,number(state.wallet));
    data.recordsBought=Radio.tracks.filter((t,i)=>songPrice(i)&&
      Array.isArray(state.recordsBought)&&state.recordsBought.includes(t.file)).map(t=>t.file);
    season.restore(state,int,number);
    data.records=arr('records',Special.tracks.length,1e6).map(Math.floor);
    // A legacy time has no gate history. Course stars may span several laps.
    data.bestGates=data.records.map((time,i)=>{
      const n=state.bestGates?.[i];
      return time&&Number.isInteger(n)&&n>=0&&n<=2?n:null
    });
    data.rallyWins=arr('rallyWins',Special.tracks.length,1e9).map(Math.floor);
    data.stars=arr('stars',Special.tracks.length,7).map(Math.floor);
    data.km=number(state.km,1e8);data.shot=number(state.shot,5);data.auto=number(state.auto,28);
    data.level=limit.map((v,i)=>int(state.level?.[i],v));
    data.paint=int(state.paint,Math.min(4,data.level[9]));data.cup=int(state.cup,series.length);
    data.fuel=Number.isFinite(state.fuel)?number(state.fuel,48):48;
    career.restore(state,int,number);
    data.cards=zeros(albumSize);data.prints={};images.clear();
    const old=state.format!==2;
    for(let i=0;i<(old?30:albumSize);i++){
      const id=old?Math.floor(i/6)*10+i%6:i;
      data.cards[id]=int(state.cards?.[i],2);
      const src=state.prints?.[i];
      if(typeof src==='string'&&src.length<90000&&src.startsWith('data:image/'))data.prints[id]=src
    }
    data.visits=arr('visits',10,1e11);data.air=arr('air',stations.length,1e11);
    data.progress=arr('progress',3,1e10);data.jobs=arr('jobs',3,1e8).map(Math.floor);
    career.explore(number(state.explored??data.km));
    data.shop=arr('shop',4,30).map(Math.floor);
    for(const k of ['bolts','trips','crate','haul'])data[k]=int(state[k]);
    data.seenBolts=state.seenBolts===true||data.jobs.some(Boolean)||data.records.some(Boolean);
    data.autoBolts=int(state.autoBolts,data.crate);
    data.autoPay=data.autoBolts?int(state.autoPay,data.haul):0;
    data.sent=int(state.sent,3);
    data.run=runs[state.run]&&Number.isInteger(state.run)?state.run:-1;
    data.left=number(state.left,3600);data.dj=number(state.dj,44);data.service=0;
    data.charge=number(state.charge,100);data.boost=number(state.boost,24);
    data.streak=int(state.streak,5);data.chain=number(state.chain,12);
    // Retain the historical slots on disk. Only the previously active
    // allocation participates in gameplay for the rest of this season.
    data.build=int(state.build,2);
    data.builds=[0,1,2].map(k=>{
      const values=caps.map((cap,i)=>int(state.builds?.[k]?.[i],cap));
      for(let j=3;j<12;j++)if(!values[j-3])values[j]=0;
      return values.reduce((a,b)=>a+b,0)<=skillTotal()?values:zeros(12)
    });
    data.tree=data.builds[data.build].slice();
    const list=Array.isArray(state.autos)?state.autos:[state.target];
    data.autos=[...new Set(list)].filter(i=>Number.isInteger(i)&&career.part(i)&&data.level[i]<limit[i]).slice(0,data.tree[8]);
    data.autoKnown=state.autoKnown===true||!!data.autos.length;
    drive.distance=518.7+data.km;drive.time=number(state.seconds,1e10);
    drive.portal=null;drive.pace=int(state.pace,2);drive.pause=state.paused===true;
    if(Number.isFinite(state.style)&&!reduce)drive.style=int(state.style,2);
    drive.timer=number(state.timer,3600);drive.remaining=number(state.remaining,drive.timer);
    if(typeof state.director==='boolean'&&!reduce)drive.director=state.director;
    if(typeof Service!=='undefined'){
      const repairs=state.repairs;
      // v1.8 generated wear immediately, including after a complete wipe.
      // Keep started jobs and earned experience. Discard unattended faults
      // before the workshop is earned.
      if(repairs&&state.full===undefined&&!career.has('pit')&&Array.isArray(repairs.records)){
        repairs.records=repairs.records.map(r=>r&&(r.step||r.bits||r.paid)?r:null);
        repairs.next=15;repairs.event=null
      }
      Service.load(repairs,state.yard)
    }
    data.station=Number.isInteger(state.station)&&career.station(state.station)?state.station:0;
    Radio.select(data.station);
    if(!career.has('camera')&&(drive.cam||look.zoom!==1||film.hold))nextCamera(0);
    Radio.restorePlayback(state.music!==false,drive.pause||document.hidden,state.song);
    drive.auto=true;data.pin=-1;drive.scene=0;
    if(Number.isInteger(state.pin)&&career.scene(state.pin)){
      drive.auto=false;data.pin=drive.scene=state.pin
    }
    drive.speed=cruiseSpeed();
    drive.weights=drive.places.map((_,i)=>+(i===drive.scene));
    Guide.restore(state);
    notice.bank=null;notice.camera=null;boostBonus=null;notice.launch=0;notice.bonus=undefined;
    if(!candidate)settle(now)
  }
  function leave(){
    if(stamp||!loadedAt)return;
    const now=Date.now();save(now);stamp=now
  }
  function back(){
    if(!stamp)return;
    let raw,other;
    try{raw=window.localStorage.getItem(key);other=JSON.parse(raw)}catch{}
    if(other&&(diverged(raw,other)||number(other.season)>data.season||number(other.revision)>number(state.revision)||number(other.time)>number(state.time))){
      if(Rally.running())Rally.retire(false);
      loadedAt=stamp=saveAt=0;pending=null;drive.from=null;drive.age=0;
      drive.burst=drive.burstCooldown=pace.turn=pace.window=pace.last=0;
      restore();fitCar(true);
      // A review opened against another season is no longer valid.
      Book.reset();RallyUI.reset();switchMenu('home')
    }else settle(Date.now());
    if(typeof updateMenu==='function')updateMenu()
  }
  window.addEventListener('pagehide',leave);window.addEventListener('pageshow',back);
  document.addEventListener('visibilitychange',()=>document.hidden?leave():back());
  return {data,capacity,reserve,consumption,rangeKm,fuelFactor,canRefuel,refuel,cruiseSpeed,speedStep,ownsSong,songKm,songPrice,buySong,career,motor,torque,stations,frequencies,dial,radioTier,albumSize,upgrades,steps,musicAt,routeAt,notice,show,next,cost,can,ready,rate,fmt,dec,litres,credit,install,commitFit,credits:()=>fmt(data.wallet),
    tier,reporting,gallery,stars,setCount,fullSets,maxLevel:i=>limit[i],autoPeriod:period,save,restore,buy,pin,tune,aimCamera,frameShot,snap,visible,photo,photograph,sweep,perfect,tick,get stored(){return storage},
    parts,fitted,gain,payback,rankTint,nextFit,tints,grades,tierFor,paints,at,limit,actions,tasks,runs,bolts,rewards,shop,skills,caps,grade,mastery,rank,skillTotal,spare,veteran,veteranPercent,availablePoints,needed,jobsDone,skillCapacity,rankProgress,cap,awayRate,reserveFull,reserveBlocked,duration,surge,recharge,photoFactor,payout,
    retime,journeyTime,shopCost,shopFull,goal,claimable,reward,quoteAll,baseRate,starGain,paint,autoNext,mechanic,train,claim,send,dispatch,recall,collect,collectAll,bankReward,invest,boost,band,focusMs,pace,follow,series,targets,eligible,promote,stages,legacy,canPrestige,requiredCups,prestige,reset}
})();
