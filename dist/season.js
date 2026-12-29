'use strict';
// Career progress lives in the same save as the car. Never award anything
// for opening a panel or for looking at a New Game+ preview.
function createSeason(d,saveChange) {
  const models = ['Works','Club Hatch','Alpine Raid','Evo GT','Proto'];
  const traits = ['+15% drive CR in NG+','+50% photo CR','+20% away rate','+0.8x boost','+25% payouts'];
  const perks = ['power','endurance','pit crew'];
  const limits = [20,8,10];
  const requiredCups = () => d.season<3||d.early?3+d.season:8;
  const canPrestige = () => d.cup>=requiredCups();
  const unlocked = () => Math.min(d.season,models.length-1);
  const stageCount = () => d.finishes.reduce((n,x)=>n+x,0);
  const extra = (count=stageCount()) => Math.min(3,Math.floor(count/3));
  // Existing three-stage sets double as run-only champion tuning.
  // Derive from banked finishes so reload, rollback and reset agree.
  const champion=()=>d.season>=3&&d.cup===8;
  const driveFactor=count=>champion()?1+extra(count)/10:1;
  const nextSet=()=>champion()&&extra()<3?driveFactor(stageCount()+3).toFixed(1)+'× drive CR':'';
  // After unlocking World Tour, rotate a bonus stage each season. The
  // finish counters are already saved and are cleared on retirement.
  const featured = () => d.season<3 ? -1 : [2,0,1,3][(d.season-3)%4];
  const sponsor = () => featured()>=0 && d.finishes[featured()]>=2 ? 2 : 0;
  // Count spending too. Only the existing retirement transaction pays it.
  const targets=[250e9,2.5e12,25e12];
  const tourBonus=()=>Math.floor(step()/5);
  const nextTour=()=>targets[tourBonus()];
  // Each leg ends at the original Diamond threshold. Intermediate
  // stops interpolate only the permanent income component.
  const stops=[2e9,12e9,45e9,120e9,targets[0],
    500e9,1e12,1.5e12,2e12,targets[1],
    5e12,10e12,15e12,20e12,targets[2]];
  const step=()=>champion()?stops.findLastIndex(n=>d.tourCR>=n)+1:0;
  // Between the first record and the Diamond chase, retire with
  // progress in fifths of a stop. No floating-point boundary tests.
  function segment(){
    const i=step(),start=stops[i-1]||0,n=i>0&&i<4?5:1;
    const span=(stops[i]-start)/n;
    const earned=n===1?0:Math.floor((d.tourCR-start)/span);
    return {level:(5*i+earned)/25,end:start+(earned+1)*span,span,n}
  }
  const tier=()=>segment().level;
  function pace(){
    if(!champion()||!nextStop())return;
    const {end,span}=segment(),left=end-d.tourCR;
    const [,now,quote]=comparison();
    return {part:1-left/span,left:Math.ceil(left),now,quote}
  }
  const nextTier=()=>Math.min(3,(step()+1)/5);
  const nextStop=()=>stops[step()];
  const fraction=()=>{
    const i=step(),start=stops[i-1]||0;
    return i===stops.length?1:(d.tourCR-start)/(stops[i]-start)
  };
  const prizes=()=>[['Cups',1+d.cup-requiredCups()],['Stages',extra()],['Sponsor',sponsor()],['Earnings',tourBonus()],['Legend',d.cup===8?2:0]].filter(row=>row[1]>0);
  const award = () => canPrestige() ? prizes().reduce((sum,row)=>sum+row[1],0) : 0;
  // Retired plates sponsor the next car. Flat base pay stops growing at
  // the first twelve trophies (3 + 4 + 5), before World Tour.
  const support=(cups=d.trophies)=>4*Math.min(12,cups);
  // Only the best tier of a run counts. First-time growth telescopes:
  // earning the three records separately gives the same record bonus as
  // reaching the last one directly. Neither advances the car unlock index.
  const depth=tier=>tier<=1?tier:tier<=2?1+2*(tier-1):3+6*(tier-2);
  const rounded=n=>Math.round(n*25)/25;
  const growth=tier=>rounded(d.tourGrowth+depth(tier)+4*Math.max(0,depth(tier)-depth(d.tourBest)));
  const careerFactor = (season,power=d.perks[0],growth=d.tourGrowth) => 1+.35*Math.sqrt(season+growth)+.15*power;
  const forecast=(level=tier())=>careerFactor(d.season+1,d.perks[0],growth(level));
  // Price each outcome at the same precision before and after crossing it.
  function comparison(){
    const current=careerFactor(d.season);
    function quote(i){
      const value=forecast(i/25);
      let gap=value-current;
      if(champion()){
        if(i>0)gap=Math.min(gap,value-forecast((i-(i>5&&i<=20?1:5))/25));
        if(i<75)gap=Math.min(gap,forecast((i+(i>=5&&i<20?1:5))/25)-value)
      }
      const digits=gap>0?Math.min(12,Math.max(2,Math.ceil(-Math.log10(gap)))):2;
      return [current.toFixed(digits),value.toFixed(digits)]
    }
    const {level,n}=segment(),i=Math.round(level*25),now=quote(i);
    return [...now,champion()&&nextStop()?quote(i+5/n)[1]:now[1]]
  }
  const bonus = power => careerFactor(d.season,power)*(d.season&&d.model===0?1.15:1);
  const cost = i => 1+Math.floor(d.perks[i]/3);
  const affordable=()=>perks.findIndex((_,i)=>d.perks[i]<limits[i]&&cost(i)<=d.medals);
  function effect(i) {
    const level=d.perks[i],pct=n=>Math.round(n*10000)/100;
    if(level>=limits[i])return 'Max level';
    if(i===0)return 'Drive +'+pct(bonus(level+1)/bonus()-1)+'%';
    if(i===2)return 'Trips -'+pct(1-Trip.journeyTime(0,level+1)/Trip.journeyTime(0))+'%';
    if(Trip.reserveFull())return '24h 100% cap';
    const hours=Trip.cap()<24?'+1h':'',points=pct(Math.min(.04,1-Trip.awayRate()));
    return (hours+(points?' +'+points+' pt':'')).trim()
  }
  // Compare like-for-like. Use a full Recon as the shared reference.
  function outlook(i,offset){
    const rank=d.perks[i];
    if(!i||rank>=limits[i]||i===1&&Trip.reserveFull())return effect(i);
    const value=n=>i===1?Math.round(Trip.awayRate(n)*1000)/10+'% '+Trip.cap(n)+'h':
      Math.round(Trip.journeyTime(0,n)*100)/100+'s';
    if(offset!==undefined)return (i===1?'Away ':'Recon ')+value(rank+offset);
    return (i===1?'Away CR ':'Recon ')+value(rank)+' > '+value(rank+1)
  }
  function train(i) {
    if (!Number.isInteger(i)||!perks[i]||d.perks[i]>=limits[i]||d.medals<cost(i)) return false;
    const price=cost(i),{left,run}=d,previous=run>=0&&Trip.journeyTime(run);
    d.medals-=price;
    d.perks[i]++;
    if(i===2)Trip.retime(previous);
    if(Trip.save())return true;
    d.left=left;
    d.perks[i]--;
    d.medals+=price;
    Trip.show('save failed  •  Diamonds kept','#ffb18e');
    return false;
  }
  function select(i) {
    if (!Number.isInteger(i)||i<0||i>unlocked()||i===d.model) return false;
    const previous=d.model;
    d.model=i;
    if(!Trip.save()){
      d.model=previous;
      Trip.show('save failed  •  car kept','#ffb18e');
      return false;
    }
    fitCar(true);
    Trip.show(models[i]+'  •  '+traits[i]);
    return true;
  }
  const names = ['long road','golden hour','pace setter','service park'];
  const tasks = ['drive km','perfect shots','win events or paid Rally','finish repairs'];
  const goal = i => [4,5,2,2][i]+Math.min(4,Math.floor(d.finishes[i]/2))*(i<2?1:.5);
  const target = i => Math.ceil(goal(i));
  const ready = (i=d.stage) => Trip.career.stages()&&d.stageProgress[i]>=target(i);
  const multiplier = () => d.season>=3?2:1;
  const reward = (i,rate=Trip.baseRate()) => multiplier()*Math.ceil(rate*[55,30,85,65][i]*Trip.payout());
  const bolts = () => [3,2,5,4].map(n=>n*multiplier());
  const training=()=>nextSet()&&!tourBonus()&&fraction()<.95;
  // One optional sponsor. Two clears, each with its own banked progress.
  function offer(){
    const i=featured();
    if(!champion()||extra()<3||sponsor()||i!==d.stage&&(tourBonus()||pace().part>=.9))return;
    const done=d.finishes[i],n=d.stageProgress[i],need=target(i);
    // The target grows only after two clears, when this offer ends.
    const unit=['km','perfect shots','wins','repairs'][i];
    const left=Math.ceil(((2-done)*need-n)*10)/10;
    const title=i?unit+' '+n+'/'+need:'Drive '+Math.ceil((need-n)*10)/10+' km';
    return {title,left:left+' '+(left===1&&i?unit.slice(0,-1):unit),done,ratio:(done+n/need)/2,prize:award()+2}
  }
  function choose(i) {
    if (!Trip.career.stages()||!Number.isInteger(i)||!names[i]) return false;
    const old=d.stage;
    d.stage=i;
    if(saveChange())return true;
    d.stage=old;
    return false;
  }
  // One live contract. Changing focus banks partial work. No deadline.
  function advance(i,amount=1,quiet=false) {
    if (!Trip.career.stages()||i!==d.stage||ready(i)||!Number.isFinite(amount)||amount<=0) return;
    d.stageProgress[i]=Math.min(target(i),d.stageProgress[i]+amount);
    if (!quiet&&ready(i)) Trip.show(champion()?'Stage ready  •  Open Quests':'Stage ready  •  Collect in Tasks','#ffda89');
  }
  function receipt(previous,priorSponsor){
    const gain=driveFactor()>previous;
    if(gain)Trip.notice.training=driveFactor().toFixed(1)+'× drive CR active';
    if(!gain&&champion()&&sponsor()>priorSponsor)Trip.notice.training='Sponsor +2 on reset';
    $('receipt').textContent=Trip.notice.text+(Trip.notice.training?'. '+Trip.notice.training+'. '+award()+' Diamonds total on ascension':'')
  }
  function claim(i=d.stage,batch=false) {
    if (!ready(i)) return false;
    const pay=reward(i),previous=driveFactor(),priorSponsor=sponsor();
    if(!batch){
      if(!Trip.bankReward(()=>claim(i,true)))return false;
      Trip.show('+'+Trip.fmt(pay)+' CR  +'+bolts()[i]+' bolts  +1 kit','#ffda89');
      receipt(previous,priorSponsor);
      return true;
    }
    d.stageProgress[i]=0;d.finishes[i]++;d.bolts+=bolts()[i];
    Service.state.kits++;
    Trip.credit(pay,true);
    return true;
  }
  function restore(s,int,num) {
    d.season=int(s.season,1e6);
    // The marker is written only by a confirmed ascension. Do not apply
    // new route gates retroactively to a career already under way.
    d.newRun=d.season>0&&s.newRun===true;
    d.pastCR=num(s.pastCR);
    d.model=int(s.model,unlocked());
    // Read the stored balance, never reconstruct it from seasons or past spending.
    d.tourBest=d.season?rounded(num(s.tourBest,3)):0;
    d.tourGrowth=d.season?rounded(num(s.tourGrowth,Number.MAX_SAFE_INTEGER)):0;
    d.medals=d.season?int(s.medals,Number.MAX_SAFE_INTEGER):0;
    d.perks=limits.map((limit,i)=>d.season?int(s.perks?.[i],limit):0);
    d.trophies=int(s.trophies,d.season*8);
    d.best=num(s.best);
    d.tourTime=num(s.tourTime??s.seconds);
    d.tourCR=Math.min(d.earned,num(s.tourCR??d.earned));
    d.stage=int(s.stage,names.length-1);
    d.finishes=names.map((_,i)=>int(s.finishes?.[i],1e8));
    d.stageProgress=names.map((_,i)=>num(s.stageProgress?.[i],target(i)));
  }
  // The on-disk medals key is the Diamond wallet (1:1). No duplicate
  // balance. Whitelist purchases, historical records and preferences.
  function restart(s) {
    const season=d.season+1;
    return {
      format:2,revision:s.revision,time:s.time,season,newRun:true,
      model:Math.min(models.length-1,season),tourBest:Math.max(d.tourBest,tier()),tourGrowth:growth(tier()),medals:d.medals+award(),perks:d.perks,
      trophies:d.trophies+d.cup,elapsed:d.elapsed+d.tourTime,finishTime:d.finishTime,won:d.won,
      best:d.best?Math.min(d.best,d.tourTime):d.tourTime,pastCR:d.pastCR+d.earned,
      records:d.records,bestGates:d.bestGates,rallyWins:d.rallyWins,stars:d.stars,recordsBought:s.recordsBought,prints:s.prints,
      full:false,passExplore:0,lessons:['plus','ascend'],music:s.music,song:{volume:s.song.volume},
      style:s.style,director:s.director,paused:s.paused,
      repairs:{format:2,records:[],sound:s.repairs.sound}
    }
  }
  return {
    restore,restart,requiredCups,canPrestige,
    legacy:{models,traits,perks,affordable,effect,outlook,limits,train,cost,bonus,comparison,careerFactor,forecast,select,unlocked,support,award,prizes,extra,featured,sponsor,nextTour,tourBonus,step,tier,nextTier,nextStop,fraction,pace},
    stages:{offer,receipt,training,driveFactor,nextSet,names,tasks,target,ready,pending:()=>ready()?d.stage:names.findIndex((_,i)=>ready(i)),get bolts(){return bolts()},reward,choose,advance,claim,count:stageCount}
  };
}
