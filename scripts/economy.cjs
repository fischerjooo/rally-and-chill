'use strict';
// Run from the repository with node scripts/economy.cjs > economy.json.
// One second of foreground play per tick. The opening hour follows the
// existing playtest policies. Later windows use the real save / reload path.
// This is a deterministic stress comparison, not a forecast of retention.
const assert = require('node:assert/strict');
const {game} = require('../tests/fixtures/game.cjs');
const {decide,snapshot} = require('./playtest.cjs');
const H = 3600, D = H*24;
const checkpoints = [10,30,60,300,900,1800,H,4*H,12*H,D,3*D,7*D,30*D];
const round = x => Math.round(x*100)/100;

function measure(tab) {
  const t = tab.Trip, d = t.data;
  const cruiseRate = t.rate()/(d.boost>0?t.surge():1);
  const parts = t.upgrades.flatMap((name,i) => {
    if (!t.career.part(i) || d.level[i]>=t.maxLevel(i)) return [];
    const gain = t.gain(i)/(d.boost>0?t.surge():1);
    // Direct passive drive income only. Photos, speed and other
    // benefits do not count as zero-return investment opportunities.
    return gain>0 ? [{name,cost:t.cost(i),gain:round(gain),seconds:round(t.cost(i)/gain)}] : [];
  }).sort((a,b) => a.seconds-b.seconds);
  return {...snapshot(tab), career:round(t.legacy.careerFactor(d.season)),cruiseRate:round(cruiseRate), awayPercent:Math.round(t.awayRate()*100),
    capHours:t.cap(), goal:t.career.goal().id, nextDirectROI:parts[0]??null,
    fitLevels:d.level.reduce((a,b)=>a+b,0), finished:t.career.done()};
}

function simulate(profile,policy='stay') {
  const target={replay:0,short:.2,middle:1.6,first:1,second:2,medals:3,stay:Infinity}[policy];
  const active = profile==='active', idle = profile==='unattended';
  const player = {active,pit:null,nextPit:15,nextPhoto:15};
  const every = active?4*H:12*H;
  let tab = game(), elapsed = 0, screen = 0, firstFinish = null;
  let lastPurchase = 0, openingMaxGap = 0;
  const stops = [], snapshots = {}, actions = {}, first = {}, ascensions = [], purchases = [];
  function play(seconds) {
    for(let i=1;i<=seconds;i++) {
      tab.play(1,1);
      elapsed++; screen++;
      if(!idle && (elapsed<=H ? elapsed%3===0 && (active||elapsed%300>=255)
                               : i%(active?3:6)===0)) {
        const d = tab.Trip.data;
        // Only change decisions after the World Tour title. Never auto-reset the game.
        if(d.season===3&&d.cup===8){
          while(stops.length<tab.Trip.legacy.step())stops.push(elapsed)
        }
        const retire=d.won&&d.cup===8&&tab.Trip.legacy.tier()>=(policy==='record'?(d.tourBest?0:2):target);
        player.ascend = elapsed>H && (d.season<3||retire);
        const action = decide(tab, player, elapsed);
        if(action) {
          actions[action] = (actions[action]||0)+1;
          first[action] ??= elapsed;
          if(action==='buy' && elapsed<=H) {
            openingMaxGap=Math.max(openingMaxGap,elapsed-lastPurchase);
            lastPurchase=elapsed;
            const fit=tab.Trip.fitted;
            if(purchases.length<10) purchases.push({at:elapsed,name:tab.Trip.upgrades[fit.i],
              level:fit.level,cost:tab.Trip.cost(fit.i,fit.level-1)});
          }
          if(action==='reset') ascensions.push(elapsed);
          if(tab.Trip.career.done()) firstFinish ??= elapsed;
        }
      }
      if(checkpoints.includes(elapsed))snapshots[elapsed]=measure(tab);
    }
    assert(tab.Trip.save());
  }
  play(H);
  openingMaxGap=Math.max(openingMaxGap,H-lastPurchase);
  function returning(at) {
    // Use an independent saved copy. Viewing an intermediate checkpoint
    // must not refresh the offline cap or collect a second time.
    const save = tab.saved();
    const seen = game({data:save,now:save.time+(at-elapsed)*1000});
    const reopened=seen.reload();
    assert.deepEqual(measure(reopened),measure(seen),'Duplicate payout or changed progress');
    return reopened;
  }
  if(idle) {
    for(const at of checkpoints.filter(n=>n>H)) snapshots[at]=measure(returning(at));
  } else {
    for(let at=every;at<=30*D;at+=every) {
      // Observe each return immediately before any purchases.
      for(const point of checkpoints) {
        if(point>elapsed && point<at)snapshots[point]=measure(returning(point));
      }
      tab=returning(at);
      elapsed=at;
      player.review=false;
      if(checkpoints.includes(at))snapshots[at]=measure(tab);
      if(at<30*D)play(240);
    }
  }
  assert.equal(Object.keys(snapshots).length,checkpoints.length);
  return {stops,snapshots,actions,first,ascensions,firstFinish,screen,purchases,openingMaxGap};
}

// Separate one-hour sensitivity test. Accept a proposed team order at
// normal prices. Review and confirmation consume two decision slots.
function suggestedOrders() {
  const player={active:false,pit:null,nextPit:15,nextPhoto:15};
  const tab=game(), t=tab.Trip;
  let packs=0,levels=0,quote=null;
  for(let second=1;second<=H;second++){
    tab.play(1,1);
    if(second%3!==0||second%300<255)continue;
    if(quote){
      if(t.career.fitPack(quote)){packs++;levels+=quote.count}
      quote=null;
    }else if(t.career.goal().id==='build')quote=t.career.pack();
    else decide(tab,player,second);
  }
  return {packs,levels,...measure(tab)};
}

// Each scenario builds hundreds of disposable VM contexts. Release them
// between strategies even on hosts with a small default Node heap.
if(process.argv[2]==='--compare'){
  const {execFileSync}=require('node:child_process');
  for(const profile of ['active','occasional']){
    for(const policy of ['replay','short','first','middle','second','medals','record','stay']){
      execFileSync(process.execPath,[__filename,'--scenario',profile,policy],{stdio:'inherit'})
    }
  }
  process.exit(0)
}
if(process.argv[2]==='--scenario'){
  const [profile,policy]=process.argv.slice(3);
  const run=simulate(profile,policy);
  const report=days=>{
    const {resets,career,medals,perks,earned}=run.snapshots[days*D];
    return {resets,career,medals,perks,earned}
  };
  console.log(JSON.stringify({profile,policy,firstFinish:run.firstFinish,stops:run.stops,firstRetirement:run.ascensions[3],week:report(7),month:report(30)}))
  process.exit(0)
}
if(process.argv.includes('--seasons')){
  for(const policy of ['stay','replay','medals']){
    const r=simulate('active',policy);
    console.log(JSON.stringify({policy,first:r.firstFinish,retirements:r.ascensions.length,week:r.snapshots[7*D],month:r.snapshots[30*D]}))
  }
  process.exit(0)
}
const runs=Object.fromEntries(['active','occasional','unattended'].map(p=>[p,simulate(p)]));
console.log(JSON.stringify({checkpoints,runs,orders:suggestedOrders()},null,2));
