'use strict';
// Reproduce S141 from the same returning save, without editing live state.
// Passive is foreground cruising, not an offline earnings calculation.
const assert=require('node:assert/strict');
const {game}=require('../tests/fixtures/game.cjs');
const initial={cup:1,km:24,explored:12,earned:3000,wallet:1650,bolts:3,trips:1,cards:[1,1],level:[1],jobs:[2]};
const rows=[];
for(const active of [false,true])for(const path of ['save','Torque','tune','both']){
  const g=game({data:initial}),t=g.Trip,d=t.data;
  if(path==='Torque'||path==='both')assert(t.train(0));
  if(path==='tune'||path==='both')assert(t.career.fitPack(t.career.pack()));
  const gap=t.targets()[4][2]-d.wallet,steadySeconds=Math.ceil(gap/t.rate());
  let seconds=0,boosts=0,tasks=0;
  while(!t.eligible()&&seconds<12000){
    if(active&&seconds%30===0){
      if(t.boost())boosts++;
      for(let i=0;i<3;i++)if(t.claimable(i)&&t.claim(i))tasks++
    }
    g.play(1,2);seconds++
  }
  assert(t.eligible());
  rows.push({active,path,steadySeconds,seconds,boosts,tasks})
}
console.table(rows);

// S156. Start just after Recon. Active drivers check tasks and Boost
// every ten seconds. Away drivers return every ten minutes and never claim.
const funding=[];
for(const mode of ['idle','active','away'])for(const path of ['save','first','staged','staged + Torque']){
  let g=game({data:{...initial,km:13,earned:2000,wallet:900}}),seconds=0;
  const orders=[];
  if(path==='staged + Torque')assert(g.Trip.train(0));
  while(!g.Trip.eligible()&&seconds<86400){
    const t=g.Trip,offer=t.career.pack();
    if(offer&&path!=='save'&&(!orders.length||path!=='first')){
      assert(t.career.fitPack(offer));
      orders.push(offer.price)
    }
    if(mode==='active'){
      t.boost();
      for(let j=0;j<3;j++)if(t.claimable(j))assert(t.claim(j))
    }
    if(mode==='away'){
      t.save();g=g.reload(600);seconds+=600
    }else{
      g.play(10,2);seconds+=10
    }
  }
  assert(g.Trip.eligible());
  funding.push({mode,path,seconds,orders:orders.join(', ')})
}
console.table(funding);
