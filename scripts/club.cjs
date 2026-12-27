'use strict';
// Run with node scripts/club.cjs. Use the same disposable post-Recon save
// for every choice. Active drivers check the road once per simulated second.
const assert=require('node:assert/strict');
const {game}=require('../tests/fixtures/game.cjs');

function drive(wallet,choice){
  const g=game({data:{cup:1,km:24,explored:12,earned:Math.max(wallet,3000),
    wallet,bolts:3,trips:1,cards:[1,1],level:[1],jobs:[2]}});
  const t=g.Trip;
  if(choice==='Torque')assert(t.train(0));
  if(choice==='Engine')for(let i=0;i<4;i++)assert(t.buy(0));
  if(choice==='Tune-up'||choice==='Active'){
    const offer=t.career.pack();
    if(offer)assert(t.career.fitPack(offer));
  }
  const spent=wallet-t.data.wallet;
  let seconds=0,calls=0,boosts=0;
  while(!t.eligible()&&seconds<10000){
    g.play(1,10);
    seconds++;
    if(choice==='Active'){
      if(t.boost())boosts++;
      else if(t.follow())calls++;
    }
  }
  assert(t.eligible());
  return {wallet,choice,spent,seconds,calls,boosts};
}

console.table([1650,19960].flatMap(wallet=>
  ['Save','Torque','Engine','Tune-up','Active'].map(choice=>drive(wallet,choice))));
