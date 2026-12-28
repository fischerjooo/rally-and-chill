'use strict';
// Run with node scripts/funding.cjs against either revision. Start after the
// collectible requirements, with current distance gates and no retired plates.
// Times are seconds from this state, observed on the road or at the next visit.
const {game}=require('../tests/fixtures/game.cjs');

function raceSecond(g){
  const r=g.Rally,road=g.Special;
  for(let j=0;j<10;j++){
    if(r.running()){
      const s=r.state,x=s.distance,l=s.speed*.55;
      const error=road.line(s.i,x+l)-road.line(s.i,x)-road.slope(s.i,x)*l-s.x-s.heading*l;
      r.control.turn=Math.abs(error)>.55?Math.sign(error):0
    }
    g.play(.1,10)
  }
}

const visit=process.argv.includes('--ten-minute')?600:300;
function simulate(cup,profile,fit){
  const touring=cup===2;
  let g=game({data:{
    cup,passKm:0,passExplore:0,oldPlate:0,won:false,full:false,
    km:touring?24:13,explored:touring?24:12,earned:touring?22000:2000,
    wallet:900,bolts:touring?6:3,trips:1,cards:touring?[1,1,1,1]:[1,1],
    level:touring?[4,1]:[1],jobs:[2],records:touring?[47000]:[],practiceSeen:true
  }});
  const price=g.Trip.targets()[4][2],log=[];
  let n=0,ready=0,races=0;
  while(n<86400){
    const {Trip:t,Rally:r}=g,d=t.data;
    if(!r.running()){
      if(d.wallet>=price&&!ready)ready=n;
      // Optional upper bound. Complete one pending test instantly at funding,
      // without simulating human input time or a perfect bonus.
      if(process.argv.includes('--repair')&&ready&&!t.eligible()&&!d.cut&&g.Service.pending()){
        const service=g.Service;
        service.select(service.recommend());
        while(service.task())if(!service.act(service.targets()[0]))throw Error('Repair stalled');
        if(!service.test())throw Error('Repair failed')
      }
      if(t.eligible())return {cup,profile,fit,ready,n,km:+d.km.toFixed(1),bolts:d.bolts,races,log};
      if(t.fuelFactor()<1)t.refuel();
      if(profile==='active'){
        t.boost();
        for(let j=0;j<3;j++)if(t.claimable(j))t.claim(j)
      }
      // Model an attentive driver checking available builds every 5 seconds.
      // Only buy before funding if the expected saving exceeds the cost.
      if(!ready&&fit&&n%5===0){
        const o=t.career.pack(),rate=t.rate();
        if(o&&o.price<(price-d.wallet)*(o.ratio-1)&&t.career.fitPack(o))
          log.push([n,o.price,Math.round(rate*10)/10,Math.round(t.rate()*10)/10])
      }
      if(profile==='rally'&&races<3&&n>=races*300&&r.start(0,true))races++
    }
    if(profile==='away'){
      t.save();g=g.reload(visit);n+=visit
    }else{
      if(r.running())raceSecond(g);
      else g.play(1,2);
      n++
    }
  }
  throw Error('Funding stalled: '+cup+' '+profile)
}

for(const cup of [1,2])for(const profile of ['coast','active','away','rally']){
  if(profile==='rally'&&cup===1)continue;
  for(const fit of [false,true])console.log(JSON.stringify(simulate(cup,profile,fit)))
}
