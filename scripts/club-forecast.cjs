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
