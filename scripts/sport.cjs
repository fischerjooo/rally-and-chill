'use strict';
// Compare continuing with the actual immediate retirement quote. Give both
// branches Touring, four prints and one trip. The CR, bolts and driving are real
// simulation steps. Manual photographs are attempted at five-second intervals.
const {game}=require('../tests/fixtures/game.cjs');
for(const profile of ['active','cruise','visits']){
  for(const cut of [0,1]){
    let g=game({data:{cup:3,passKm:0,passExplore:0,full:false,won:false,cut,km:55,explored:55,
      wallet:20000,earned:150000,level:[16,10,1,0,6,6],jobs:[6],bolts:5,trips:1,cards:[1,1,1,1],practiceSeen:true}});
    const now=g.Trip.legacy.award(),step=profile==='visits'?600:1,met={};
    for(let n=0;n<=43200;n+=step){
      const t=g.Trip,d=t.data;
      if(t.fuelFactor()<1)t.refuel();
      if(d.crate)t.collect();
      if(d.run===-1){if(d.trips<2||d.bolts<9)t.send(0)}
      for(let j=0;j<3;j++)if(t.claimable(j))t.claim(j);
      if(profile==='active'){
        t.boost();
        if(n%5===0)t.snap()
      }
      for(const [key,have,need] of t.targets())if(have>=need)met[key]??=n;
      if(t.eligible()||n===43200){
        const promoted=t.promote();
        console.log(JSON.stringify({profile,cut,met,n,promoted,now,after:t.legacy.award(),prints:t.gallery()}));
        break
      }
      if(step===600){t.save();g=g.reload(step)}
      else g.play(1,2)
    }
  }
}
