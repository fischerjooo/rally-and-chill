'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {game}=require('./fixtures/game.cjs');

test('a paused first drive can resume before the boost unlock',()=>{
  const g=game({data:{paused:true}});
  g.placeButtons();g.play(2);
  assert.equal(g.Trip.data.wallet,0);
  g.button('Resume drive').click();g.play(2);
  assert(g.Trip.data.wallet>0);
  assert(!g.Trip.career.has('boost'));
});

test('wallet abbreviations never round up into another tier',()=>{
  const {Trip:t}=game({data:{earned:1e25,wallet:1e24}});
  assert.equal(t.credits(),'1q');
  assert.equal(t.fmt(1e15-1),'999t');
  assert.equal(t.fmt(999999),'999k');
  assert.equal(t.fmt(Infinity),'0');
});

test('one claim announces the paid amount only once',()=>{
  const g=game({data:{km:1,level:[1],earned:60,progress:[1]}});
  const t=g.Trip;
  assert(t.claim(0));
  const balance=t.data.wallet;
  assert.equal(g.window.document.getElementById('receipt').textContent,t.notice.text+'. Save this bolt for Rookie cup');
  assert(!t.claim(0));assert.equal(t.data.wallet,balance);
});

test('a short boost cannot flip spending advice near the Rookie fee',()=>{
  const t=game({data:{earned:4000,wallet:610,jobs:[1],bolts:1,km:4,explored:4,level:[4,3]}}).Trip;
  const goal=t.career.goal();
  assert.equal(goal.id,'save');
  t.data.boost=5;
  assert.equal(t.career.goal().hint,goal.hint);
  assert.equal(t.data.wallet,610);
});

test('automatic mechanic keeps the player eligible for a plate',()=>{
  const g=game({unlocked:true,data:{earned:1e6,wallet:1000,jobs:[1],bolts:1,km:4,level:[4,3],builds:[[0,0,1,0,0,1,0,0,1]],target:0}});
  const t=g.Trip;
  assert(t.eligible());assert.equal(t.autoNext(),undefined);g.play(3,1);assert(t.eligible());assert.equal(t.data.level[0],4);
  t.data.wallet+=500;g.play(3,1);assert.equal(t.data.level[0],5);
});

test('veteran taper keeps earned ranks and remains monotone',()=>{
  const t=game({unlocked:true}).Trip;
  for(const [n,p] of [[49,98],[50,100],[51,102],[54,104],[150,120]]){
    t.data.trips=(n+31)*5;
    assert.equal(t.veteran(),n);
    assert.equal(t.veteranPercent(),p);
    assert(Number.isFinite(t.rate()));
  }
});

test('away receipt separates new crew cargo from spendable income',()=>{
  const g=game({unlocked:true,data:{season:2,crate:4,haul:120}});
  g.Trip.save();
  const back=g.reload(3600),t=back.Trip;
  assert.match(t.notice.away.crew,/60 bolts/);
  assert.equal(t.data.crate,64);
  assert.equal(t.notice.away.pending,'64 bolts  '+t.fmt(t.data.haul)+' CR');
  const spoken=back.window.document.getElementById('receipt').textContent;
  assert.match(spoken,/Banked .*New crew cargo .*60 bolts.*Crew total.*64 bolts.*Review all rewards in Quests/);
  assert.equal(t.data.bolts,0);
  assert(t.collect());assert(!t.collect());assert.equal(back.reload().Trip.data.crate,0);
});

test('keyboard users can read the first price before buying',()=>{
  const g=game({data:{earned:13,wallet:13}});
  g.placeButtons();g.window.bindHUDKeys();g.window.emit('keydown',{key:'b'});
  assert.match(g.button('Buy engine')['aria-description'],/12 credits/);
  g.button('Buy engine').click();
  assert.match(g.button('Buy engine')['aria-description'],/16 credits/);
});

test('Journey tells the driver exactly which postcard the button targets',()=>{
  const g=game({unlocked:true,data:{season:2,cup:3,earned:200000,wallet:5000,level:[4,3,1],bolts:42,cards:[1]}});
  const t=g.Trip,goal=t.career.goal();
  assert.equal(goal.id,'print1');assert.match(goal.hint,/pine forest.*night ride FM/);
  goal.run(null,null,()=>{});
  assert.equal(t.data.pin,1);assert.equal(t.data.station,0);
});

test('crew dispatch starts once and collect has a separate state',()=>{
  const g=game({unlocked:true,data:{km:40,earned:50000}});
  g.placeButtons();g.button('Garage').click();g.button('crew').click();
  g.button('Send recon').click();
  assert.equal(g.Trip.data.run,0);
  assert.equal(g.button('Send recon')['aria-disabled'],'true');
  g.play(121,1);g.placeButtons();const collect=g.button('Collect trip');
  collect.click();
  const paid=g.Trip.data.bolts;
  collect.click();
  g.placeButtons();
  const {cx,cy}=collect.padBox;
  for(const b of g.window.document.getElementById('controls').children){
    const r=b.padBox;
    assert(Math.abs(cx-r.cx)>r.w/2||Math.abs(cy-r.cy)>r.h/2)
  }
  collect.click();
  assert.equal(g.Trip.data.run,-1);
  assert.equal(g.Trip.data.bolts,paid);
  g.button('Send recon').click();
  assert.equal(g.Trip.data.run,0);
  assert.equal(g.button('Send recon')['aria-disabled'],'true');
  assert.equal(g.Trip.data.trips,1);assert.equal(g.Trip.data.crate,0);
});

test('same-revision writer wins a race and survives background resume',()=>{
  const g=game({data:{earned:8000,wallet:600}});
  const key='watchorama.roadbook.v1';
  const winner={...g.saved(),wallet:4123};
  g.window.localStorage.setItem(key,JSON.stringify(winner));
  assert.equal(g.Trip.save(),false);
  assert.deepEqual(g.saved(),winner);
  g.hide(true);g.hide(false);
  assert.equal(g.Trip.data.wallet,4123);
  assert(g.Trip.save());
  assert.equal(g.reload().Trip.data.wallet,4123);
});

test('Journey distinguishes a nearly empty tank from a dry one',()=>{
  const t=game({unlocked:true,data:{level:[1],jobs:[1],fuel:.92}}).Trip;
  for(const [fuel,label] of [[.92,'0.92'],[.001,'<0.01'],[0,'0']]){
    t.data.fuel=fuel;
    const goal=t.career.goal();
    assert.equal(goal.id,'fuel');assert.equal(t.litres(goal.have),label);
    assert.equal(t.fuelFactor(),fuel?.9:.78);
  }
});

test('manual boost reports only its driving bonus, even across a partial final tick',()=>{
  const g=game({unlocked:true,data:{charge:100,level:[1,1],fuel:0}});
  const t=g.Trip,d=t.data,base=t.rate(),start=d.wallet;
  assert(t.boost());
  const live=()=>g.window.document.getElementById('receipt').textContent;
  assert.match(live(),/Boost.*2.*15/);
  t.tick(3,0);
  t.pace.turn=1;assert(t.follow());
  const gift=d.wallet-start-6*base;
  assert(gift>0);
  assert(!t.boost());
  t.tick(13,0);
  assert.equal(t.notice.bonus,'+'+t.fmt(15*base)+' CR');
  assert.match(live(),/Boost bonus/);
  assert.ok(Math.abs(d.wallet-start-gift-31*base)<.001);
  assert.equal(g.reload().Trip.notice.bonus,undefined);
});

test('automatic boost keeps the live region quiet',()=>{
  const g=game({unlocked:true,data:{charge:100}});
  const live=g.window.document.getElementById('receipt');
  live.textContent='Pit';
  assert(g.Trip.boost(true));g.Trip.tick(16,0);
  assert.equal(live.textContent,'Pit');
  assert.equal(g.Trip.notice.bonus,undefined);
});

test('same-tab boost feedback survives resume and includes reduced away credit once',()=>{
  for(const seconds of [0,2,12]){
    const g=game({unlocked:true,data:{charge:100,level:[1],fuel:48}});
    const t=g.Trip,base=t.rate(),away=t.awayRate();
    assert(t.boost());t.tick(4,0);
    g.hide(true);g.play(seconds);g.hide(false);
    if(seconds<11)t.tick(11-seconds,0);
    const extra=base*(15-Math.min(seconds,11)*(1-away));
    if(seconds===12)assert.match(g.window.document.getElementById('receipt').textContent,/credited.*Boost bonus .*already credited/);
    assert.equal(t.notice.bonus,'+'+t.fmt(extra)+' CR');
    const wallet=t.data.wallet;
    g.hide(true);g.hide(false);
    assert.equal(t.data.wallet,wallet);
  }
});

test('return shortcut reviews pending cargo without collecting or sending',()=>{
  const g=game({unlocked:true,data:{cup:8,won:true,season:3,crate:4,haul:120}});
  g.Trip.save();
  const back=g.reload(3600),d=back.Trip.data;
  back.placeButtons();
  const review=back.button('Review crew cargo');
  assert(review.padBox.h>=44);
  review.click();review.click();
  assert.equal(d.crate,64);assert.equal(d.bolts,0);
  back.button('Collect trip').click();
  assert.equal(d.bolts,64);assert.equal(d.crate,0);
  assert.equal(back.button('Crew cargo added to balance')['aria-disabled'],'true');
});

test('a navigator call reports the capped charge gain once and leaves a full boost available',()=>{
  for(const [charge,expected] of [[15,18],[94,6]]){
    const g=game({unlocked:true,data:{charge,level:[1,1]}});
    const t=g.Trip,start=t.data.wallet;
    t.pace.turn=-1;t.pace.window=4;
    assert(t.follow());
    assert.equal(t.data.charge,charge+expected);
    assert.match(t.notice.text,new RegExp('CR.*[+]'+expected+'% charge'));
    assert.equal(g.window.document.getElementById('receipt').textContent,t.notice.text);
    assert(t.data.wallet>start);
    const paid=t.data.wallet;
    assert(!t.follow());assert.equal(t.data.wallet,paid);
    assert.equal(g.reload().Trip.data.charge,charge+expected);
    if(charge===94)assert(t.boost());
  }
});

test('a passed bend keeps its reward without pointing away from the next corner',()=>{
  const g=game({unlocked:true,data:{charge:5,level:[1,1]}});
  const t=g.Trip,p=t.pace;
  g.drive.weights.fill(0);g.drive.weights[0]=1;
  // Valley at 90 km/h, in continuous 100 ms steps.
  function step(i){g.drive.meters=i*2.5;t.tick(.1,.0025)}
  step(0);
  assert.equal(p.turn,1);
  for(let i=1;i<=32;i++)step(i);
  assert.equal(p.turn,0);
  assert(Math.abs(p.window-1.8)<1e-6);
  const charge=t.data.charge;
  assert(t.follow());
  assert.equal(t.data.charge,charge+18);
  assert(!t.follow());
  for(let i=33;i<=40;i++)step(i);
  assert.equal(p.turn,-1);
  for(let i=0;i<51;i++)step(40);
  assert.equal(p.window,0);
  assert(!t.follow());
});

test('Crew separates available bolts from delivery and completed trips',()=>{
  const g=game({unlocked:true,data:{full:true,earned:1e9,wallet:37700000,trips:102,bolts:2,haul:36300000,crate:224,shop:[1,1,1,1]}});
  const tap=name=>g.button(name).click();
  g.placeButtons();tap('Garage');tap('crew');
  const claim=g.button('Collect trip');
  assert.match(claim['aria-description'],/36.3m CR.*224 bolts.*2 bolts available/);
  assert.throws(()=>g.button('Send recon'),/Missing button/);
  g.button('Invest in workshop');
  const current=g.button('Collect trip');current.click();current.click();
  const d=g.Trip.data;
  assert.deepEqual([d.wallet,d.bolts,d.trips,d.run],[74000000,226,102,-1]);
  tap('Invest in workshop');
  assert.equal(g.reload().Trip.data.bolts,222);
});

test('Crew keeps trip rewards apart from upgrade costs and guards capped Logistics',()=>{
  const g=game({unlocked:true,data:{season:3,earned:1e9,full:true,bolts:50,perks:[0,8,0],level:[1,0,0,0,0,0,0,12]}});
  g.placeButtons();
  const tap=name=>g.button(name).click();
  tap('Garage');tap('crew');
  assert.match(g.button('Send recon')['aria-description'],/Earn.*2 bolts/);
  assert.throws(()=>g.button('Crew upgrades'),/Missing button/);
  g.button('Send recon');
  assert.equal(g.button('Invest in logistics')['aria-disabled'],true);
  tap('Invest in logistics');
  assert.equal(g.Trip.invest(2),false);
  assert.equal(g.Trip.data.bolts,50);
  tap('Invest in workshop');
  assert.equal(g.Trip.data.bolts,47);
  tap('Send recon');
  g.play(10,1);
  assert.match(g.button('Send recon')['aria-description'],/^On tour\. Earn/);
  g.button('Send recon').emit('focus');
  assert.match(g.button('Send recon')['aria-description'],/01:50 left/);
  assert.equal(g.Trip.data.run,0);
});

test('partial Logistics gains stop at 100% and failed investments retain bolts',()=>{
  const g=game({unlocked:true,data:{season:3,earned:1e9,full:true,bolts:50,perks:[0,7,0],level:[1,0,0,0,0,0,0,12]}});
  const t=g.Trip;
  assert.ok(t.invest(2));
  assert.equal(t.awayRate(),1);
  assert(!t.invest(2));
  g.window.localStorage.setItem=()=>{throw Error('disabled')};
  assert(!t.invest(0));
  assert.equal(t.data.bolts,43);
  assert.equal(t.data.shop[0],0);
  assert.equal(g.reload().Trip.data.shop[2],1);
});

test('first bolt leads to an optional engine review without spending the saved bolt',()=>{
  const g=game({width:320,height:568,data:{km:1,explored:1,earned:60,wallet:48,level:[1],progress:[1]}});
  const d=g.Trip.data;
  g.placeButtons();
  const small=g.button('Garage').padBox.w;
  const tap=(label,timeStamp)=>g.button(label).emit('click',{detail:1,clientX:100,clientY:530,timeStamp});
  tap('Claim bolt',1000);
  const garage=g.button('Garage');
  assert.equal(garage.padBox.w,small);
  assert.match(g.Trip.career.goal().next,/16 CR.*0.65/);
  tap('Garage',1100);
  g.button('Garage');
  tap('Open quests',1600);
  tap('Review engine',2100);
  tap('Buy engine',2200);
  assert.deepEqual([d.level[0],d.wallet,d.bolts],[1,93,1]);
  tap('Buy engine',2700);
  g.button('Back to drive').click();
  assert.deepEqual([d.level[0],d.wallet,d.bolts],[2,77,1]);
  assert.match(g.Trip.notice.text,/engine L2.*2\.3 CR\/s/);
  assert.equal(g.button('Garage').padBox.w,small);
});

test('the engine review leaves space for cockpit controls and stays out of older careers',()=>{
  for(const data of [{km:2,explored:2},{cup:1},{season:1},{full:true},{wallet:0}]){
    const g=game({width:320,height:568,data:{earned:80,wallet:68,level:[1],jobs:[1],km:1.1,explored:1.1,...data}});
    g.placeButtons();
    assert.ok(g.button('Garage').padBox.w<=54);
  }
});

test('dense Garage preserves every part and distinguishes the next gain from later speed',()=>{
  for(const [width,height] of [[320,568],[568,320],[1280,720]]){
    const g=game({width,height,unlocked:true,data:{earned:1e9,wallet:37700000,km:80,level:[22,11,3,1,1,1,1,1],cup:3}});
    g.placeButtons();g.button('Garage').click();
    const t=g.Trip;
    for(const [i,name] of t.upgrades.entries()){
      const b=g.button(name);
      assert.match(b['aria-description'],new RegExp('Level '+t.data.level[i]+' of '+t.limit[i]));
      b.click();
      assert.throws(()=>g.button('Choose parts'),/Missing button/);
      assert.equal(g.button(name)['aria-pressed'],'true');
      g.button(name).click();
    }
    g.button('engine').click();
    assert.match(g.button('Buy engine')['aria-description'],/CR\/s.*L24.*km\/h/);
    assert.match(g.button('Pit stop')['aria-description'],/100%/);
    assert.equal(t.data.wallet,37700000);
  }
});

test('Garage separates earning kits from using them and shows the exact balance',()=>{
  const g=game({unlocked:true,data:{earned:1e9,wallet:37700000,km:80,level:[22,11,3,1,1,1,1,1],cup:3}});
  const s=g.Service,price=s.cost(0);
  s.state.kits=1;
  g.placeButtons();g.button('Garage').click();
  assert.match(g.button('Open repair bay')['aria-description'],new RegExp('1 of '+price+' kits'));
  s.state.kits=price;
  g.placeButtons();
  const fit=g.button('Fit engine with kits');
  assert.match(fit['aria-description'],new RegExp('Spend '+price+' kits'));
  fit.click();
  assert.equal(s.state.kits,0);
  assert.equal(g.Trip.data.wallet,37700000);
  assert.equal(g.Trip.data.level[0],23);
});

for(const part of [0,9])test('failed kit fit restores the part, paint, repair and kits before retry '+part,()=>{
  const g=game({unlocked:true,data:{earned:1e9,wallet:12345,km:80,level:[22,11,3,1,1,1,1,1],cup:3}});
  const {Trip:t,Service:s}=g,store=g.window.localStorage,write=store.setItem;
  const price=s.cost(part),r=s.record();
  s.state.kits=price;
  r.paid=true;r.installed=3;
  const before={...t.fitted},level=t.data.level[part],paint=t.data.paint;
  assert(t.save());
  const saved=g.saved();
  store.setItem=()=>{throw Error('quota')};
  assert(!s.fit(part));
  assert(t.notice.failed);
  assert.deepEqual(g.saved(),saved);
  assert.equal(t.data.level[part],level);
  assert.equal(t.data.paint,paint);
  assert.equal(r.installed,3);
  assert.equal(s.state.kits,price);
  assert.deepEqual({...t.fitted},before);
  assert.match(t.notice.text,/try again/);
  store.setItem=write;
  assert(s.fit(part));
  assert(!t.notice.failed);
  assert(!s.fit(part));
  assert.equal(r.installed,part);
  const replay=g.reload();
  assert.equal(replay.Trip.data.level[part],level+1);
  assert.equal(replay.Trip.data.wallet,12345);
  assert.equal(replay.Service.state.kits,0);
  if(part===9)assert.equal(replay.Trip.data.paint,1);
});

for(const action of ['fit','failed fit','cup'])test('automatic print pays without replacing '+action+' feedback',()=>{
  const g=game({unlocked:true,data:{earned:1e9,wallet:37700000,km:80,bolts:1,level:[22,11,1]}});
  const {Trip:t}=g,n=t.notice,store=g.window.localStorage,write=store.setItem;
  if(action==='failed fit')store.setItem=()=>{throw Error('quota')};
  if(action==='cup')assert(t.promote());
  else assert.equal(t.buy(0),action==='fit');
  const before={...n},wallet=t.data.wallet,job=t.data.progress[1];
  g.wait(.5);
  assert(t.snap(true));
  assert.deepEqual({...n},before);
  assert.equal(t.gallery(),1);
  assert.equal(t.data.progress[1],job+1);
  assert(t.data.wallet>wallet);
  assert(!t.snap(true));
  store.setItem=write;
  t.photograph();
  assert(t.save());
  const restored=g.reload().Trip;
  assert.equal(restored.gallery(),1);
  assert.equal(restored.data.wallet,t.data.wallet);
});

test('automatic prints resume at expiry and deliberate photos still respond immediately',()=>{
  for(const auto of [true,false]){
    const g=game({unlocked:true,data:{earned:1e9,level:[1,1,1]}}),t=g.Trip;
    t.show('receipt',undefined,2);
    g.wait(auto?2:.1);
    assert(t.snap(auto));
    assert.match(t.notice.text,/CR/);
  }
});

test('live calls accelerate once and late calls keep the original reward',()=>{
  for(const live of [false,true]){
    const g=game({data:{level:[2,1],cup:1,km:9,explored:9,charge:30}}),t=g.Trip,d=t.data;
    const start=d.wallet,rate=t.rate();
    t.pace.turn=live?1:0;t.pace.window=2;
    assert(t.follow());
    assert.equal(d.wallet-start,Math.ceil(rate*(live?8.4:4.4)));
    assert.equal(d.charge,48);
    assert.equal(g.drive.burst,live?2.4:0);
    assert(!t.follow());
    assert.equal(g.reload().Trip.data.wallet,d.wallet)
  }
});

test('return review separates automatic pay from pending cargo and retries a failed save once',()=>{
  const g=game({width:320,height:568,unlocked:true,data:{season:3,cup:8,won:true,crate:4,haul:120}});
  g.Trip.save();
  const a=g.reload(3600),t=a.Trip,d=t.data,store=a.window.localStorage,write=store.setItem;
  a.placeButtons();
  const {wallet,bolts,crate,haul}=d;
  a.button('Review crew cargo').click();
  const act=a.button('Collect trip');
  assert.match(act['aria-description'],/Already banked.*Crew cargo ready/);
  assert(act.padBox.h>=44);
  assert.throws(()=>a.button('Crew upgrades'));
  store.setItem=()=>{throw Error('quota')};
  act.click();
  assert.deepEqual([d.wallet,d.bolts,d.crate,d.haul],[wallet,bolts,crate,haul]);
  assert.match(a.button('Collect trip')['aria-description'],/save failed/i);
  store.setItem=write;
  a.button('Collect trip').click();act.click();
  assert.deepEqual([d.wallet,d.bolts,d.crate,d.haul],[wallet+haul,bolts+crate,0,0]);
  assert.equal(a.button('Crew cargo added to balance')['aria-disabled'],'true');
  const stage=t.stages.pending();
  assert(stage>=0);
  assert(a.button('Continue to quest')['aria-description'].includes(t.fmt(t.stages.reward(stage))+' CR'));
  a.button('Continue to quest').click();
  assert.equal(t.notice.until,0);
  assert.equal(a.reload().Trip.data.bolts,bolts+crate)
});

test('keyboard return review enters safely and leaves a focused quest after collection',()=>{
  const g=game({width:390,height:844,unlocked:true,data:{season:3,cup:8,won:true,crate:4,haul:120}});
  g.Trip.save();
  const a=g.reload(3600),w=a.window;
  w.bindHUDKeys();a.placeButtons();w.emit('keydown',{key:'Tab'});
  a.button('Review crew cargo').focus();a.button('Review crew cargo').click();
  assert.equal(w.document.activeElement.title,'Back to drive');
  a.button('Collect trip').focus();a.button('Collect trip').click();
  assert.equal(w.document.activeElement.title,'Continue to quest');
  w.emit('keydown',{key:'Escape'});
  assert(a.button('Open quests'))
});

test('expired return keeps cargo separate from Quest through later receipts, cancellation and save retry',()=>{
  for(const [width,height] of [[320,568],[390,844],[568,320],[1280,720]]){
    const g=game({width,height,unlocked:true,data:{cup:3,km:120,earned:1e6,jobs:[20],stage:2,crate:4,haul:120,fuel:1}});
    g.Trip.save();
    const a=g.reload(600),t=a.Trip,d=t.data,w=a.window,store=w.localStorage,write=store.setItem;
    w.bindHUDKeys();a.placeButtons();w.emit('keydown',{key:'Tab'});
    a.button('Review crew cargo').focus();
    a.wait(60);a.placeButtons();
    assert.equal(w.document.activeElement.title,'Review crew cargo');
    const cargo=a.button('Review crew cargo').padBox,quest=a.button('Open quests').padBox;
    assert(cargo.cx-cargo.w/2>=quest.cx+quest.w/2-.01);
    assert(cargo.h*a.scale>=44);
    assert.match(a.button('Pit stop')['aria-description'],/free refuel/);
    const {wallet,bolts,crate,haul}=d;
    t.show('Another receipt');a.placeButtons();
    a.button('Review crew cargo').click();
    assert.match(a.button('Collect trip')['aria-description'],/Your balance.*Crew cargo ready/);
    a.button('Back to drive').click();
    assert.deepEqual([d.wallet,d.bolts,d.crate],[wallet,bolts,crate]);
    a.button('Review crew cargo').click();
    const old=a.button('Collect trip');
    store.setItem=()=>{throw Error('quota')};old.click();store.setItem=write;
    assert.deepEqual([d.wallet,d.bolts,d.crate],[wallet,bolts,crate]);
    a.button('Collect trip').click();old.click();
    assert.deepEqual([d.wallet,d.bolts,d.crate],[wallet+haul,bolts+crate,0]);
    a.button('Back to drive').click();
    assert.throws(()=>a.button('Review crew cargo'));
    assert.equal(a.reload().Trip.data.crate,0)
  }
});

test('a Cup-ready driver can review pending Tasks without entering or spending',()=>{
  const a=game({width:320,height:568,data:{cup:0,earned:1200,wallet:1200,km:10,explored:4,bolts:1,jobs:[1],progress:[2],level:[1]}});
  const t=a.Trip,d=t.data;
  assert(t.eligible());a.placeButtons();
  const q=a.button('Open quests').padBox,r=a.button('Review task rewards').padBox;
  assert(r.cx-r.w/2>=q.cx+q.w/2-.01);
  a.button('Review task rewards').click();
  assert.deepEqual([d.wallet,d.cup,d.bolts],[1200,0,1]);
  a.button('Claim distance').click();
  a.button('Back to drive').click();
  assert.equal(d.bolts,2);
  assert.throws(()=>a.button('Review task rewards'));
  assert(t.eligible())
});

test('stage and crew share the Quest review with optional Tasks access',()=>{
  const a=game({width:320,height:568,unlocked:true,data:{cup:3,km:120,earned:1e6,crate:4,haul:120,stage:0}});
  const t=a.Trip;
  t.stages.advance(0,100);a.placeButtons();
  assert.match(t.notice.text,/Collect in Tasks/);
  assert.throws(()=>a.button('Review crew cargo'));
  a.button('Open quests').click();assert.match(a.button('Collect all')['aria-description'],/stage.*crew/);a.button('Back to drive').click();
  a.button('Open quests').click();a.button('Tasks').click();
  assert.match(a.button('Collect all')['aria-description'],/stage.*crew/);
  assert.equal(t.data.crate,4)
});

test('Garage forecasts use the live queue and never promise a purchase with reserved CR',()=>{
  const g=game({unlocked:true,data:{earned:1e8,wallet:0,level:[40,30],cup:4,
    builds:[[0,0,1,0,0,1,0,0,2]],autos:[0,1]}});
  const t=g.Trip,d=t.data;
  assert.equal(t.autoNext(),undefined);
  d.wallet=t.cost(1);
  assert.equal(t.autoNext(),1);
  g.play(2.8);
  assert.equal(d.level[1],30);
  g.play(.3);
  assert.equal(d.level[1],31);
  assert.equal(d.level[0],40);
  assert.equal(t.autoNext(),undefined);
  d.wallet=t.cost(0);
  assert.equal(t.autoNext(),0);
  assert(t.mechanic(0));
  assert.equal(t.autoNext(),1);
});

test('last Garage kit cannot turn a repeat tap into a CR purchase',()=>{
  const g=game({width:320,height:568,unlocked:true,data:{full:true,earned:1e8,wallet:1e7,
    repairs:{format:2,records:[],kits:1},level:[8,4,2,1,1,3,0,1,0,2],builds:[[0,0,1,0,0,1,0,0,1]]}});
  g.placeButtons();g.button('Garage').click();g.button('livery').click();
  const kit=g.button('Fit livery with kits'),d=g.Trip.data;
  const point={clientX:kit.padBox.cx,clientY:kit.padBox.cy,detail:1};
  kit.emit('click',{...point,timeStamp:1000});
  assert.equal(g.Service.state.kits,0);
  g.button('Buy livery').emit('click',{...point,timeStamp:1100});
  assert.deepEqual([d.level[9],d.wallet],[3,1e7]);
  g.button('Buy livery').emit('click',{...point,timeStamp:1800});
  assert.equal(g.reload().Trip.data.level[9],4)
});

test('first Auto review protects CR, retries failed writes and only repeats on a new run',()=>{
  const g=game({width:320,height:568,unlocked:true,data:{full:true,cup:4,earned:1e7,wallet:1e6,
    level:[8,4],builds:[[0,0,1,0,0,1,0,0,2]]}});
  const t=g.Trip,d=t.data,store=g.window.localStorage,write=store.setItem;
  const toggle='Toggle automatic purchases for engine',enable='Enable Auto for engine';
  g.placeButtons();g.button('Garage').click();g.button(toggle).click();
  assert.match(g.button(enable)['aria-description'],/3s.*affordable.*CR.*fee.*Cup/);
  g.button('Cancel').click();
  assert.deepEqual([d.autoKnown,d.autos.length,d.wallet],[false,0,1e6]);
  g.button(toggle).click();
  store.setItem=()=>{throw Error('quota')};
  g.button(enable).click();
  assert.deepEqual([d.autoKnown,d.autos.length,d.wallet],[false,0,1e6]);
  store.setItem=write;
  g.button(toggle).click();g.button(enable).click();
  assert.equal(d.autoKnown,true);
  g.drive.pause=true;g.play(4);
  assert.equal(d.level[0],8);
  g.drive.pause=false;g.play(2);
  assert(t.mechanic(0));assert(t.mechanic(0));g.play(1.5);
  assert.equal(d.level[0],8);
  g.play(1.6);assert.equal(d.level[0],9);
  assert(t.mechanic(0));
  const h=g.reload();
  h.placeButtons();h.button('Garage').click();h.button(toggle).click();
  assert.equal(h.Trip.data.target,0);
  assert(h.Trip.prestige());assert(!h.Trip.data.autoKnown);
  assert.equal(h.reload().Trip.data.autos.length,0)
});

test('one return route banks the exact batch once and shifts the focus from covered bolts to remaining CR',()=>{
  for(const [width,height] of [[320,568],[390,844],[568,320],[1280,720]]){
    const g=game({width,height,unlocked:true,data:{cup:3,km:120,earned:1e6,wallet:1650,bolts:7,crate:4,haul:120,stageProgress:[4],progress:[12],fuel:1}});
    g.Trip.save();
    const a=g.reload(600),t=a.Trip,d=t.data,store=a.window.localStorage,write=store.setItem;
    const wallet=d.wallet,quote=t.quoteAll(),reward=t.career.rewards(),kits=a.Service.state.kits;
    assert.equal(reward.total,3);
    a.placeButtons();assert.throws(()=>a.button('Review crew cargo'));
    a.button('Refuel free').click();a.wait(12);a.placeButtons();
    a.button('Open quests').click();a.button('Back to drive').click();
    assert.equal(d.wallet,wallet);assert.equal(d.crate,4);
    a.button('Open quests').click();
    const collect=a.button('Collect all');
    assert.match(collect['aria-description'],/task.*stage.*crew.*7 bolts held.*more CR/);
    store.setItem=()=>{throw Error('quota')};collect.click();store.setItem=write;
    assert.deepEqual([d.wallet,d.bolts,d.crate,a.Service.state.kits],[wallet,7,4,kits]);
    a.button('Collect all').click();collect.click();
    assert.deepEqual([d.wallet,d.bolts,d.crate,a.Service.state.kits],[wallet+quote,7+reward.bolts,0,kits+1]);
    const review=a.button('Review engine');
    assert.equal(review['aria-description'],t.fmt(Math.ceil(300000-d.wallet))+' more CR');
    const saved=a.reload().Trip.data;
    assert.deepEqual([saved.wallet,saved.bolts,saved.crate],[wallet+quote,d.bolts,0]);
    a.wait(1);review.click();assert.equal(d.wallet,wallet+quote);assert.equal(d.cup,3)
  }
});

test('a returning Sport driver can recover first and review a worthwhile engine without spending',()=>{
  const a=game({unlocked:true,data:{cup:3,km:120,earned:1e6,wallet:1650,bolts:7,crate:4,haul:120,stageProgress:[4],progress:[12],fuel:1,level:[2]}});
  const t=a.Trip,d=t.data;
  a.placeButtons();a.button('Open quests').click();a.button('Collect all').click();
  const cash=d.wallet;
  a.wait(1);a.button('Refuel free').click();a.button('Refuel').click();
  assert.equal(t.fuelFactor(),1);assert.equal(d.wallet,cash);
  assert.equal(t.career.quest().next,'Review engine');
  d.wallet=299999;assert.equal(t.career.quest().next,'');
  assert.equal(t.data.cup,3)
});

test('Rookie task has one collection route even during an unlock',()=>{
  const g=game({data:{km:5,earned:400,wallet:310,level:[1],progress:[5],jobs:[1],bolts:1}});
  g.placeButtons();assert.equal(g.Trip.career.quest().action,'claim task');
  assert.throws(()=>g.button('Review task rewards'));
  g.button('Open quests').click();g.button('claim task').click();assert.equal(g.Trip.data.bolts,2)
});

test('the Pro quest offers another station without claiming a print or changing the dial on preview',()=>{
  const g=game({unlocked:true,data:{cup:4,passKm:0,passExplore:0,full:true,won:false,km:122,explored:86,earned:2500000,wallet:1500000,bolts:20,trips:4,cards:Array(10).fill(1),level:[4,1],jobs:[2]}});
  const t=g.Trip,d=t.data;
  g.placeButtons();g.button('Open quests').click();
  const pair=t.career.quest().print;
  assert.equal(pair,10);assert.equal(d.station,0);assert.equal(d.pin,-1);
  g.button('Drive for print').click();
  assert.equal(d.pin,0);assert.equal(d.station,1);assert.equal(t.gallery(),10);
  g.play(6,10);assert(t.snap());t.photograph();assert(!t.snap());
  assert.equal(t.gallery(),11);assert.notEqual(t.career.quest().print,pair);
  assert.equal(g.reload().Trip.gallery(),11);assert.equal(d.bolts,20);assert.equal(d.cup,4);
});

test('compact Garage keeps levels and assignments distinct when moving to a Skill and back',()=>{
  for(const [width,height] of [[320,568],[568,320],[1280,720]]){
    const g=game({width,height,unlocked:true,data:{full:true,cup:4,km:180,earned:1e8,wallet:628000,
      level:[26,24,6,12,12,12],builds:[[1,1,1,1,1,1,1,1,2]],autos:[0],autoKnown:true}});
    g.placeButtons();g.button('Garage').click();g.button('navigator').click();
    assert.match(g.button('engine')['aria-description'],/Auto on.*Level 26/);
    assert.match(g.button('navigator')['aria-description'],/^Level 24/);
    assert.match(g.button('Toggle automatic purchases for navigator')['aria-description'],/1 of 2 Auto slots/);
    g.button('skills').click();
    assert.match(g.button('torque')['aria-description'],/Level 1/);
    assert.match(g.button('Learn torque')['aria-description'],/Fixed until ascension/);
    g.button('garage').click();
    assert.deepEqual([...g.Trip.data.autos],[0]);assert.equal(g.Trip.data.wallet,628000)
  }
});

test('a restored final Cup without the finish flag never quotes another entry fee',()=>{
  const g=game({unlocked:true,data:{full:true,cup:8,won:false,earned:1e8,km:180,bolts:15,wallet:628000,level:[26,24]}});
  const q=g.Trip.career.quest();
  assert.equal(q.id,'plus');assert.equal(q.extra,0);
  assert.equal(q.have,q.need);assert.equal(q.unit,'');
  assert.equal(g.Trip.data.bolts,15)
});

test('compact Pro keeps one progression action, stable access to retirement and thumb-sized purchases',()=>{
  for(const [width,height] of [[320,568],[390,844],[568,320],[1280,720]]){
    const g=game({width,height,unlocked:true,data:{full:true,cup:4,km:180,earned:1e8,wallet:628000,
      bolts:15,level:[26,24,6,12,12,12],builds:[[1,1,1,1,1,1,1,1,2]],autos:[0],autoKnown:true}});
    const tap=name=>{
      const b=g.button(name),r=b.padBox;
      assert(Math.min(r.w,r.h)*g.scale>=44,width+' '+name);
      b.click()
    };
    g.placeButtons();g.button('Open quests').click();
    const top=()=>{const b=g.button('Back to drive').padBox;return b.cy-b.h/2};
    if(width<height)assert(top()>=height-340);
    assert.throws(()=>g.button('ascension'),/Missing button/);
    tap('pro requirements');tap('Quests');tap('New Game+');
    assert.equal(g.button('New Game+')['aria-current'],'page');
    tap('garage');tap('navigator');tap('skills');tap('focus');
    assert(g.button('Learn focus').padBox.h*g.scale>=44);
    assert.equal(g.Trip.data.wallet,628000);
    assert.deepEqual([...g.Trip.data.autos],[0])
  }
});

test('direct grids keep all twelve Skills reachable and repeats cannot spend a star',()=>{
  for(const [width,height] of [[480,320],[320,568],[390,844],[568,320],[1280,720]]){
    const g=game({width,height,unlocked:true,data:{full:true,cup:4,earned:1e8,wallet:628000,level:[26,24],builds:[[1,1,1,1,1,1,1,1,2]]}});
    g.placeButtons();g.button('Garage').click();
    const part=g.button('navigator').padBox;
    assert(Math.min(part.w,part.h)*g.scale>=44);
    g.button('skills').click();
    const t=g.Trip,stars=t.spare();
    assert(stars>0);
    for(const [i,name] of t.skills.entries()){
      assert.throws(()=>g.button('Choose skills'),/Missing button/);
      const choice=g.button(name),r=choice.padBox;
      assert(Math.min(r.h,r.w)*g.scale>=44);
      const tap={detail:1,timeStamp:1000+i*1000,clientX:r.cx,clientY:r.cy};
      choice.emit('click',tap);
      assert.equal(g.button(name)['aria-pressed'],true);
      g.button('Learn '+name).emit('click',{...tap,timeStamp:tap.timeStamp+130});
      assert.equal(t.spare(),stars)
    }
    assert.equal(t.skills.length,12)
  }
});

test('Crew receipt separates two saved Auto costs from the gross claim and passive income',()=>{
  const g=game({unlocked:true,data:{cup:8,won:true,season:3,crate:224,haul:36300000,earned:1e8,wallet:0,bolts:15,
    level:[26,24,6,12,12,12],builds:[[1,1,1,1,1,1,1,1,2]],autos:[0,1]}});
  const t=g.Trip,d=t.data,prices=[t.cost(0),t.cost(1)];
  assert(t.collect());
  const {bank,cr,bolts}=t.notice.reward;
  assert.deepEqual([cr,bolts,bank.spent],[36300000,224,0]);
  assert(!t.collect());
  g.play(3.1);
  assert.equal(bank.spent,prices[0]);
  assert.match(bank.line,/engine L27/);
  g.play(3.1);
  assert.equal(bank.spent,prices[0]+prices[1]);
  assert.match(bank.line,/2 upgrades/);
  assert(d.wallet>cr-bank.spent);
  const a=g.reload(),saved=a.Trip.data;
  assert.deepEqual([saved.level[0],saved.level[1],saved.bolts,saved.crate],[27,25,239,0]);
  assert(!a.Trip.notice.bank);
  assert(!a.Trip.collect())
});

test('failed fitting cannot add a debit or rotate Auto assignments on a paid receipt',()=>{
  const g=game({unlocked:true,data:{cup:8,won:true,season:3,crate:4,haul:36300000,earned:1e8,level:[26,24],builds:[[1,1,1,1,1,1,1,1,2]],autos:[0,1]}});
  const t=g.Trip,d=t.data,store=g.window.localStorage,write=store.setItem;
  assert(t.collect());
  const {bank}=t.notice.reward;
  store.setItem=()=>{throw Error('quota')};
  g.play(3.1);
  store.setItem=write;
  assert.equal(bank.spent,0);
  assert.deepEqual([...d.autos],[0,1]);
  assert.equal(d.level[0],26);
  g.play(3.1);
  assert.equal(bank.count,1);
  assert.equal(d.level[0],27)
});

test('Auto off and manual spending leave the claim intact without reporting an automatic debit',()=>{
  const g=game({unlocked:true,data:{cup:8,won:true,season:3,crate:4,haul:36300000,earned:1e8,level:[26,24],builds:[[1,1,1,1,1,1,1,1,2]],autos:[]}});
  const t=g.Trip;
  assert(t.collect());
  const {bank}=t.notice.reward;
  assert(t.buy(0));
  g.play(6.2);
  assert.equal(bank.spent,0);
  assert(!bank.line);
  assert.equal(t.data.level[0],27)
});

test('the first claim after return includes Auto fits from both sides of the tap',()=>{
  const g=game({unlocked:true,data:{cup:8,won:true,season:3,crate:4,haul:36300000,earned:1e8,wallet:5e6,level:[26,24],builds:[[1,1,1,1,1,1,1,1,2]],autos:[0,1]}});
  g.Trip.save();
  const a=g.reload(16),t=a.Trip,first=t.cost(0),second=t.cost(1);
  a.play(3.1);
  assert.equal(t.notice.bank.spent,first);
  a.placeButtons();a.button('Review crew cargo').click();
  const collect=a.button('Collect trip');
  assert.match(collect['aria-description'],/Auto.*engine/);
  collect.click();
  a.play(3.1);a.placeButtons();
  assert.equal(t.notice.reward.bank.spent,first+second);
  assert.match(a.button('Crew cargo added to balance')['aria-description'],/since return.*2 upgrades/);
  t.data.crate=1;t.data.haul=100;
  assert(t.collect());
  assert.equal(t.notice.reward.bank.spent,0)
});

test('the road wallet describes only a committed Auto fit, then restores the ordinary goal',()=>{
  const g=game({width:320,height:568,unlocked:true,data:{cup:8,won:true,season:3,earned:1e8,wallet:5e6,
    level:[26,24],builds:[[1,1,1,1,1,1,1,1,2]],autos:[0,1]}});
  const t=g.Trip,cost=t.fmt(t.cost(0)),store=g.window.localStorage,write=store.setItem;
  const read=()=>{
    g.placeButtons();
    require('node:vm').runInContext('icon=()=>{};money(hw-margin,mt+4,walletWidth())',g.window);
    return g.button('Open quests')['aria-description']
  };
  store.setItem=()=>{throw Error('quota')};
  g.play(3.1);store.setItem=write;
  assert(!t.fitted.debit);
  g.play(3.1);
  assert(read().includes('Auto spent '+cost+' CR on engine'));
  g.play(1.5);
  assert(!read().includes('Auto spent'));
  assert(!g.reload().Trip.fitted.debit)
});

test('staggered Crew cargo keeps both sources across failed collection, retry and reload',()=>{
  const g=game({unlocked:true,data:{full:true,season:2,cup:1,bolts:3,scout:80}});
  const t=g.Trip,d=t.data;
  assert(t.send(0));t.dispatch(41);
  const first=d.haul;
  assert.deepEqual([d.crate,d.autoBolts,d.autoPay,d.left],[2,2,first,79]);
  t.dispatch(80);assert(t.save());
  const a=g.reload(),r=a.Trip,v=r.data,store=a.window.localStorage,write=store.setItem;
  const status=()=>[v.crate,v.autoBolts,v.autoPay,v.sent,v.bolts,v.haul,v.wallet];
  const expected=[4,2,first,1,3,d.haul,d.wallet];
  assert.deepEqual(status(),expected);
  store.setItem=()=>{throw Error('quota')};
  assert(!r.collect());assert.deepEqual(status(),expected);
  store.setItem=write;assert(r.collect());assert(!r.collect());
  assert.deepEqual(status(),[0,0,0,0,7,0,d.wallet+d.haul]);
  assert.equal(a.reload().Trip.data.bolts,7)
});

test('unattributed legacy cargo survives an offline Auto delivery and remains distinct',()=>{
  const g=game({unlocked:true,data:{season:2,cup:1,full:true,crate:7,haul:300}});
  g.Trip.save();
  const a=g.reload(125),d=a.Trip.data;
  assert.equal(d.crate,9);assert.equal(d.autoBolts,2);
  assert.equal(d.haul-d.autoPay,300);assert.equal(d.sent,0);
  a.placeButtons();a.button('Review crew cargo').click();
  assert.match(a.button('Collect trip')['aria-description'],/Crew 300 CR 7 bolts.*Auto .*2 bolts/);
});

test('simultaneous Recon trips show distinct pay and keep the next automatic arrival visible',()=>{
  const g=game({width:320,height:568,unlocked:true,data:{season:2,cup:1,full:true,bolts:8}});
  const t=g.Trip,d=t.data;assert(t.send(0));t.dispatch(120);
  assert.equal(d.haul,2*d.autoPay);assert.equal(d.crate,4);
  g.placeButtons();g.button('Garage').click();g.button('crew').click();
  assert.match(g.button('Collect trip')['aria-description'],/4 bolts.*8 bolts available.*recon .*2 bolts.*Auto .*2 bolts.*Auto 02:00/)
});

test('collecting a return does not hide the remaining manual delivery',()=>{
  const g=game({unlocked:true,data:{season:2,cup:1,full:true,scout:90}});
  assert(g.Trip.send(0));g.Trip.save();
  const a=g.reload(45);
  a.placeButtons();a.button('Review crew cargo').click();
  assert.match(a.button('Collect trip')['aria-description'],/Auto .*2 bolts.*recon 01:15/);
  a.button('Collect trip').click();
  assert.match(a.button('Crew cargo added to balance')['aria-description'],/recon 01:15/);
  assert.equal(a.Trip.data.run,0)
});

test('a champion can review surplus bolts without spending and buy only on a successful write',()=>{
  for(const [width,height] of [[320,568],[390,844],[568,320],[1280,720]]){
    const g=game({width,height,unlocked:true,data:{full:true,season:3,cup:8,won:true,finishes:[9,0,2],earned:24.8e9,tourCR:24.8e9,bolts:1,crate:2,haul:820}});
    const t=g.Trip,d=t.data,store=g.window.localStorage,write=store.setItem;
    g.placeButtons();g.button('Review crew cargo').click();g.button('Collect trip').click();
    const link=g.button('Review workshop');
    assert.match(link['aria-description'],/3 bolts.*22% drive CR/);
    const before=t.rate(),held=d.wallet;
    link.click();link.click();
    assert.equal(d.bolts,3);assert.equal(d.shop[0],0);
    store.setItem=()=>{throw Error('quota')};g.button('Invest in workshop').click();
    assert.equal(d.bolts,3);assert.equal(d.shop[0],0);store.setItem=write;
    g.button('Invest in workshop').click();
    assert.equal(d.bolts,0);assert.equal(d.wallet,held);
    assert(Math.abs(t.rate()/before-1.22)<1e-9);
    assert.match(g.button('Invest in workshop')['aria-description'],/18% drive CR/);
    const saved=g.reload().Trip.data;
    assert.deepEqual([saved.shop[0],saved.bolts,saved.crate],[1,0,0])
  }
});

test('batch recommendations leave enough bolts for Sport and retire the fuel control after recovery',()=>{
  for(const bolts of [0,15]){
    const g=game({width:568,height:320,unlocked:true,data:{full:true,cup:3,km:120,earned:1e6,wallet:500000,bolts,crate:7,haul:120,progress:[12],fuel:1}});
    g.Trip.save();
    const a=g.reload(60),t=a.Trip;
    a.placeButtons();a.button('Refuel free').click();a.placeButtons();
    assert.throws(()=>a.button('Refuel free'));
    a.button('Open quests').click();a.button('Collect all').click();
    const before=t.data.bolts;
    if(before<12)assert.throws(()=>a.button('Review workshop'));
    else{
      a.button('Review workshop').click();assert.equal(t.data.bolts,before);
      a.button('Invest in workshop').click();assert.equal(t.data.bolts,before-3);
      assert(t.data.bolts>=t.targets()[3][2])
    }
  }
});

test('Workshop compares the current Cup fee with banked bolts without locking spending',()=>{
  for(const [cup,bolts,status] of [[3,12,'sport 9 bolts • 3 spare'],[3,9,'sport 9 bolts • 0 spare'],[4,12,'pro 16 bolts • 4 short'],[8,12,'']]){
    const g=game({unlocked:true,data:{full:true,season:2,cup,won:cup===8,bolts,crate:30,haul:1000,earned:1e9}});
    g.placeButtons();g.button('Garage').click();g.button('crew').click();
    const buy=g.button('Invest in workshop');
    if(status)assert(buy['aria-description'].endsWith(status));
    else assert.doesNotMatch(buy['aria-description'],/spare|short/);
    buy.click();buy.click();
    const d=g.reload().Trip.data;
    assert.deepEqual([d.cup,d.bolts,d.crate,d.shop[0]],[cup,bolts-3,30,1])
  }
});

test('a full tank leaves only the actual wear penalty on the Pit control',()=>{
  const g=game({unlocked:true,data:{full:true,cup:3,season:2,fuel:1,earned:1e9}});
  g.Trip.save();
  const a=g.reload(3600),t=a.Trip,s=a.Service;
  a.placeButtons();a.button('Refuel free').click();a.placeButtons();
  assert.equal(t.fuelFactor(),1);assert.equal(s.loss(),40);
  assert.equal(a.button('Pit stop')['aria-description'],'Wear -40% CR. '+s.jobs[0].short+' +'+t.dec(s.gain(0))+' CR/s');
  assert.equal(t.rate(),t.baseRate()*s.output());
  for(const r of s.state.records)r.wear=0;
  a.placeButtons();assert.doesNotMatch(a.button('Pit stop')['aria-description'],/Wear/);
  for(const r of s.state.records)r.active=false;
  a.placeButtons();assert.equal(a.button('Pit stop')['aria-description'],'')
});

test('Skills opens on a trainable rank, keeps inspection deliberate and never assigns stars',()=>{
  for(const scenario of ['mixed','empty','last','complete']){
    const g=game({unlocked:true,data:{full:true,cup:4,earned:1e8,wallet:628000,level:[26,24]}});
    const t=g.Trip,d=t.data;
    d.tree.splice(0,12,...t.caps);
    const next=scenario==='last'?11:1;
    if(scenario!=='complete')d.tree[next]--;
    d.tourCR=scenario==='empty'?0:1e16;
    if(scenario==='empty')d.jobs[0]=3*d.tree.reduce((a,b)=>a+b,0);
    const before=[...d.tree],points=t.availablePoints();
    assert.equal(points,scenario==='complete'||scenario==='empty'?0:1);
    g.placeButtons();g.button('Garage').click();g.button('skills').click();
    const choice=g.button(t.skills[scenario==='complete'?0:next]);
    assert.equal(choice['aria-pressed'],true);
    assert.match(choice['aria-description'],scenario==='complete'?/Maxed/:points?/Ready/:/Needs a Skill star/);
    g.button('torque').click();
    assert.equal(g.button('torque')['aria-pressed'],true);
    assert.deepEqual([...d.tree],before);
    assert.equal(t.availablePoints(),points)
  }
});

test('direct Crew keeps prices stable, separates pending bolts and rejects a fast second debit',()=>{
  for(const [width,height] of [[320,568],[390,844],[480,320],[568,320],[844,390],[1280,720]]){
    const g=game({width,height,unlocked:true,data:{full:true,cup:4,bolts:20,shop:[0,1,30,8],earned:1e8,level:[26,24]}});
    const t=g.Trip,d=t.data;
    g.placeButtons();g.button('Garage').click();g.button('crew').click();
    const buy=()=>g.button('Invest in workshop');
    const r=buy().padBox;
    for(const name of [...t.shop.map(n=>'Invest in '+n),...t.runs.map(n=>'Send '+n)]){
      const a=g.button(name).padBox;
      assert(Math.min(a.w,a.h)*g.scale>=44,width+' '+name)
    }
    assert.match(g.button('Invest in logistics')['aria-description'],/Capped/);
    assert.equal(g.button('Invest in sponsors')['aria-disabled'],true);
    assert.match(buy()['aria-description'],/Spend 3 bolts.*4 spare/);
    const tap=timeStamp=>buy().emit('click',{timeStamp,detail:1,clientX:r.cx,clientY:r.cy});
    tap(1000);tap(1140);
    assert.deepEqual([d.bolts,d.shop[0],d.run],[17,1,-1]);
    g.button('Send recon').click();t.dispatch(121);g.placeButtons();
    assert.deepEqual([d.crate,d.bolts],[2,17]);
    assert.deepEqual(buy().padBox,r);
    assert.match(buy()['aria-description'],/Spend 4 bolts.*1 spare/);
    const claim=g.button('Collect trip');claim.click();claim.click();
    assert.deepEqual(buy().padBox,r);
    const saved=g.reload().Trip.data;
    assert.deepEqual([saved.crate,saved.bolts,saved.shop[0],saved.run],[0,19,1,-1])
  }
});

test('Crew quotes marginal photo and reward factors after other upgrades',()=>{
  const g=game({unlocked:true,data:{full:true,earned:1e9,bolts:4000,level:[25,2,3,8,2,2,2,1,7],shop:[0,3,0,6]}});
  g.placeButtons();g.button('Garage').click();g.button('crew').click();
  const t=g.Trip;
  for(const [i,factor] of [[1,t.photoFactor],[3,t.payout]]){
    const buy=g.button('Invest in '+t.shop[i]),before=factor(),quote=buy['aria-description'];
    buy.click();
    assert(factor()>before);
    assert(quote.includes('+'+Math.round(1000*(factor()/before-1))/10+'%'),quote)
  }
});

test('Crew previews the exact Cup shortfall without reserving bolts or counting a pending delivery',()=>{
  for(const [cup,held,short] of [[4,12,7],[4,16,3],[4,18,1],[4,19,0],[4,2,null],[8,3,0]]){
    const g=game({unlocked:true,data:{full:true,cup,won:cup===8,bolts:held,crate:30,haul:2500,earned:1e9}});
    g.placeButtons();g.button('Garage').click();g.button('crew').click();
    const buy=g.button('Invest in workshop'),quote=buy['aria-description'];
    assert.equal(buy['aria-disabled'],short===null);
    if(short)assert(quote.includes('After purchase Cup '+short+' short'),quote);
    else assert.doesNotMatch(quote,/After purchase/);
    buy.click();
    const d=g.Trip.data;
    assert.equal(d.bolts,held-(short===null?0:3));
    assert.equal(d.crate,30);
    assert.equal(d.cup,cup)
  }
});

test('each direct Crew route pays the displayed estimate at unchanged rates and can only be collected once',()=>{
  for(let i=0;i<3;i++){
    const g=game({unlocked:true,data:{full:true,earned:1e8,cup:4,bolts:12,shop:[1,2,3,4],level:[12,5]}});
    const t=g.Trip,d=t.data;
    g.placeButtons();g.button('Garage').click();g.button('crew').click();
    const send=g.button('Send '+t.runs[i]),quote=send['aria-description'];
    send.click();assert.equal(d.run,i);
    t.dispatch(d.left);
    assert(d.haul>0);
    assert(quote.includes('Estimated '+t.fmt(d.haul)+' CR'),quote);
    const held=d.wallet,amount=d.haul;
    g.placeButtons();const claim=g.button('Collect trip');claim.click();claim.click();
    assert.deepEqual([d.bolts,d.wallet,d.crate,d.run],[12+t.bolts[i],held+amount,0,-1])
  }
});

test('completed Workshop keeps all levels inspectable and releases space for the road',()=>{
  for(const [width,height] of [[320,568],[390,844],[568,320],[1280,720]]){
    const g=game({width,height,unlocked:true,data:{full:true,earned:1e9,cup:4,shop:[30,30,30,29],bolts:1e7}});
    g.placeButtons();g.button('Garage').click();g.button('crew').click();
    const before=g.button('Back to drive').padBox.cy;
    const buy=g.button('Invest in sponsors'),price=g.Trip.shopCost(3);
    assert(buy['aria-description'].includes('Spend '+price+' bolts'));
    buy.click();
    assert.equal(g.Trip.data.bolts,1e7-price);
    assert(g.Trip.notice.text.includes('-'+price+' bolts'));
    assert.equal(g.Trip.data.shop[3],30);
    if(width<height)assert(g.button('Back to drive').padBox.cy>before+65);
    for(const name of g.Trip.shop){
      const choice=g.button('Invest in '+name);
      assert.equal(choice['aria-disabled'],true);
      assert.match(choice['aria-description'],/Level 30. Capped/)
    }
    g.button('Send recon').click();assert.equal(g.Trip.data.run,0)
  }
});
