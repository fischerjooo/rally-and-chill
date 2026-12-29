'use strict';
const vm=require('node:vm');
const test=require('node:test');
const assert=require('node:assert/strict');
const {game,near}=require('./fixtures/game.cjs');

test('first fit and engine tuning improve cruise and parked distance',()=>{
  const g=game(),t=g.Trip;
  assert.equal(t.cruiseSpeed(),86);
  t.credit(1000,true);
  assert(t.buy(0));
  assert.equal(t.cruiseSpeed(),92);
  for(let n=0;n<3;n++)assert(t.buy(0));
  assert.equal(t.cruiseSpeed(),93);
  near(g.reload(3600).Trip.data.km,31);
});

test('tyres and wing raise speed on odd levels and have a finite ceiling',()=>{
  const {Trip:t}=game({unlocked:true});
  for(const i of [4,6]){
    const before=t.cruiseSpeed();
    t.data.level[i]=1;
    assert.equal(t.cruiseSpeed(),before+1);
    t.data.level[i]=2;
    assert.equal(t.cruiseSpeed(),before+1);
  }
  t.data.level=Array.from(t.limit);
  assert.equal(t.cruiseSpeed(),113);
});

test('quotes skip flat levels without changing the car',()=>{
  const t=game().Trip;
  assert.equal(t.speedStep(0).gain,6);
  assert.equal(t.speedStep(0,1).level,4);
  assert.equal(t.speedStep(4,1).level,3);
  assert.equal(t.speedStep(6,11),null);
  assert.equal(t.cruiseSpeed(),86);
});

test('speed receipts describe the actual fitted level only',()=>{
  const t=game().Trip;
  t.credit(100,true);
  t.buy(0);
  assert.match(t.notice.text,/\+6 km\/h/);
  t.buy(0);
  assert.equal(t.fitted.speed,0);
  assert(!t.notice.text.includes('km/h'));
});

test('fuel is gated, never stalls the car and persists through reload',()=>{
  const early=game();
  early.Trip.tick(1,10);
  assert.equal(early.Trip.data.fuel,48);
  const g=game({unlocked:true}),t=g.Trip;
  t.tick(60,450);
  near(t.data.fuel,4.8);
  near(t.fuelFactor(),.9);
  t.tick(10,55);
  assert.equal(t.data.fuel,0);
  assert(t.rate()>0);
  t.save();
  const next=g.reload().Trip;
  assert.equal(next.data.fuel,0);
  assert(next.refuel());
  assert(!next.refuel());
  assert.equal(next.data.fuel,48);
});

test('engine tuning saves fuel at each fifth level without claiming earlier savings',()=>{
  const t=game({unlocked:true}).Trip;
  for(let level=0;level<=50;level++){
    t.data.level[0]=level;
    near(t.consumption(),9.6-.2*Math.floor(level/5));
  }
  assert.equal(t.rangeKm(),631);
  t.tick(200,100);
  near(t.data.fuel,40.4);
});

test('parked fuel scales with credited miles and never pays twice',()=>{
  const g=game({unlocked:true});
  g.Trip.data.fuel=8;
  g.Trip.save();
  const next=g.reload(14400);
  assert.match(next.Trip.notice.away.fuel,/Pit/);
  assert.equal(next.Trip.data.fuel,0);
  near(next.reload().Trip.data.wallet,next.Trip.data.wallet);
  const full=game({unlocked:true}).reload(3600);
  near(full.Trip.data.fuel,48-86/3*.096);
  assert.match(full.Trip.notice.away.fuel,/km left/);
});

test('wear and reserve compound without cancelling the base drive',()=>{
  const {Trip:t,Service:s}=game({unlocked:true});
  s.tick(4000);
  t.data.fuel=0;
  near(t.rate(),t.baseRate()*s.output()*.78);
  assert(t.rate()>=t.baseRate()*.46);
});

test('low fuel opens the pump, explicit repairs still select the job',()=>{
  const {Trip:t,Pit,button}=game({unlocked:true});
  t.data.fuel=2;
  Pit.open();
  button('Refuel').click();
  assert.equal(t.data.fuel,48);
  t.data.fuel=0;
  Pit.open(0);
  button('Open garage');
});

test('the repair action survives driving after filling up',()=>{
  const g=game({unlocked:true});
  g.Service.tick(300);
  g.Trip.data.fuel=3;
  g.Pit.open();
  g.button('Refuel').click();
  g.Trip.tick(1,.024);
  g.placeButtons();
  g.button('Next repair').click();
  g.button('Open garage');
});

test('invalid remaining time cannot extend a saved timer',()=>{
  const g=game({unlocked:true});
  g.drive.timer=60;g.drive.remaining=3600;
  g.Trip.save();
  const next=g.reload(3600);
  near(next.Trip.data.km-g.Trip.data.km,86*60/10800);
  assert(next.drive.pause);
  near(next.reload(3600).Trip.data.wallet,next.Trip.data.wallet);
});

test('old saves begin fuel accounting only after the first return',()=>{
  const g=game({unlocked:true});
  g.Trip.save();
  const data=g.saved();
  delete data.fuel;
  data.time-=14400000;
  const next=game({data});
  assert.equal(next.Trip.data.fuel,48);
  assert(next.Trip.data.km>100);
  near(next.reload(3600).Trip.data.fuel,48-86/3*.096);
});

test('repeat taps between fractional updates cannot generate a stream of saves',()=>{
  const g=game({unlocked:true}),t=g.Trip;
  t.data.fuel=10;
  assert(t.refuel());
  const rev=g.saved().revision;
  for(let i=0;i<100;i++){
    t.tick(.01,.0003);
    assert(!t.refuel());
  }
  assert.equal(g.saved().revision,rev);
  t.tick(5,.12);
  assert(t.refuel());
});

test('Journey suggests a free refill then resumes the previous objective',()=>{
  const g=game({unlocked:true}),t=g.Trip;
  t.data.level[0]=1;t.data.jobs[0]=1;
  const previous=t.career.goal().id;
  t.data.fuel=4;
  assert.equal(t.career.goal().id,'fuel');
  t.career.goal().run();
  g.button('Refuel').click();
  assert.equal(t.career.goal().id,previous);
});

test('the pump distinguishes a full tank from wear and names the next repair',()=>{
  const g=game({unlocked:true}),{Trip:t,Service:s,Pit}=g;
  s.tick(4000);
  t.data.fuel=0;
  Pit.open();
  const before=t.dec(t.rate()),full=t.dec(t.rate()/t.fuelFactor());
  const change=before+' to '+full+' CR/s';
  assert(g.button('Refuel')['aria-description'].includes(change));
  g.button('Refuel').click();
  assert.equal(t.dec(t.rate()),full);
  assert(g.button('Refuel')['aria-description'].includes(change));
  assert(g.button('Refuel')['aria-description'].includes(s.loss()+'%'));
  assert.equal(g.button('Refuel')['aria-disabled'],'true');
  assert(s.loss()>0);
  const due=s.recommend();
  assert(g.button('Next repair')['aria-description'].includes(s.jobs[due].name));
  const revision=g.saved().revision;
  g.button('Refuel').click();
  assert.equal(g.saved().revision,revision);
  t.tick(6,.2);
  g.placeButtons();
  assert.notEqual(g.button('Refuel')['aria-disabled'],'true');
  const next=s.recommend();
  g.button('Next repair').click();
  assert.equal(s.state.selected,next);
  assert(t.data.fuel<t.capacity);
});

test('the exact reserve survives reload and goes directly to the pump',()=>{
  const g=game({unlocked:true});
  g.Trip.data.fuel=7.2;
  g.Trip.save();
  const next=g.reload(),t=next.Trip;
  assert.equal(t.data.fuel,7.2);
  assert.equal(t.fuelFactor(),.9);
  assert.equal(t.rangeKm(),75);
  next.Pit.open();
  next.button('Refuel');
  t.data.fuel=7.201;
  assert.equal(t.fuelFactor(),1);
  assert.equal(t.litres(t.data.fuel),'>7.2');
});

test('one centilitre is enough to refill, smaller gaps cannot trigger extra saves',()=>{
  const g=game({unlocked:true}),t=g.Trip;
  t.data.fuel=47.991;
  assert.equal(t.litres(t.data.fuel),'>47.99');
  assert.equal(t.refuel(),false);
  t.data.fuel=47.99;
  assert(t.refuel());
  const revision=g.saved().revision;
  assert(!t.refuel());
  assert.equal(g.saved().revision,revision);
  assert.equal(g.reload().Trip.data.fuel,48);
});

test('a sub-nanosecond sprint remainder cannot hold automatic boost for another tick',()=>{
  for(const remaining of [4e-12,.001]){
    const {Trip:t,Service:s}=game({unlocked:true});
    t.data.tree[9]=1;
    t.data.charge=100;
    s.state.event={kind:'sprint',left:1+remaining,won:false};
    assert(s.event());
    t.tick(1,.02);
    assert.equal(!!s.event(),remaining===.001);
    assert.equal(t.data.boost>0,remaining!==.001);
    assert.equal(t.data.bolts,0);
  }
});

test('a capped return can refuel in place without claiming cargo or paying twice',()=>{
  const g=game({width:320,height:568,unlocked:true,data:{cup:8,won:true,season:3,crate:4,haul:120,fuel:1}});
  g.Trip.save();
  const back=g.reload(72*3600),t=back.Trip,d=t.data;
  assert.match(t.notice.away.title,/72h away.*8h.*limit/);
  const {wallet,crate,haul,bolts}=d;
  back.wait(9);
  back.placeButtons();
  const fill=back.button('Refuel free'),cargo=back.button('Review crew cargo');
  assert(fill.padBox.h>=44&&fill.padBox.cx+fill.padBox.w/2<cargo.padBox.cx-cargo.padBox.w/2);
  fill.click();fill.click();
  back.wait(3);back.placeButtons();
  assert.equal(d.fuel,t.capacity);
  assert.deepEqual([d.wallet,d.crate,d.haul,d.bolts],[wallet,crate,haul,bolts]);
  assert.match(t.notice.away.fuel,/full/i);
  assert.match(back.window.document.getElementById('receipt').textContent,/full/i);
  back.button('Review crew cargo').click();back.button('Collect trip').click();
  assert.equal(d.crate,0);assert.equal(d.bolts,bolts+crate);
  assert.equal(back.reload().Trip.data.fuel,t.capacity);
});

test('a failed return fill restores the tank and leaves saved cargo intact',()=>{
  const g=game({unlocked:true,data:{fuel:1,crate:4,haul:120}});
  g.Trip.save();
  const back=g.reload(12*3600),before=back.saved();
  back.window.localStorage.setItem=()=>{throw Error('quota')};
  assert(!back.Trip.refuel());
  assert.equal(back.Trip.data.fuel,0);
  assert.deepEqual(back.saved(),before);
  assert.match(back.Trip.notice.text,/try again/);
});

test('a stage-winning sprint preserves both return actions through receipt expiry',()=>{
  const g=game({width:320,height:568,unlocked:true,data:{season:2,cup:3,crate:4,haul:120,fuel:1,cut:1,stage:2,stageProgress:[0,0,1]}});
  g.Trip.save();
  const a=g.reload(3600),s=a.Service,t=a.Trip;
  Object.assign(s.state,{next:.5,trips:0,wins:2,event:null});
  s.tick(.5);a.placeButtons();
  const y=a.button('Open quests').padBox.cy;
  assert(s.challenge('boost'));
  assert(t.stages.ready(2));
  assert.equal(t.data.cut,2);
  assert(t.notice.away);
  s.tick(3.7);a.wait(3.7);a.placeButtons();
  assert(s.event().won&&!s.roadCard());
  assert(a.button('Open quests').padBox.cy===y);
  assert(a.button('Refuel free'));
  const {crate,bolts}=t.data;
  a.button('Open quests').click();
  const reward=t.career.rewards().bolts;
  assert(reward>crate);a.button('Collect all').click();
  assert.equal(t.data.bolts,bolts+reward);
  assert.equal(a.reload().Trip.data.crate,0)
});

test('short landscape keeps the sprint beside stable fuel and cargo actions',()=>{
  for(const [width,height] of [[528,310],[568,320],[667,375],[844,390]]){
    const g=game({width,height,unlocked:true,data:{cup:8,won:true,season:3,crate:4,haul:120,fuel:1}});
    g.Trip.save();
    const a=g.reload(3600),s=a.Service;
    Object.assign(s.state,{next:.5,trips:0,event:null});
    a.placeButtons();
    const box=name=>a.button(name).padBox;
    const before=box('Review crew cargo');
    s.tick(.5);a.placeButtons();
    const road=box('Sprint boost'),fill=box('Refuel free'),cargo=box('Review crew cargo');
    assert.deepEqual(cargo,before);
    assert(road.cx+road.w/2<fill.cx-fill.w/2);
    assert(fill.cx+fill.w/2<cargo.cx-cargo.w/2);
    const scale=vm.runInContext('k',a.window);
    assert((cargo.cx+cargo.w/2)*scale<=width);
    assert((cargo.cy+cargo.h/2)*scale<height*.63);
    assert(Math.min(fill.h,cargo.h,road.h)*scale>=44);
    a.button('Sprint boost').click();
    s.tick(3.7);a.wait(3.7);a.placeButtons();
    assert.deepEqual(box('Review crew cargo'),before);
    a.button('Refuel free').click();
    assert.equal(a.Trip.data.fuel,a.Trip.capacity);
    assert.equal(a.Trip.data.crate,64)
  }
});

test('automatic postcards pay without dismissing return actions',()=>{
  for(const full of [false,true]){
    const g=game({width:320,height:568,unlocked:true,data:{season:3,cup:8,won:true,full:true,km:80,
      earned:4e14,tourCR:4e14,wallet:3.78e14,level:[50,50,6],fuel:2,crate:20,haul:600,auto:3.8,
      cards:full?Array(160).fill(2):[],repairs:{format:2,records:[],next:120}}});
    g.Trip.save();
    const a=g.reload(600),t=a.Trip,report=t.notice.away,until=t.notice.until,before=t.data.wallet,crate=t.data.crate;
    assert.ok(report?.pending);
    a.play(.5);
    assert.equal(t.notice.away,report);
    assert.equal(t.notice.until,until);
    assert.equal(t.gallery(),full?160:1);
    assert.ok(t.data.wallet>before+t.rate());
    a.placeButtons();
    a.button('Refuel free');
    a.button('Review crew cargo').click();
    assert.equal(t.data.crate,crate);
  }
});

test('automatic set completion respects report expiry and manual shots still give feedback',()=>{
  for(const mode of ['report','expired','manual']){
    const g=game({unlocked:true,data:{season:3,cup:8,won:true,full:true,km:80,level:[1,0,6],crate:1,haul:100,earned:4e14}});
    g.Trip.save();
    const t=g.reload(60).Trip,report=t.notice.away;
    assert.ok(report);
    t.data.cards.fill(2);
    t.data.cards[t.data.station*10+t.visible()]=0;
    if(mode==='expired')t.notice.until=0;
    assert(t.snap(mode!=='manual'));
    assert.equal(t.gallery(),160);
    if(mode==='report')assert.equal(t.notice.away,report);
    else assert.match(t.notice.text,/set complete/);
  }
});

test('automatic fitting keeps cargo reachable and announces the fit after expiry',()=>{
  for(const review of [false,true]){
    const g=game({unlocked:true,data:{season:2,full:true,level:[1],target:0,builds:[[0,0,1,0,0,1,0,0,1]],earned:7000,wallet:3000,fuel:1,crate:4,haul:120}});
    g.Trip.save();
    const a=g.reload(60),t=a.Trip,report=t.notice.away;
    a.play(6.3);
    assert.equal(t.data.level[0],3);
    assert.equal(t.notice.away,report);
    a.placeButtons();
    a.button('Refuel free');
    if(review)a.button('Review crew cargo').click();
    else t.notice.until=0;
    a.play(.1);
    assert.equal(t.notice.text.includes('engine  L3 fitted'),!review);
  }
});

test('a return keeps only the latest passive unlock and manual feedback takes priority',()=>{
  for(const manual of [false,true]){
    const g=game({unlocked:true,data:{full:true,season:2,earned:7000,crate:4,haul:120}});
    g.Trip.save();
    const t=g.reload(60).Trip,report=t.notice.away;
    assert.ok(t.credit(7200-t.data.earned));
    assert.equal(t.notice.away,report);
    assert.ok(t.credit(14300-t.data.earned));
    assert.equal(t.notice.away,report);
    if(manual)t.show('manual');
    else t.notice.until=0;
    t.tick(.1,0);
    assert.equal(t.notice.text,manual?'manual':'+ coral coast');
  }
});

test('a trip arriving during the report updates only claimable cargo and keeps Fill fixed',()=>{
  for(const crate of [0,4]){
    const g=game({width:568,height:320,unlocked:true,data:{season:2,fuel:1,run:0,left:8,crate,haul:crate*30}});
    g.Trip.save();
    const a=g.reload(6),t=a.Trip,report=t.notice.away;
    a.placeButtons();
    const fill=a.button('Refuel free').padBox,banked=report.gains;
    if(!crate)assert.throws(()=>a.button('Review crew cargo'));
    a.play(3);a.placeButtons();
    assert.equal(t.data.crate,crate+2);
    assert.equal(report.pending,t.data.crate+' bolts  '+t.fmt(t.data.haul)+' CR');
    assert.equal(report.gains,banked);
    assert.equal(a.button('Review crew cargo')['aria-description'],report.pending+' ready to collect');
    assert.deepEqual(a.button('Refuel free').padBox,fill);
    a.button('Review crew cargo').click();
    assert.equal(t.data.bolts,0);
    a.button('Collect trip').click();
    assert.equal(t.data.bolts,crate+2);
    assert.equal(report.pending,'');
    assert.equal(a.reload().Trip.data.crate,0)
  }
});

test('healthy fuel details never displace cargo on wide short screens',()=>{
  for(const [width,height] of [[875,320],[960,360],[1024,375]]){
    const g=game({width,height,unlocked:true,data:{cup:8,won:true,season:3,fuel:48,crate:4,haul:120}});
    g.Trip.save();
    const a=g.reload(900);
    a.placeButtons();
    const cargo=a.button('Review crew cargo').padBox;
    assert(cargo.h*vm.runInContext('k',a.window)>=44)
  }
});

test('Quest, Settings, event, fuel and cargo keep distinct road targets across layout boundaries',()=>{
  for(const [width,height] of [[320,568],[375,812],[390,844],[430,932],[527,400],[528,310],[568,320],[768,1024],[844,390],[875,390],[910,720],[929,720],[930,720],[1024,768],[1176,720],[1177,720],[1280,720],[1366,768],[1440,900],[1920,1080]]){
    for(const won of [true,false]){
      const g=game({width,height,unlocked:true,data:{cup:won?8:0,won,season:won?3:2,crate:4,haul:120,fuel:1}});
      g.Trip.save();
      const a=g.reload(3600),s=a.Service;
      Object.assign(s.state,{next:.5,trips:0,event:null});s.tick(.5);
      for(const kind of ['sprint','night','dust','rain','heat','gravel']){
        s.state.event.kind=kind;a.placeButtons();
        const boxes=vm.runInContext("buttons.map(b=>b.padBox).filter(b=>['title','cash','road','fill','cargo'].includes(b.id))",a.window);
        assert.equal(boxes.length,won?5:4,width+' '+kind);
        for(const [i,b] of boxes.entries()){
          if(b.id==='road')assert(b.h*a.scale>=44);
          for(const q of boxes.slice(i+1)){
            assert(Math.abs(b.cx-q.cx)>=(b.w+q.w)/2-.001||Math.abs(b.cy-q.cy)>=(b.h+q.h)/2-.001,width+' '+kind+' '+b.id+' '+q.id)
          }
        }
      }
    }
  }
});

test('return pump quotes only recoverable fuel income and keeps cargo separate on write failure',()=>{
  for(const boost of [0,8]){
    const g=game({width:320,height:568,unlocked:true,data:{cup:8,won:true,season:3,crate:4,haul:120,fuel:0}});
    g.Trip.save();
    const a=g.reload(65),t=a.Trip,d=t.data,store=a.window.localStorage,write=store.setItem;
    d.boost=boost;
    a.placeButtons();
    const fill=a.button('Refuel free'),before=t.rate(),balances=()=>[d.wallet,d.bolts,d.crate,d.haul],prior=balances();
    const quote=fill['aria-description'];
    store.setItem=()=>{throw Error('quota')};
    fill.click();
    store.setItem=write;
    assert.equal(t.rate(),before);
    assert.deepEqual(balances(),prior);
    assert(t.refuel());
    assert.equal(quote,'Low fuel. A free refuel restores '+t.dec(t.rate()-before)+' CR/s');
    assert(!t.refuel());
    assert.deepEqual(balances(),prior);
    assert.equal(a.reload(0).Trip.data.crate,4);
  }
});

test('a returning challenge waits offstage with its play time intact, then pays just once',()=>{
  for(const kind of ['heat','sprint','night','rain','dust','gravel']){
    const g=game({width:320,height:568,unlocked:true,data:{season:3,cup:8,won:true,crate:4,haul:120,fuel:0}});
    g.Trip.save();
    const a=g.reload(65),s=a.Service,t=a.Trip,d=t.data,e=s.state.event;
    assert(e);
    e.kind=kind;
    const {left}=e,{next}=s.state,{bolts,crate}=d;
    const action=kind==='sprint'?'boost':kind==='night'?'photo':'line';
    a.placeButtons();
    assert(a.button('Refuel free')&&a.button('Review crew cargo'));
    assert(!s.event()&&!s.roadCard()&&!s.challenge(action));
    s.tick(9);a.wait(9);
    assert.equal(e.left,left);
    assert.equal(s.state.next,next-9);
    a.wait(1.1);a.placeButtons();
    assert.equal(s.roadCard(),e);
    assert(s.challenge(action));
    assert(!s.challenge(action));
    assert.equal(d.bolts,bolts+1);
    assert.equal(d.crate,crate);
    const back=a.reload();
    assert(!back.Service.challenge(action));
    assert.equal(back.Trip.data.bolts,bolts+1);
    s.tick(left+.01);a.wait(left+.01);
    assert(!s.roadCard());
  }
});

test('failed return fill keeps the retry receipt clear before Sprint and cannot extend its play time',()=>{
  const g=game({unlocked:true,data:{season:3,cup:8,won:true,crate:4,haul:120,fuel:0}});
  g.Trip.save();
  const a=g.reload(16),s=a.Service,t=a.Trip,store=a.window.localStorage,write=store.setItem;
  const e=s.state.event,{left}=e;
  assert.equal(e.kind,'sprint');
  store.setItem=()=>{throw Error('quota')};
  assert(!t.refuel());
  store.setItem=write;
  assert(t.notice.failed&&!s.roadCard());
  a.wait(2);s.tick(2);
  assert.equal(e.left,left);
  a.wait(1);
  assert.equal(s.roadCard(),e);
  assert(t.refuel());
  s.tick(left+.1);
  assert(!s.event()&&!s.challenge('boost'));
  assert.equal(t.data.crate,4)
});

test('champion stage and cargo share one deliberate bank with retry and no second payout',()=>{
  for(const [width,height] of [[320,568],[390,844],[568,320],[1280,720]]){
    const g=game({width,height,unlocked:true,data:{full:true,stageProgress:[8],finishes:[9,0,2],trips:28,cup:8,won:true,season:3,km:3200,
      earned:24.8e9,tourCR:24.8e9,wallet:628000,bolts:15,crate:6,haul:20100,progress:[9,9,4]}});
    const t=g.Trip,d=t.data,store=g.window.localStorage,write=store.setItem;
    const before=[d.wallet,d.bolts,g.Service.state.kits],rewards=t.career.rewards(),owed=t.quoteAll();
    g.placeButtons();
    assert.equal(t.career.hud().id,'bank');
    assert.throws(()=>g.button('Review crew cargo'));
    g.button('Open quests').click();
    const claim=g.button('Collect all');
    store.setItem=()=>{throw Error('quota')};claim.click();store.setItem=write;
    assert.deepEqual([d.wallet,d.bolts,g.Service.state.kits],before);
    assert.equal(d.crate,6);
    g.button('Collect all').click();claim.click();
    const total=[before[0]+owed,before[1]+rewards.bolts,before[2]+rewards.kits];
    assert.deepEqual([d.wallet,d.bolts,g.Service.state.kits],total);
    const back=g.reload();
    assert.equal(back.Trip.data.crate,0);
    assert.equal(back.Trip.data.bolts,total[1]);
    assert.equal(back.Trip.data.cup,8)
  }
});
