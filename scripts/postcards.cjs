'use strict';
// Start each Sporting or Pro attempt with only distance and prints missing.
// Compare uninterrupted driving and visits at 10-minute intervals. A guided
// visit spends up to six of those seconds going to a recommended new view.
const {game}=require('../tests/fixtures/game.cjs');
for(const cup of [3,4])for(const profile of ['drive','away','visit']){
  let g=game({data:{cup,passKm:0,passExplore:0,won:false,full:true,oldPlate:0,km:cup===3?55:100,
    explored:86,earned:2500000,wallet:1500000,bolts:20,trips:4,cards:Array(cup===3?4:8).fill(1),
    level:[16,10,1,0,6,6],jobs:[6],practiceSeen:true}});
  let prints,km,shots=0;
  for(let n=0;n<=43200;){
    const t=g.Trip,d=t.data,c=t.career;
    if(t.gallery()>=t.targets()[1][2])prints??=n;
    if(d.km>=c.distance(cup))km??=n;
    if(t.eligible()||n===43200){
      console.log({cup,profile,prints,km,eligible:t.eligible()?n:null,shots});break
    }
    if(profile==='drive'){g.play(1,2);n++;continue}
    let active=0;
    if(profile==='visit'&&n>0&&!prints){
      const id=c.nextPrint();
      if(id>=0&&t.frameShot(id%10,Math.floor(id/10))){
        g.play(6,20);active=6;
        if(t.snap()){t.photograph();shots++}
        if(t.gallery()>=t.targets()[1][2])prints=n+active;
        if(t.eligible()){n+=active;continue}
      }
    }
    t.save();g=g.reload(600-active);n+=600
  }
}
