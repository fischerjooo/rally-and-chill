'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {game,near}=require('./fixtures/game.cjs');

test('only the next instruction is live, and the career unfolds with the car',()=>{
  const g=game(), t=g.Trip, c=t.career;
  assert.equal(c.goal().id,'garage0');
  assert.equal(c.tab(1)||c.tab(3)||c.tab(4)||c.tab(6)||c.stages(),false);
  assert(!t.train(0));
  g.play(12);
  assert(c.hud().ready);
  assert(t.buy(0));
  assert.equal(c.goal().id,'job0');
  g.play(30);
  assert(c.tab(2)&&!c.tab(4));
  assert(t.claim(0));
  assert(!c.tab(6));
  assert(!t.buy(2));
  g.play(125);
  assert(!c.tab(3)&&!c.stages());
  assert(!c.tab(1)&&!t.train(0));
  assert(!t.stages.claim());
  t.credit(1000);
  assert.equal(c.goal().id,'cup');
  assert(t.promote());
  assert(c.tab(6)&&t.buy(2));
  assert(!c.tab(1));
  g.play(330,2);
  assert(c.tab(1)&&t.train(0));
  assert(!t.canPrestige());
});

test('older drivers retain medal access, learned skills and paid-up mileage until the next reset',()=>{
  const skills=game({data:{earned:8000,builds:[[2]]}}).Trip;
  assert(skills.career.tab(1));
  assert.equal(skills.data.tree[0],2);
  assert.equal(skills.build,undefined);
  assert(skills.career.tab(1));
  for(const [cup,km,trips] of [[6,145,16],[7,210,24]]){
    const g=game({data:{season:3,cup,km,trips,earned:2e9,wallet:2e9,bolts:100,cards:Array(100).fill(1)}});
    const t=g.reload().Trip;
    assert(t.canPrestige()&&t.eligible());
    assert(t.promote());
    assert.equal(t.career.done(),cup===7);
    assert(t.prestige());
    assert.equal(t.requiredCups(),8);
    assert.equal(t.career.distance(7),720);
    assert.equal(t.career.done(),cup===7)
  }
});

test('team build is optional, uses ordinary prices, and rejects a stale or repeated order',()=>{
  const g=game({unlocked:true,data:{earned:24000,wallet:4500,cup:1,bolts:7,trips:1,cards:[1,1],level:[2,1,1],builds:[[1]]}});
  const t=g.Trip,d=t.data,c=t.career;
  assert.equal(c.goal().id,'build');
  const stale=c.pack();
  g.placeButtons();
  for(const action of ['Open quests','review build','Cancel team build'])g.button(action).click();
  assert.equal(d.wallet,4500);
  assert(t.buy(1));
  const balance=d.wallet;
  assert(!c.fitPack(stale));
  assert.equal(d.wallet,balance);
  const old=d.level.slice(),rate=t.baseRate(),order=c.pack();
  assert(order.price<=balance*.25 && order.count<=8);
  assert(c.fitPack(order));
  assert(!c.fitPack(order));
  assert.equal(d.wallet,balance-order.price);
  near(t.baseRate()/rate,order.ratio);
  const reloaded=g.reload().Trip.data;
  let spent=0;
  for(let i=0;i<old.length;i++){
    for(let n=0;n<order.levels[i];n++)spent+=t.cost(i,old[i]+n);
    assert.equal(reloaded.level[i],old[i]+order.levels[i])
  }
  assert.equal(spent,order.price);
  assert.equal(reloaded.bolts,7);
});

test('unspent medals do not block jobs, and the permanent camera mails stamps only once',()=>{
  const g=game({data:{season:1,medals:1,earned:8000,wallet:90,level:[1]}});
  const t=g.Trip;
  assert.equal(t.autoPeriod(),28);
  assert.equal(t.career.goal().id,'tune');
  g.placeButtons();
  g.button('Open quests').click();
  g.button('legacy tuning').click();
  assert.equal(t.data.medals,1);
  assert.notEqual(t.career.goal().id,'tune');
  t.save();
  const a=g.reload(1799),b=a.reload(1),c=b.reload();
  assert.equal(a.Trip.gallery(),0);
  assert.equal(c.Trip.gallery(),1);
  assert.equal(c.Trip.stars(),0);
  assert.deepEqual(Object.keys(c.Trip.data.prints),[]);
  assert.equal(c.Trip.data.progress[1],0);
  assert(c.Trip.snap());
  c.Trip.photograph();
  assert.equal(c.Trip.gallery(),1);
  assert(c.Trip.data.prints[0]);
  c.setPause(true);
  assert.equal(c.reload(3600).Trip.gallery(),1)
});

test('independent recon can run beside a manual trip across multiple sleep cycles',()=>{
  let g=game({data:{season:2,earned:1e6}});
  assert(g.Trip.send(1));
  g=g.reload(119);
  assert.equal(g.Trip.data.trips,0);
  g=g.reload(1);
  assert.equal(g.Trip.data.trips,1);
  assert.equal(g.Trip.data.run,1);
  g=g.reload(480);
  assert.equal(g.Trip.data.trips,6);
  assert.equal(g.Trip.data.crate,17);
  assert(g.Trip.collect());
  assert.equal(g.Trip.data.bolts,17);
  assert(!g.reload().Trip.collect())
});

test('only the current chapter shortcut counts, and each shortcut is earned once',()=>{
  const a=game({unlocked:true});
  a.play(16,5);
  while(a.Service.task())assert(a.Service.act(a.Service.targets()[0]));
  assert(a.Service.test());
  assert.equal(a.Trip.targets()[0][2],3.2);
  assert.equal(a.reload().Trip.career.distance(2),44);
  const b=game({data:{season:1,earned:50000,km:1}});
  for(let n=0;n<3;n++){
    if(n)b.play(5.1,10);
    for(let k=0;k<60&&!b.Trip.perfect();k++)b.play(.05);
    assert(b.Trip.perfect()&&b.Trip.snap());
    b.Trip.photograph()
  }
  assert.equal(b.Trip.career.distance(3),80);
  const c=game({data:{season:2}});
  for(let i=0;i<2;i++){
    c.Service.state.event={kind:'sprint',won:false,left:5};
    assert(c.Service.challenge('boost'));
    assert(!c.Service.challenge('boost'))
  }
  assert.equal(c.reload().Trip.career.distance(4),288);
  const d=game({data:{season:3,won:false,cup:6}});
  assert(!d.Trip.canPrestige());
  assert(!d.Trip.career.mark(2));
  assert(d.Trip.career.mark(3));
  assert(!d.Trip.career.mark(3));
  assert.equal(d.Trip.career.distance(7),576)
});

test('the first finish is permanent, and endless seasons cannot overwrite it',()=>{
  const g=game({data:{won:false,cup:7,season:3,elapsed:120000,tourTime:25000,km:721,
    trips:25,cards:Array(32).fill(1),bolts:60,wallet:2e8,earned:2e9}});
  const t=g.Trip;
  assert(!t.canPrestige()&&!t.career.done());
  assert(t.promote());
  assert.equal(t.data.wallet,0);
  assert.equal(t.data.bolts,0);
  assert(t.career.done()&&t.canPrestige());
  assert(!t.promote());
  assert(t.prestige());
  const replay=g.reload(900).Trip;
  assert(replay.career.done());
  assert.equal(replay.data.finishTime,145000);
  assert.equal(replay.data.cup,0);
  assert.equal(replay.requiredCups(),8);
  assert.equal(replay.data.model,4);
  assert.equal(replay.payout(),1.25)
});

test('a first-time driver following only the suggested actions can finish within three days',()=>{
  let g=game({width:320,height:568}),time=0,cups=0,orders=0;
  const click=label=>g.button(label).click();
  for(let day=0;day<3;day++)for(const hour of [0,6,12]){
    const arrival=(24*day+hour)*3600;
    if(arrival)g=g.reload(arrival-time);
    time=arrival;
    for(let n=0;n<60;n++){
      g.play(5,1);
      time+=5;
      const t=g.Trip,goal=t.career.goal(),id=goal.id;
      // Let the car cover the distance. Never edit the save, select perks
      // from hidden menus or pay an entry unless the journey offers it.
      if(['discover','drive','trips','bolts','save'].includes(id))continue;
      // Club shows banked bolts, not distance, when the ready task pays the final bolt.
      if(id==='job0'){
        if(goal.action!=='claim task'){assert(!t.claimable(0));continue}
        assert(t.claimable(0))
      }
      if(id.startsWith('garage')&&goal.have<goal.need)continue;
      g.placeButtons();
      if(!t.career.tab(2)){
        if(id!=='garage0')continue;
        click('Buy engine');assert.equal(t.data.level[0],1);continue
      }else{
        click('Open quests');
        if(goal.action===null){
          assert(['discoverCrew','air','rookie'].includes(id),id);
          click('Back to drive');continue
        }
        click(goal.action)
      }
      if(id==='cup'){
        cups++;
        if(t.career.done()){
          assert.equal(cups,20);
          assert.equal(t.data.season,3);
          assert(orders>0);
          assert(time>=24*3600);
          click('Back to drive');
          return
        }
      }
      if(id==='plus'){
        click('Review New Game+');click('Start New Game+');
        continue
      }
      if(id==='build'){click('Fit team build');orders++}
      if(id==='fuel'){click('Refuel');assert.equal(t.data.fuel,t.capacity)}
      if(id==='skill')click('Learn torque');
      if(id==='rookie'&&goal.action==='Review engine')click('Buy engine');
      if(id==='tune'){click('Upgrade power');click('Confirm power')}
      const part=/^(?:part|garage)(\d)$/.exec(id);
      if(part)click('Buy '+t.upgrades[part[1]]);
      g.switchMenu('home')
    }
    g.Trip.save()
  }
  assert.fail('Tour stalled at '+g.Trip.career.goal().title)
});

test('legacy saves keep qualified cuts and only the hardware and modes already earned',()=>{
  for(const [cup,km,old,standard] of [[1,11.3,11.2,16],[2,52.3,44,44],[3,152,80,80]]){
    const saved={cup,km,passKm:0,won:false,cut:1,explored:km,full:false};
    const legacy=game({data:saved});
    assert.equal(legacy.Trip.career.distance(cup),old);
    legacy.Trip.save();
    const again=legacy.reload().Trip;
    near(again.data.km,km);
    assert.equal(again.career.distance(cup),old);
    assert.equal(game({data:{...saved,passExplore:0}}).Trip.career.distance(cup),standard);
  }
  for(const [km,count,stages] of [[14,2,false],[17.5,2,false],[18,2,true],[37.5,3,true],[38,4,true]]){
    const g=game({data:{cup:2,km,explored:km,full:false,won:false,passKm:0}}),c=g.Trip.career;
    assert.equal(c.pitCount(),count);
    assert(c.has('rally'));
    assert.equal(c.stages(),stages);
    assert.equal(g.Trip.data.explored,km);
    g.Trip.save();
    assert.equal(g.reload().Trip.career.pitCount(),count);
  }
});

test('each physical grade refits once, includes paint changes and quotes actual earnings',()=>{
  const {Trip:t,window}=game({unlocked:true,data:{wallet:1e15,earned:1e15}});
  assert.deepEqual([...t.tints],['#d7d9de','#80eb9b','#ffe164','#c195ff','#ff974d','#ff5966']);
  for(const [i,name] of t.upgrades.entries()){
    const grades=t.grades(i),refits=[];
    window.fitCar=paint=>refits.push([t.data.level[i],paint]);
    assert.equal(6,grades.length);
    assert.equal(t.nextFit(i),1);
    for(let l=1;l<=t.limit[i];l++){
      const before=t.rate(),gain=t.gain(i);
      assert(t.buy(i),name);
      near(t.rate()-before,gain,Math.max(1e-6,gain*1e-7));
      assert.equal(t.tierFor(i),grades.findLastIndex(n=>l>=n));
      assert.equal(t.nextFit(i),grades.find(n=>n>l));
    }
    assert.deepEqual(refits,[...grades].map(l=>[l,i===0||i===9]));
    assert(!t.buy(i));
  }
});

test('garage inspection follows the selected part at rest and preserves the cockpit',()=>{
  const g=game({unlocked:true,width:390,height:844,data:{earned:1e6,level:[1]}});
  g.nextCamera(5);
  g.setPause(true);g.placeButtons();
  g.button('Garage').click();
  const nose=g.camera();
  g.button('aero wing').click();
  const tail=g.camera();
  assert(nose.yaw<1&&tail.yaw>2);
  assert(tail.focusY<.3&&tail.focal>0);
  assert.equal(g.drive.cam,5);
  g.button('Back to drive').click();
  assert(g.camera().cockpit);
});

test('first Garage choice compares unboosted income and previews the navigator without changing view',()=>{
  const g=game({width:320,height:568,data:{km:2,explored:2,earned:160,wallet:140,level:[1],jobs:[1]}});
  g.nextCamera(5);
  g.setPause(true);g.placeButtons();g.button('Garage').click();
  const nose=g.camera(),info=name=>g.button(name)['aria-description'];
  assert.match(info('engine'),/16 credits.*credits per second/);
  assert.match(info('navigator'),/32 credits.*credits per second.*bend calls/i);
  assert.match(info('navigator'),/2\.6 km.*credits and charge/i);
  const quote=info('navigator');
  g.Trip.data.boost=5;g.placeButtons();
  assert.equal(info('navigator'),quote);
  g.button('navigator').click();
  const crew=g.camera();
  assert.equal(crew.focal,nose.focal);
  assert.equal(crew.yaw,nose.yaw);
  assert.equal(crew.cx,nose.cx);
  assert.equal(crew.cy,nose.cy);
  assert.equal(g.Trip.data.wallet,140);
  g.button('Buy navigator').click();
  assert.equal(g.Trip.data.wallet,108);
  assert.equal(g.reload().Trip.data.level[1],1);
  g.button('Back to drive').click();
  assert(g.camera().cockpit);
});

test('advanced Garage quotes the lasting engine gain and charges the stated price',()=>{
  for(const [width,height] of [[320,568],[568,320],[1280,720]]){
    const g=game({width,height,data:{full:true,earned:2e6,wallet:5000,level:[4,1,2],cup:3,jobs:[4],km:30}});
    const t=g.Trip;
    g.placeButtons();g.button('Garage').click();
    const quote=()=>g.button('Buy engine')['aria-description'];
    const normal=quote(),before=t.rate();
    assert.match(normal,/80 CR.*2.02 CR\/s/);
    t.data.boost=12;g.placeButtons();
    assert.equal(quote(),normal);
    g.button('Buy engine').click();
    t.data.boost=0;
    assert.equal(t.dec(t.rate()-before),'2.02');
    assert.equal(t.data.wallet,4920);
    assert.equal(g.reload().Trip.data.level[0],5);
  }
});

for(const final of [false,true])test('failed '+(final?'World Tour':'club')+' cup purchase can be retried exactly once',()=>{
  const g=game({data:{season:final?3:0,cup:final?7:1,elapsed:120000,tourTime:25000,
    full:true,km:721,trips:25,cards:Array(32).fill(1),bolts:final?62:5,wallet:final?200000500:20500.125,earned:2e9}});
  const t=g.Trip,d=t.data,store=g.window.localStorage,write=store.setItem;
  assert(t.eligible()&&t.save());
  const read=d=>[d.wallet,d.bolts,d.cup,d.won,d.finishTime];
  const before=read(d),saved=g.saved();
  store.setItem=()=>{throw Error('quota')};
  assert.equal(t.promote(),false);
  assert.deepEqual(read(d),before);
  assert.deepEqual(g.saved(),saved);
  assert(!t.notice.plate);
  assert.match(t.notice.text,/try again/);
  store.setItem=write;
  assert(t.promote());
  assert(!t.promote());
  const paid=[final?500:500.125,2,final?8:2,final,final?145000:0];
  assert.deepEqual(read(d),paid);
  assert.equal(t.notice.plate,d.cup);
  assert.deepEqual(read(g.reload().Trip.data),paid);
});

test('guest without storage can still earn a plate for this session',()=>{
  const t=game({denied:true}).Trip;
  Object.assign(t.data,{full:true,km:721,bolts:1,wallet:1000,earned:1000});
  assert(t.promote());
  assert.equal(t.data.cup,1);
  assert.equal(t.notice.plate,1);
});

test('a second tab cannot award itself the plate already bought elsewhere',()=>{
  const store=new Map();
  const second=game({store,data:{full:true,km:10,wallet:1000,earned:1000,bolts:1}});
  const first=game({store});
  assert(first.Trip.promote());
  const saved=first.saved();
  assert(second.Trip.eligible());
  assert(!second.Trip.promote());
  assert.match(second.Trip.notice.text,/reload first/);
  assert.deepEqual(first.saved(),saved);
  const {cup,wallet,bolts}=second.Trip.data;
  assert.deepEqual([cup,wallet,bolts],[0,1000,1]);
  assert.equal(second.reload().Trip.data.cup,1);
});

test('a failed team build keeps the exact offer, wallet and car until one successful retry',()=>{
  const g=game({unlocked:true,data:{earned:24000,wallet:4500.5,cup:1,bolts:7,trips:1,cards:[1,1],level:[2,1,1],builds:[[1]]}});
  const {Trip:t}=g,d=t.data,store=g.window.localStorage,write=store.setItem;
  const quote=t.career.pack(),levels=d.level.slice(),fitted={...t.fitted};
  g.placeButtons();
  for(const label of ['Open quests','review build'])g.button(label).click();
  const before=g.saved();
  store.setItem=()=>{throw Error('quota')};
  g.button('Fit team build').click();
  assert.equal(d.wallet,4500.5);
  assert.deepEqual(d.level,levels);
  assert.deepEqual({...t.fitted},fitted);
  assert.deepEqual(g.saved(),before);
  assert.match(t.notice.text,/try again/);
  store.setItem=write;
  t.credit(50000);
  g.button('Fit team build').click();
  assert.equal(d.wallet,54500.5-quote.price);
  assert(!t.career.fitPack(quote));
  const saved=g.reload().Trip.data;
  assert.equal(saved.wallet,d.wallet);
  assert.deepEqual([...saved.level],[...levels].map((n,i)=>n+quote.levels[i]));
  assert.equal(saved.bolts,7);
});

test('Rookie can frame a free postcard before buying automation without pinning the road',()=>{
  for(const km of [4,7]){
    const g=game({data:{km,explored:km,earned:1200,wallet:1000,bolts:1,level:[2],jobs:[1]}});
    const t=g.Trip,d=t.data;
    assert(t.promote());
    const goal=t.career.goal(),auto=g.drive.auto;
    assert.equal(goal.id,'print0');
    let exits=0;
    goal.run(null,null,()=>exits++);
    assert.equal(exits,1);
    assert.equal(g.drive.auto,auto);
    assert.equal(t.notice.camera.id,d.station*10+g.drive.scene);
    assert.equal(t.career.goal().id,"garage2","skipping a photo still offers automation");
    assert.equal(d.wallet,0);
    assert.equal(t.gallery(),0);
    assert(t.snap());
    assert.equal(t.gallery(),1);
    assert(!t.snap());
    assert.equal(t.career.goal().id,'garage2');
    assert.equal(d.level[2],0);
  }
});

test('Club previews a missing second view without taking over the tour',()=>{
  for(const first of [0,1]){
    const g=game({data:{cup:1,km:6.2,explored:6.2,earned:1350,wallet:350,level:[2],jobs:[1],cards:first?[0,1]:[1]}});
    const t=g.Trip,d=t.data,goal=t.career.goal(),road=1-first;
    assert.equal(goal.id,'print'+road);
    assert.equal(goal.have,1);
    assert.equal(goal.need,2);
    assert(goal.hint.includes(g.drive.places[road]));
    g.placeButtons();g.button('Open quests').click();
    if(road)g.button(goal.action).click();
    else{
      assert.equal(goal.action,'show camera');
      g.button('routes').click()
    }
    assert.equal(String(g.button(g.drive.places[road])['aria-pressed']),'true');
    assert.equal(d.pin,-1);
    assert(g.drive.auto);
    assert.equal(t.gallery(),1);
    assert.equal(d.wallet,350);
    g.button(road?'Drive here — pine forest':'Stay here — sunset valley').click();
    g.play(6);
    assert(t.snap());
    assert.equal(t.gallery(),2);
    assert.match(t.notice.text,/Club.*2\/2/);
    const next=g.reload().Trip;
    assert.equal(next.gallery(),2);
    const guide=next.career.goal();
    assert.equal(guide.id,'discoverCrew');
    assert.equal(require('node:vm').runInContext('Guide',g.window).symbol(guide.id),'crew');
    assert.equal(guide.need,9);
    assert.match(guide.next,/crew trip/);
    assert(next.career.part(2));
    next.data.explored=9;
    assert.equal(next.career.goal().id,'send');
    next.data.explored=next.data.km=12;
    assert(next.spare()>0);
    assert.equal(next.career.goal().id,'send');
    next.career.goal().run();
    assert.equal(next.data.run,0);
    assert.equal(next.data.level[2],0);
    assert(!next.data.skillTip);
  }
});

test('Club tour stays automatic and requires a real shot for the second print',()=>{
  for(const camera of [0,1]){
    const g=game({data:{cup:1,km:6.1,explored:6.1,earned:1350,wallet:350,level:[2,0,camera],jobs:[1],cards:[1]}});
    const t=g.Trip;
    assert.equal(t.career.goal().id,'print1');
    g.play(50);
    assert.equal(g.drive.scene,1);
    assert.equal(t.gallery(),1+camera);
    assert(g.drive.auto);
    assert.equal(t.data.pin,-1);
    if(!camera)assert(t.snap());
    assert.equal(t.gallery(),2);
    assert.equal(t.career.clubView(),undefined);
  }
});

test('Club fee tracks only banked bolts through both Recon claim orders',()=>{
  for(const jobFirst of [true,false]){
    const g=game({data:{cup:1,km:10,explored:10,earned:1350,wallet:350,level:[2],jobs:[1],progress:[5],cards:[1,1]}});
    const t=g.Trip,d=t.data,goal=t.career.goal;
    assert(t.send(0));
    assert.equal(goal().have,0);
    assert.equal(goal().need,3);
    assert.match(goal().next,/2 bolts pending/);
    if(jobFirst){
      goal().run();
      assert.equal(goal().have,1);
      assert.equal(goal().id,'trips');
      assert(!t.notice.reward.tip);
    }
    g.play(122);
    assert.equal(goal().id,'collect');
    assert.equal(goal().have,jobFirst?1:0);
    assert.equal(d.crate,2);
    assert.equal(d.bolts,goal().have);
    goal().run();
    assert(!t.collect());
    if(!jobFirst){
      assert.equal(goal().have,2);
      assert.equal(goal().action,'claim task');
      goal().run()
    }
    assert.equal(d.bolts,3);
    assert.match(t.notice.reward.tip,/3 of 3 bolts/);
    assert(!t.eligible());
    assert.equal(g.reload().Trip.data.bolts,3)
  }
});

test('Club tune-up is an optional reviewed purchase at ordinary prices',()=>{
  const data={cup:1,km:24,explored:12,earned:3000,wallet:1650,bolts:3,trips:1,cards:[1,1],level:[1],jobs:[2]};
  const g=game({width:320,height:568,data}),t=g.Trip,d=t.data;
  const points=t.spare(),offer=t.career.pack(),rate=t.rate();
  assert.equal(offer.count,4);
  assert.equal(offer.price,t.cost(0,1)+t.cost(0,2)+t.cost(0,3)+t.cost(1,0));
  assert.equal(offer.price,126);
  assert(!t.career.has('builds'));
  g.placeButtons();
  const tap=name=>g.button(name).click();
  tap('Open quests');
  g.window.bindHUDKeys();
  g.window.emit('keydown',{key:'Tab'});
  g.button('Review tune-up').focus();
  tap('Review tune-up');
  assert.equal(g.window.document.activeElement.title,'Cancel team build');
  tap('Cancel team build');
  assert.equal(g.window.document.activeElement.title,'Review tune-up');
  assert.equal(d.wallet,1650);
  tap('Review tune-up');
  tap('Fit team build');
  assert.equal(d.wallet,1524);
  assert.equal(d.bolts,3);
  assert.equal(t.spare(),points);
  near(t.rate(),rate*offer.ratio);
  assert(!t.career.fitPack(offer));
  assert(!t.career.pack());
  assert.deepEqual(Array.from(g.reload().Trip.data.level.slice(0,2)),[4,1]);
  const nearFee=game({data:{...data,earned:20000,wallet:19960}}).Trip;
  assert(!nearFee.career.pack());
});

test('Journey combines pending jobs, crew and stages with one save and no duplicate payout',()=>{
  const g=game({data:{cup:2,full:true,earned:1e6,km:60,level:[4,1,1],stageProgress:[4],progress:[12,8,3],crate:7,haul:180}});
  const t=g.Trip,d=t.data,r=t.career.rewards(),before=g.saved().revision;
  assert.equal(t.career.goal().id,'bank');
  assert.equal(t.career.goal().have,d.bolts);
  assert.equal(t.career.goal().need,6);
  assert.equal(r.total,5);
  assert.equal(r.bolts,13);
  const bolts=d.bolts;
  g.placeButtons();g.button('Open quests').click();g.button('Collect all').click();
  assert.equal(d.bolts,bolts+13);
  assert.equal(g.saved().revision,before+1);
  assert(!t.collectAll());
  assert.equal(g.reload().Trip.data.bolts,d.bolts);
});

test('a road test meters real drive CR, ignores cargo and never issues a second payout',()=>{
  const data={cup:1,km:24,explored:12,earned:3000,wallet:1650,bolts:3,trips:1,cards:[1,1],level:[1],jobs:[2]};
  for(const width of [320,568,1280]){
    const g=game({width,height:width===568?320:720,data}),t=g.Trip,d=t.data;
    g.placeButtons();
    d.boost=10;
    const start=t.dec(t.rate()/t.surge());
    for(const name of ['Open quests','Review tune-up','Fit team build'])g.button(name).click();
    const receipt=start+' > '+t.dec(t.rate()/t.surge())+' CR/s';
    assert.equal(t.notice.text,receipt);
    g.button('Test drive • '+receipt).click();
    const wallet=d.wallet;
    g.play(1);
    const meter=t.fitted.test;
    near(meter.cr,d.wallet-wallet);
    t.credit(300,true);
    near(meter.cr,d.wallet-wallet-300);
    assert.match(t.career.hud().label,/earned/);
    assert(!g.reload().Trip.fitted.test);
    g.setPause(true);
    const km=meter.km;
    g.play(10);assert.equal(meter.km,km);
    g.setPause(false);
    for(let n=0;n<1200&&t.fitted.test;n++)g.play(.05);
    assert.equal(t.fitted.test,null);
    assert(meter.km>=1);
    near(d.wallet,wallet+300+meter.cr)
  }
});

test('legacy bolt history distinguishes spent balances from pending cargo',()=>{
  for(const data of [{jobs:[1]},{records:[33000]},{seenBolts:true}]){
    const g=game({data}),t=g.Trip;
    assert.equal(t.data.bolts,0);
    assert(t.data.seenBolts);
    assert(t.save());
    assert(g.reload().Trip.data.seenBolts)
  }
  const t=game({data:{crate:2,trips:1}}).Trip;
  assert(!t.data.seenBolts);
  assert.equal(t.data.bolts,0)
});

test('a bend receipt delays the road test without paying twice or replaying a stale finish',()=>{
  for(const delay of [0,2,7]){
    const g=game({data:{full:true,earned:3000,level:[2,1],km:25}}),t=g.Trip,d=t.data;
    t.fitted.test={km:.999,cr:45};
    if(delay){
      d.charge=0;t.pace.window=1;assert(t.follow())
    }
    const wallet=d.wallet;
    t.tick(.05,.002);
    const expected='1 km  •  earned '+t.fmt(45+d.wallet-wallet)+' CR';
    assert.equal(t.fitted.test,null);
    if(delay)assert.match(t.notice.text,/charge/);
    g.wait(delay);t.tick(0,0);
    near(d.wallet,wallet+.05*t.rate());
    assert.equal(t.notice.text===expected,delay<6);
    const until=t.notice.until;
    g.wait(4);t.tick(0,0);
    assert.equal(t.notice.until,until)
  }
});

test('route income excludes a simultaneous FM star and Boost and shares the test receipt',()=>{
  const g=game({data:{full:true,earned:3000,km:25,level:[2,1]}}),t=g.Trip,d=t.data;
  const i=t.visible();
  d.visits[i]=d.air[d.station]=59.99;d.boost=9;
  const before=t.baseRate();
  t.fitted.test={km:.999,cr:45};
  t.tick(.05,.002);
  const delta=t.dec((t.baseRate()-before)/2);
  assert(t.notice.text.includes('star  +'+delta+' base CR/s\n1 km'));
  assert(t.notice.scenic);
  assert.equal(g.window.document.getElementById('receipt').textContent,t.notice.text);
  t.show('new action');
  assert(!t.notice.scenic)
});

test('repeated bend calls cannot prolong or resurrect a pending road result',()=>{
  const g=game({data:{full:true,earned:3000,km:25,level:[2,1]}}),t=g.Trip,d=t.data;
  t.fitted.test={km:1,cr:123};
  for(let i=0;i<7;i++){
    if(i===4)d.visits[t.visible()]=59.99;
    d.charge=0;t.pace.window=1;assert(t.follow());
    t.tick(.05,.002);
    assert.match(t.notice.text,/charge/);
    g.wait(1)
  }
  g.wait(1);t.tick(0,0);
  assert(!t.fitted.finish&&!t.fitted.star);
  assert.match(t.notice.text,/charge/)
});

test('veteran Journey separates pending rewards and Cup shortfall from a reset preview',()=>{
  for(const width of [320,568,1280]){
    const g=game({width,height:width===568?320:720,data:{full:true,cup:6,earned:5e7,km:900,
      wallet:37700000,bolts:2,crate:22,haul:360000,trips:102,level:[22,11],jobs:[40,20,11],progress:[999,999]}});
    const t=g.Trip,d=t.data,cr=t.quoteAll();
    assert.equal(t.career.hud().label,'collect 3');
    g.placeButtons();g.button('Open quests').click();
    const claim=g.button('Collect all');
    assert.match(claim['aria-description'],/24 bolts.*2 bolts held.*10 more bolts/);
    assert.equal(d.bolts,2);assert.equal(d.crate,22);
    claim.click();claim.click();
    assert.equal(d.wallet,37700000+cr);assert.equal(d.bolts,26);
    assert.equal(d.cup,6);assert.equal(d.season,0);
    g.button(t.series[6]+' requirements');
    assert.equal(g.reload().Trip.data.bolts,26)
  }
});

test('the collection quote includes veteran income changes between jobs, stages and Crew',()=>{
  for(const earned of [500,100000,5e7,1e12]){
    const g=game({data:{full:true,earned,wallet:250,cup:4,km:300,level:[9,3],
      jobs:[36,35,48],progress:[99,99,99],stageProgress:[30,30,30,30],trips:80,haul:5000,crate:6}});
    const t=g.Trip,quote=t.quoteAll(),before=t.data.wallet;
    assert.equal(t.data.wallet,before);assert(t.collectAll());
    near(t.data.wallet-before,quote);assert.equal(t.quoteAll(),0)
  }
});

test('the first Skill star is fixed on spend, survives a zero-balance reload and clears on ascension',()=>{
  const g=game({data:{full:true,earned:49,tourCR:49,wallet:10,km:12,cup:3}});
  const t=g.Trip;
  assert.equal(t.availablePoints(),0);t.credit(1);assert.equal(t.availablePoints(),1);
  assert(t.train(0));assert.equal(t.availablePoints(),0);assert(!t.train(0));
  const r=g.reload().Trip;
  assert.equal(r.data.tree[0],1);assert.equal(r.availablePoints(),0);
  assert(r.prestige());assert.equal(r.data.tree[0],0);assert.equal(r.availablePoints(),0)
});

test('a song unlocked just after a job waits for the bolt receipt',()=>{
  const g=game({data:{level:[1],progress:[2],explored:1.99,passExplore:0,km:2}});
  const t=g.Trip;
  assert(t.claim(0));
  t.data.explored=1.99;
  t.tick(.05,.02);
  assert.match(t.notice.text,/1 bolt/);
  g.wait(3);t.tick(0,0);
  assert.match(t.notice.text,/new song/);
  assert.equal(t.data.bolts,1)
});

test('route preview follows a deliberate pin through a real photograph, not a second Map prompt',()=>{
  const g=game({data:{cup:1,km:6.2,explored:6.2,earned:1350,wallet:350,level:[2],jobs:[1],cards:[1]}});
  const t=g.Trip,c=t.career;
  assert.equal(c.routeTask(1).icon,'camera');
  assert.equal(c.goal().action,'view route');
  assert(t.pin(1));g.play(6);
  assert.equal(c.goal().action,'show camera');
  assert.equal(c.hud().quest[1],'Tap camera');
  assert.equal(t.gallery(),1);assert(t.snap());
  assert.equal(c.routeTask(1).icon,'star');
  assert.equal(c.goal().id,'discoverCrew');
  assert.equal(g.reload().Trip.gallery(),2)
});

test('passive funding follows route and station stars without a second claim',()=>{
  const g=game({data:{full:true,level:[2,1,1],pin:1,earned:23000,wallet:1,km:20,cup:2,
    trips:1,bolts:6,cards:[1,1,1,1],jobs:[2,1,1],visits:[0,59],air:[57]}});
  const t=g.Trip,c=t.career,d=t.data;
  const rate=t.baseRate(),gain=t.starGain();
  assert.equal(c.goal().id,'scenic');assert.equal(c.goal().need,60);
  t.tick(1,0);
  near(t.baseRate(),rate+gain);assert.equal(t.mastery(),1);
  assert.equal(c.goal().id,'air');
  t.tick(2,0);near(t.baseRate(),rate+gain*2);
  assert.equal(t.mastery(),2);assert.equal(d.bolts,6);
  assert(t.save());assert.equal(g.reload().Trip.mastery(),2)
});

test('entry preview quotes the marginal improvement at all eight Cup prices',()=>{
  for(let cup=0;cup<8;cup++){
    const t=game({data:{full:true,cup,earned:1e12,wallet:1e10,km:5000,trips:100,bolts:100,cards:Array(160).fill(1)}}).Trip;
    const before=t.baseRate(),quote=parseFloat(t.career.cupGain());
    assert(t.promote());assert(Math.abs((t.baseRate()/before-1)*100-quote)<.006)
  }
});

test('the objective draws beside the wallet across compact and wide HUD layouts during notices',()=>{
  for(const width of [320,360,375,390,412,430,568,768,1024,1280,1366,1440,1920]){
    const g=game({width,height:width===568?320:720,data:{level:[2],km:6.2,explored:6.2,cup:1,jobs:[1],earned:1350,wallet:350,cards:[1]}});
    g.placeButtons();
    g.Trip.show('A receipt');
    g.window.Pixel.draw=()=>{};
    require('node:vm').runInContext("icon=()=>{};money(hw-margin,mt+4,min(235,hw*.425-margin*.35))",g.window);
    const b=g.button('Open quests');
    assert.match(b['aria-description'],/club 1\/2.*Photo.*pine/i);
    assert.match(b['aria-description'],/350 CR/);
  }
});

test('Quests, Tasks and Milestones stay in place and distinguish rewards from Cup entry',()=>{
  for(const width of [320,568,1280]){
    const g=game({width,height:width===568?320:720,data:{cup:1,km:8.9,explored:8.9,passExplore:0,earned:1500,wallet:500,level:[2],jobs:[1],cards:[1,1],progress:[3]}});
    const t=g.Trip;
    g.placeButtons();g.button('Open quests').click();
    const tabs=['Quests','Tasks','Milestones'];
    const coords=()=>tabs.map(n=>{const b=g.button(n).padBox;return [b.cx,b.cy,b.w,b.h]});
    const original=coords();
    assert.equal(t.career.goal().id,'discoverCrew');
    assert.match(t.career.goal().next,/2 bolts for Club/);
    for(const n of ['Tasks','Milestones','Quests']){
      g.button(n).click();
      assert.equal(g.button(n)['aria-current'],'page');
      assert.deepEqual(coords(),original);
      if(n==='Tasks')assert.match(g.button(n)['aria-description'],/Repeat/);
      if(n==='Milestones')assert.match(g.button(n)['aria-description'],/Cups won/);
      assert.equal(t.data.cup,1);assert.equal(t.data.bolts,0)
    }
    g.button('Tasks').click();g.button('Claim distance').click();
    assert.equal(t.data.bolts,1);assert.equal(t.data.cup,1)
  }
});

test('collection links name the actual milestone and a champion has no fictitious next entry',()=>{
  for(const cup of [0,1,8]){
    const g=game({width:320,height:568,data:{full:true,cup,won:cup===8,season:cup===8?3:0,
      km:900,earned:5e7,crate:22,haul:360000,trips:cup===1?0:102,jobs:[40,20,11],progress:[999,999],level:[22,11]}});
    g.placeButtons();g.button('Open quests').click();
    if(cup===8)g.button('view finish');
    else{
      g.button('Collect all').click();
      g.button((cup?'club':'rookie')+' requirements').click();
      assert.equal(g.button('Milestones')['aria-current'],'page')
    }
    for(const b of g.window.document.getElementById('controls').children)
      assert.doesNotMatch(b.title,/view cups?|view jobs|view tour|undefined/i)
  }
});

test('Tasks docks below collection and separates pending payouts from Crew dispatch',()=>{
  for(const [width,height] of [[320,568],[390,844],[568,320],[1280,720]]){
    const g=game({width,height,data:{cup:2,full:true,earned:1e6,wallet:500,km:60,level:[4,1,1],
      stageProgress:[4],progress:[12,8,3],bolts:2,crate:7,haul:180}});
    const t=g.Trip,d=t.data,quote=t.quoteAll(),kits=g.Service.state.kits;
    g.placeButtons();g.button('Open quests').click();g.button('Tasks').click();
    const claim=g.button('Collect all'),nav=g.button('Tasks').padBox,action=claim.padBox;
    assert(nav.h>=44&&nav.w>=44);
    if(width!==568)assert(nav.cy-nav.h/2>=action.cy+action.h/2);
    assert.match(claim['aria-description'],/3 tasks.*1 stage.*crew.*CR.*13 bolts.*1 kit/);
    assert.match(g.button('Claim distance')['aria-description'],/Ready.*CR and 1 bolt/);
    assert.throws(()=>g.button('Next goal'));
    const store=g.window.localStorage,save=store.setItem;
    store.setItem=()=>{throw Error('quota')};
    claim.click();
    assert.deepEqual([d.wallet,d.bolts,d.crate,g.Service.state.kits],[500,2,7,kits]);
    store.setItem=save;
    const tap=(b,timeStamp)=>b.emit('click',{detail:1,clientX:action.cx,clientY:action.cy,timeStamp});
    tap(g.button('Collect all'),1000);
    tap(g.button('View crew'),1100);
    assert.deepEqual([d.wallet,d.bolts,d.crate,g.Service.state.kits],[500+quote,15,0,kits+1]);
    assert.equal(g.button('Boost').padBox.cx<action.cx,true);
    tap(g.button('View crew'),1600);
    assert.equal(d.run,-1);
    g.button('Send recon');
    assert.equal(g.reload().Trip.data.bolts,15)
  }
});

test('Club cruise comparisons match real purchases across both orders and exclude temporary boosts',()=>{
  const data={cup:1,km:24,explored:12,earned:3000,wallet:1650,bolts:3,trips:1,cards:[1,1],level:[1],jobs:[2]};
  for(const torqueFirst of [false,true]){
    const g=game({data}),t=g.Trip,c=t.career,d=t.data,points=t.availablePoints();
    const offer=c.pack(),f=c.clubForecast(offer);
    assert.equal(f.net,322);
    assert.equal(Math.ceil(f.payback),28);
    assert(!f.saveFirst);
    d.boost=4;
    near(c.clubForecast(offer).rate,f.rate);
    near(c.clubForecast(offer).tuned,f.tuned);
    d.boost=0;
    if(torqueFirst){
      assert(t.train(0));near(t.rate(),f.torque);
      const next=c.clubForecast(c.pack());
      assert(t.career.fitPack(c.pack()));near(t.rate(),next.tuned)
    }else{
      assert(c.fitPack(offer));
      near(t.rate(),f.tuned);
      assert.equal(Math.round(d.wallet-data.wallet+60*t.rate()),f.net);
      const next=c.clubForecast().torque;
      assert(t.train(0));near(t.rate(),next)
    }
    assert.deepEqual([d.wallet,d.bolts,t.availablePoints()],[1524,3,points-1]);
    near(g.reload().Trip.rate(),t.rate())
  }
  const g=game({data}),t=g.Trip,o=t.career.pack();
  t.data.wallet=19990;
  assert(t.career.clubForecast(o).saveFirst);
  assert.equal(t.career.pack(),null);
  t.data.bolts=2;
  assert.equal(t.career.clubForecast(o),undefined)
});

test('Club test hands off to the real distance task without issuing a bonus',()=>{
  for(const overlap of [false,true]){
    const g=game({data:{cup:1,km:24,earned:3000,wallet:1650,bolts:3,trips:1,cards:[1,1],level:[4],jobs:[2]}});
    const t=g.Trip,d=t.data;
    t.fitted.test={km:.999,cr:45};
    d.progress[0]=1;
    if(overlap)t.show('Bend call','#fff',3);
    const wallet=d.wallet;
    t.tick(.05,.002);
    near(d.wallet-wallet,.05*t.rate());
    assert.equal(t.career.hud().label,'1 km complete');
    if(overlap)assert.equal(t.notice.text,'Bend call');
    g.wait(6);
    assert.match(t.career.hud().label,/m to task/);
    d.crate=2;assert(!t.career.hud().task);d.crate=0;
    d.progress[0]=2;
    assert.equal(t.career.hud().label,'Claim distance');
    const before=d.wallet,amount=t.reward(0);
    g.placeButtons();g.button('Open quests').click();
    g.button('Claim distance').click();
    assert.equal(d.bolts,4);
    near(d.wallet,before+amount);
    assert(!t.claim(0));
    assert(!t.career.hud().task);
    assert.equal(g.reload().Trip.data.jobs[0],3)
  }
});

test('Club distance reward stays available after failed storage and credits the third task once',()=>{
  const g=game({width:320,height:568,data:{cup:1,km:24,explored:12,earned:3000,wallet:1650,bolts:3,trips:1,cards:[1,1],level:[1],jobs:[2],progress:[2],charge:100}});
  const t=g.Trip,d=t.data,points=t.availablePoints(),pay=t.reward(0);
  g.placeButtons();g.button('Open quests').click();g.button('Tasks').click();
  const store=g.window.localStorage,write=store.setItem;
  store.setItem=()=>{throw Error('quota')};
  g.button('Claim distance').click();
  assert.deepEqual([d.wallet,d.bolts,d.jobs[0],t.availablePoints()],[1650,3,2,points]);
  store.setItem=write;
  assert.match(g.button('Claim distance')['aria-description'],/Ready/);
  g.button('Claim distance').click();g.button('Claim distance').click();
  assert.deepEqual([d.wallet,d.bolts,d.jobs[0],t.availablePoints(),d.boost],[1650+pay,4,3,points+1,0]);
  assert.match(g.window.document.getElementById('receipt').textContent,/\+1 Skill star/);
  assert.equal(g.reload().Trip.data.bolts,4)
});

test('combined Tasks receipt matches the quote with fractional starting credits',()=>{
  const g=game({data:{wallet:1759.03,tourCR:3000,cup:5,km:240,explored:240,earned:1e7,crate:7,haul:180,charge:100,progress:[12,8,3],level:[1],jobs:[3]}});
  const t=g.Trip,quote=t.quoteAll(),before=t.data.wallet;
  g.placeButtons();g.button('Open quests').click();g.button('Tasks').click();
  g.button('Collect all').click();
  near(t.data.wallet-before,quote);
  assert(t.notice.text.startsWith('+'+t.fmt(quote)+' CR'));
  assert.match(g.window.document.getElementById('receipt').textContent,/\+2 Skill stars/)
});

test('Skill reward opens a preview only and failed training can retry before repeat protection',()=>{
  for(const cup of [1,5]){
    const g=game({width:320,height:568,data:{cup,km:240,explored:cup===1?12:80,earned:3000,wallet:1650,bolts:3,trips:1,cards:[1,1],level:[1],jobs:[2],progress:[2]}});
    const t=g.Trip,d=t.data;
    g.placeButtons();g.button('Open quests').click();g.button('Tasks').click();
    g.button('Claim distance').click();
    assert.match(g.button('skills')['aria-description'],/Preview/);
    const points=t.availablePoints(),wallet=d.wallet;
    d.boost=10;
    g.button('skills').click();
    assert.equal(d.tree[0],0);
    const current=t.rate()/t.surge(),after=t.dec(current*1.16);
    assert(g.button('Learn torque')['aria-description'].includes('Cruise '+t.dec(current)+' to '+after+' CR/s'));
    const tap=timeStamp=>{
      const b=g.button('Learn torque');
      b.emit('click',{detail:1,timeStamp,clientX:b.padBox.cx,clientY:b.padBox.cy})
    };
    const store=g.window.localStorage,write=store.setItem;
    store.setItem=()=>{throw Error('quota')};tap(1000);
    assert.equal(t.availablePoints(),points);
    assert.equal(d.tree[0],0);
    store.setItem=write;tap(1100);tap(1200);
    assert.equal(d.tree[0],1);
    assert.equal(t.dec(t.rate()/t.surge()),after);
    assert.equal(t.availablePoints(),points-1);
    assert.equal(d.wallet,wallet);
    assert.match(g.window.document.getElementById('receipt').textContent,/Skill star spent/);
    tap(1900);assert.equal(d.tree[0],2);
    assert.equal(g.reload().Trip.data.tree[0],2)
  }
});

test('Focus preview matches measured manual timing and changes a real edge shot',()=>{
  for(let i=0;i<=4;i++){
    const g=game({unlocked:true,data:{earned:1e7,builds:[[0,i]]}});
    const t=g.Trip;
    let ms=0;
    for(let j=0;j<2000;j++){
      g.drive.time=j/1000;
      if(t.perfect())ms++
    }
    assert(Math.abs(t.focusMs()-ms)<=1);
    g.drive.time=Math.acos(.4)/1.52;
    assert(t.snap());
    assert.equal(t.data.cards[0],i?2:1)
  }
});

test('Reserve credits the forecast share of a matched absence and extends the cap',()=>{
  function away(rank,seconds){
    const g=game({unlocked:true,data:{earned:1e6,wallet:0,builds:[[0,0,rank]]}});
    assert(g.Trip.save());
    return g.reload(seconds).Trip
  }
  const a=away(0,3600),b=away(1,3600);
  near(a.data.wallet/.35,b.data.wallet/.42);
  assert.match(b.notice.away.title,/42% away/);
  assert(b.train(2));
  assert.match(b.notice.away.title,/42% away/);
  assert.match(away(0,36000).notice.away.title,/8h credit limit/);
  assert.match(away(1,36000).notice.away.title,/9h credit limit/)
});

test('new-run CR banks progress without advertising inaccessible stars or inheriting veteran ranks',()=>{
  const g=game({data:{format:2,season:3,won:true,cup:8,full:true,earned:4e14,tourCR:4e14,
    medals:3,perks:[5,4,2],builds:[[2]],jobs:[9],trips:10,cards:Array(32).fill(1)}});
  const t=g.Trip,store=g.window.localStorage,write=store.setItem;
  const balance=t.availablePoints(),award=t.legacy.award();
  assert(balance>0);
  store.setItem=()=>{throw Error('quota')};
  assert(!t.prestige());
  assert.deepEqual([t.data.medals,t.data.tree[0],t.availablePoints()],[3,2,balance]);
  store.setItem=write;
  assert(t.prestige());
  assert.deepEqual([t.data.medals,t.skillTotal(),t.availablePoints(),t.data.tree.some(Boolean)],[3+award,0,0,false]);
  t.credit(3823);
  assert.equal(t.rank(),7);
  assert(t.save());
  const h=g.reload(),r=h.Trip;
  assert(!r.career.tab(1));
  assert.equal(r.availablePoints(),0);
  assert(!r.train(0));
  assert(r.buy(0));
  h.play(40);
  assert(r.claim(0));
  h.play(125);
  assert(r.promote());
  assert.equal(r.availablePoints(),0);
  h.play(330,2);
  assert(r.career.tab(1));
  const earned=r.availablePoints();
  assert.equal(earned,r.rank()+Math.floor(r.jobsDone()/3));
  assert(earned>=7&&r.train(0));
  assert.equal(h.reload().Trip.availablePoints(),earned-1)
});

test('reviewing full Auto slots cannot train Mechanic through a fast repeat or held pointer',()=>{
  const g=game({width:320,height:568,unlocked:true,data:{full:true,cup:4,earned:1e8,wallet:15000,
    level:[8,4],builds:[[0,0,1,0,0,1,0,0,1]],target:0}});
  g.placeButtons();g.button('Garage').click();g.button('navigator').click();
  const review=g.button('View Mechanic slots'),d=g.Trip.data;
  const tap=timeStamp=>({clientX:review.padBox.cx,clientY:review.padBox.cy,detail:1,button:0,pointerId:7,timeStamp});
  review.emit('click',tap(1000));
  const learn=g.button('Learn mechanic');
  learn.emit('click',tap(1100));
  learn.emit('pointerdown',tap(1200));
  learn.emit('click',tap(1700));
  assert.equal(d.tree[8],1);
  learn.emit('click',tap(2000));
  assert.equal(g.reload().Trip.data.tree[8],2);
  assert.deepEqual(Array.from(d.autos),[0])
});

test('manual camera handoff keeps Club progress on the road and in Quests without buying a camera',()=>{
  const g=game({width:320,height:568,data:{cup:1,km:4.2,explored:4.2,level:[1],jobs:[1],earned:1400,wallet:400}});
  const t=g.Trip,d=t.data;
  g.placeButtons();g.button('Open quests').click();g.button('show camera').click();
  assert.equal(t.career.hud().id,'print0');
  g.button('Open quests').click();g.button('show camera');
  g.button('Back to drive').click();
  assert.equal(d.wallet,400);
  assert.equal(t.gallery(),0);
  t.notice.camera.until=0;
  assert.equal(t.career.hud().id,'print0');
  assert.equal(t.career.goal().id,'garage2');
  t.aimCamera(true);
  const pay=Math.max(1,Math.round(t.rate()*t.photoFactor()*(t.perfect()?12:4)));
  assert(t.snap());assert(!t.snap());
  assert.equal(d.wallet,400+pay);
  assert.equal(t.notice.print,0);
  assert.match(t.notice.text,/Club prints 1\/2/);
  assert.deepEqual([...t.career.hud().quest],['Club 1/2','1800m to Map']);
  t.photograph();assert(!t.snap());
  const h=g.reload(),r=h.Trip;
  assert.equal(r.gallery(),1);assert.equal(r.data.level[2],0);
  assert.equal(r.data.wallet,400+pay);assert.equal(r.data.progress[1],1);
  h.play(85);
  assert.equal(r.career.quest().action,'show camera');
  assert(h.drive.auto);assert(r.snap());assert.equal(r.gallery(),2)
});

test('an automatic first print pays once without a manual postcard overlay',()=>{
  const g=game({data:{cup:1,km:5,explored:5,level:[1,0,1],earned:1400,wallet:400}});
  const t=g.Trip,d=t.data,pay=Math.max(1,Math.round(t.rate()*t.photoFactor()*2));
  assert(t.snap(true));assert(!t.snap(true));assert.equal(d.wallet,400+pay);
  assert.equal(t.gallery(),1);assert.equal(t.notice.print,null);
  assert.equal(d.shot,0);
  assert.match(t.notice.text,/Club prints 1\/2/)
});

test('Crew unlock preserves the missing Club route and its optional automatic camera',()=>{
  for(const km of [8.99,9,19]){
    const g=game({data:{cup:1,passExplore:0,km,explored:km,earned:1850,wallet:730,level:[1],jobs:[1],cards:[1]}});
    const t=g.Trip;
    assert.equal(t.career.quest().action,'view route');
    g.placeButtons();g.button('Open quests').click();
    g.button('view dash cam');g.button('view route').click();
    assert.equal(t.data.pin,-1);assert.equal(t.data.wallet,730)
  }
});

test('the Club print stays visible before a song and neither reward repeats',()=>{
  const g=game({data:{cup:1,passExplore:0,km:9.1,explored:9.1,earned:1850,wallet:730,level:[1],jobs:[1],cards:[1]}});
  const t=g.Trip;
  assert(t.pin(1));g.play(6);assert(t.snap());assert(!t.snap());
  const until=t.notice.until;
  t.tick(.05,10.1-t.data.explored);
  assert(t.ownsSong(9));assert.equal(t.notice.until,until);
  assert.match(t.notice.text,/Club prints 2\/2/);
  g.wait(3.1);t.tick(0,0);
  assert.match(t.notice.text,/new song/);
  const end=t.notice.until;
  g.wait(4);t.tick(0,0);assert.equal(t.notice.until,end);
  t.save();const r=g.reload().Trip;
  assert.equal(r.gallery(),2);assert(r.ownsSong(9));assert.equal(r.data.progress[1],1)
});

test('first Recon quotes real duration, holds no pending funds and survives an away return',()=>{
  const g=game({data:{km:9.2,explored:9.2,cup:1,cards:[1,1],level:[1],earned:1400,jobs:[1],progress:[8]}});
  const t=g.Trip,d=t.data,goal=t.career.quest;
  assert.equal(goal().have,0);assert.equal(goal().need,3);
  assert.match(goal().hint,/2 min.*2 bolts/);
  assert.match(goal().next,/Task ready.*1 bolt/);
  d.tree[5]=1;assert.match(goal().hint,/108s/);d.tree[5]=0;
  const storage=g.window.localStorage,write=storage.setItem;
  storage.setItem=()=>{throw Error('full')};
  assert(!goal().run());assert.equal(d.run,-1);assert.equal(d.left,0);
  storage.setItem=write;
  assert(goal().run());assert(!t.notice.failed);assert.equal(d.left,120);assert(!t.send(0));
  assert.equal(d.bolts,0);assert.equal(goal().action,'claim task');
  assert(t.claim(0));assert.equal(goal().have,1);
  const h=g.reload(180),r=h.Trip;
  assert.equal(r.data.bolts,1);assert.equal(r.data.crate,2);
  assert(r.collect());assert(!r.collect());assert.equal(h.reload().Trip.data.bolts,3)
});

test('Club early, quarter and halfway tune choices shorten funding at ordinary prices without spending stars or bolts',()=>{
  const g=game({data:{cup:1,km:24,explored:12,earned:6500,wallet:1999,bolts:3,trips:1,cards:[1,1],level:[4,1],jobs:[2]}});
  const t=g.Trip,c=t.career,d=t.data;
  for(const threshold of [2000,5000,10000]){
    d.wallet=threshold-1;assert(!c.pack());
    d.wallet=threshold;
    const offer=c.pack(),points=t.spare(),f=c.clubForecast(offer);
    assert.equal(offer.count,4);
    assert((f.gap+offer.price)/f.tuned<f.gap/f.rate);
    assert(c.fitPack(offer));assert(!c.fitPack(offer));assert(!c.pack());
    assert.equal(d.wallet,threshold-offer.price);assert.equal(d.bolts,3);
    assert.equal(t.spare(),points);near(t.rate(),f.tuned);
    assert.deepEqual(g.saved().level,[...d.level])
  }
  assert.deepEqual([...g.reload().Trip.data.level],[...d.level]);
  d.wallet=19990;assert(!c.pack())
});

test('short landscape preserves a failed cargo claim with an inline retry state',()=>{
  const g=game({width:568,height:320,data:{cup:1,km:14,explored:12,level:[1],cards:[1,1],trips:1,crate:2,haul:72,bolts:1,earned:2000}});
  const t=g.Trip,s=g.window.localStorage,write=s.setItem;
  s.setItem=()=>{throw Error('full')};
  assert(!t.collect());assert(t.notice.failed);assert.equal(t.data.crate,2);assert.equal(t.data.bolts,1);
  s.setItem=write;assert(t.collect());assert(!t.notice.failed);assert(!t.collect());assert.equal(g.reload().Trip.data.bolts,3)
});

test('the Club road quotes the reviewed tune with or without a spent Torque star and still permits saving',()=>{
  for(const trained of [false,true]){
    const g=game({width:320,height:568,reducedMotion:true,data:{cup:1,km:32,explored:20,earned:8000,wallet:1999,level:[4,1],jobs:[2],cards:[1,1],bolts:3,trips:1}});
    const t=g.Trip,d=t.data,c=t.career;
    if(trained)assert(t.train(0));
    assert(!c.hud().fund);
    for(const [wallet,cost] of [[2000,347],[5000,734],[10000,1247]]){
      d.wallet=wallet;
      const h=c.hud(),offer=c.quest().offer,rate=t.rate();
      assert.equal(offer.price,cost);assert.equal(h.checkpoint,cost);
      assert.equal(h.ratio,wallet/20000);
      assert.equal(h.quest[0],'Tune '+cost+' CR');
      assert.equal(d.wallet,wallet);
      assert(c.fitPack(offer));assert(!c.fitPack(offer));
      assert.equal(d.wallet,wallet-cost);
      assert.equal(h.quest[1],'+'+Math.round((t.rate()/rate-1)*100)+'% CR/s');
      assert(!c.hud().fund)
    }
    d.wallet=20000;
    assert.equal(c.quest().action,'buy club cup');assert.equal(d.bolts,3);
    assert(t.promote());assert.equal(d.bolts,0);
    g.placeButtons();g.button('Open quests').click();
    assert.throws(()=>g.button('view dash cam'));
    g.button('Free practice');assert(!g.Rally.running());assert.equal(d.bolts,0);
    g.button('Back to drive').click();g.button('Open quests').click();
    g.button('view dash cam');assert.equal(d.level[2],0)
  }
});

test('legacy early builds never displace a faster direct Club saving path',()=>{
  for(const wallet of [19500,19990]){
    const g=game({width:320,height:568,data:{cup:1,skillPass:true,km:50,explored:45,earned:26000,wallet,level:[4,1],jobs:[2],cards:[1,1],bolts:3,trips:1}});
    const c=g.Trip.career;
    assert(c.clubForecast(c.quest().offer).saveFirst);
    assert.equal(c.hud().quest[0],'Club fund');
    assert(!c.hud().fund);
    g.placeButtons();g.button('Open quests').click();g.button('view skills')
  }
});

test('landscape Rally preview absorbs a repeated or held tap over a paid entry',()=>{
  const g=game({width:568,height:320,data:{cup:2,km:32,explored:20,passExplore:0,cards:[1,1],earned:25000,wallet:1000,bolts:1,trips:1,level:[4,1],jobs:[2]}});
  g.placeButtons();
  const link=g.button('Rally');
  const tap=timeStamp=>({clientX:link.padBox.cx,clientY:link.padBox.cy,detail:1,button:0,pointerId:7,timeStamp});
  link.emit('click',tap(1000));
  const paid=g.button('Enter Rally for 1 bolt');
  paid.emit('click',tap(1100));
  paid.emit('pointerdown',tap(1200));paid.emit('click',tap(1800));
  paid.emit('pointerdown',tap(1900));paid.emit('click',tap(2200));
  assert.equal(g.Trip.data.bolts,1);assert(!g.Rally.running());
  g.button('Free practice').click();assert(g.Rally.running());assert.equal(g.Trip.data.bolts,1)
});

test('the same tap at 600 ms can start free practice but cannot buy a paid race',()=>{
  const g=game({width:568,height:320,data:{cup:2,km:32,explored:20,passExplore:0,cards:[1,1],earned:25000,wallet:1000,bolts:1,trips:1,level:[4,1],jobs:[2]}});
  g.placeButtons();
  const link=g.button('Rally');
  const tap=timeStamp=>({clientX:link.padBox.cx,clientY:link.padBox.cy,detail:1,button:0,pointerId:7,timeStamp});
  link.emit('click',tap(1000));
  const free=g.button('Free practice');
  free.emit('click',tap(1300));assert(!g.Rally.running());
  g.button('Enter Rally for 1 bolt').emit('click',tap(1600));assert(!g.Rally.running());
  free.emit('pointerdown',tap(1600));free.emit('click',tap(1650));assert(g.Rally.running());assert.equal(g.Trip.data.bolts,1)
});

test('Club keeps the automatic postcard goal through Map and never spends the photo',()=>{
  const g=game({data:{cup:1,km:4.2,explored:4.2,earned:1400,wallet:400,level:[1,0,1],jobs:[1]}});
  const t=g.Trip;
  assert.equal(t.career.hud().quest[0],'club 0/2');
  g.play(25);
  assert.equal(t.gallery(),1);
  assert.equal(t.career.hud().quest[0],'Club 1/2');
  assert.match(t.career.hud().quest[1],/m to Map/);
  g.play(60);
  assert.equal(t.career.quest().action,'show camera');
  assert.match(t.career.hud().quest[1],/Auto/);
  g.play(12);
  assert.equal(t.gallery(),2);assert.equal(t.data.pin,-1);
  t.save();assert.equal(g.reload().Trip.gallery(),2)
});

test('a photo unlocking the dash cam credits once and leads the unlock receipt',()=>{
  const g=game({data:{cup:1,km:4.2,explored:4.2,earned:89,wallet:40,level:[1],jobs:[1]}});
  const t=g.Trip,pay=Math.round(t.rate()*t.photoFactor()*(t.perfect()?12:4));
  assert(t.snap());assert(!t.snap());
  assert.match(t.notice.text,/Club prints 1\/2/);
  assert.equal(t.data.wallet,40+pay);
  g.wait(3.1);t.tick(0,0);
  assert.match(t.notice.text,/dash cam/);
  t.save();assert.equal(g.reload().Trip.data.wallet,40+pay)
});

test('one Club action spans dispatch, Task, away cargo and entry with no shortcut race',()=>{
  for(const first of [true,false]){
    const a=game({width:320,height:568,data:{cup:1,km:20,explored:20,earned:23000,wallet:21000,level:[1],jobs:[1],progress:[8],cards:[1,1]}});
    const t=a.Trip,c=t.career;
    a.placeButtons();
    assert.throws(()=>a.button('Review task rewards'));
    assert.equal(c.hud().quest[0],'Club 0/3');
    assert(c.quest().run());assert(!t.send(0));
    assert.equal(c.quest().action,'claim task');
    assert.equal(c.hud().ready,true);
    if(first){
      assert(c.quest().run());assert(!t.claim(0));
      assert.match(c.hud().quest[1],/2 pending/);
      assert.equal(c.hud().ready,false)
    }
    const back=a.reload(180),r=back.Trip,d=r.data;
    back.placeButtons();
    assert.equal(d.bolts,Number(first));assert.equal(d.crate,2);
    assert.equal(r.career.hud().quest[1],'Collect +2');
    assert.throws(()=>back.button('Review crew cargo'));
    const storage=back.window.localStorage,write=storage.setItem;
    storage.setItem=()=>{throw Error('full')};
    assert(!r.career.quest().run());assert.equal(d.bolts,Number(first));assert.equal(d.crate,2);
    storage.setItem=write;
    assert(r.career.quest().run());assert(!r.collect());
    if(!first){
      assert.equal(r.career.hud().quest[0],'Club 2/3');
      assert(r.career.quest().run())
    }
    assert.equal(d.bolts,3);
    const wallet=d.wallet;
    assert(r.promote());assert(!r.promote());near(d.wallet,wallet-20000);
    const saved=back.reload().Trip.data;
    assert.equal(saved.bolts,0);assert.equal(saved.cup,2)
  }
});

test('fully funded Club still identifies its required first trip without counting a fourth bolt',()=>{
  const g=game({data:{cup:1,km:20,explored:20,earned:23000,wallet:21000,level:[1],jobs:[1],progress:[8],cards:[1,1],bolts:3}});
  const t=g.Trip,c=t.career;
  assert(!t.eligible());assert.equal(c.hud().quest[0],'Club trip');
  assert.match(c.quest().next,/1 trip required/);
  assert(c.quest().run());assert.equal(c.quest().action,'view crew');
  assert.equal(t.data.bolts,3);assert(!t.promote())
});

test('Touring separates funding from 55 km, protects the entry fee and retries a blocked tune once',()=>{
  const g=game({data:{cup:2,km:24,passKm:0,oldPlate:0,won:false,full:false,explored:24,earned:24000,wallet:1999,bolts:6,trips:1,cards:[1,1,1,1],level:[4,1],jobs:[2],records:[47000]}});
  const t=g.Trip,c=t.career,d=t.data,s=g.window.localStorage,write=s.setItem;
  assert.equal(t.targets()[0][2],55);assert(!c.pack());
  d.wallet=2000;d.bolts=5;assert(!c.pack());d.bolts=6;
  const offer=c.quest().offer,f=c.clubForecast(offer);
  assert.equal(offer.price,347);assert(!f.saveFirst);
  const before=[...d.level];
  s.setItem=()=>{throw Error('full')};
  assert(!c.fitPack(offer));assert.deepEqual([...d.level],before);assert.equal(d.wallet,2000);
  s.setItem=write;assert(c.fitPack(offer));assert(!c.fitPack(offer));near(t.rate(),f.tuned);
  const after=g.reload().Trip.data;
  assert.equal(after.wallet,1653);assert.equal(after.bolts,6);assert.deepEqual([...after.level],[...d.level]);
  d.wallet=79999;assert(!c.pack());
  d.wallet=80000;assert(!t.eligible());assert.equal(c.quest().id,'drive')
});

test('funded Touring leads to a repair or a 55 km cruise and a failed repair never spends the shortcut',()=>{
  const data={cup:2,passKm:0,passExplore:0,won:false,full:false,km:46,explored:46,
    earned:160000,wallet:130000,bolts:6,trips:1,cards:[1,1,1,1],level:[4,1],jobs:[2],records:[47000]};
  const g=game({data}),t=g.Trip,d=t.data,s=g.Service;
  assert(t.career.pack());assert.equal(t.career.quest().id,'drive');assert.equal(t.career.quest().hint,'Cruise 9 km');
  assert(!t.eligible());g.play(18,5);assert(s.pending());
  assert.equal(t.career.quest().action,'open pit');
  while(s.task())assert(s.act(s.targets()[0]));
  const storage=g.window.localStorage,write=storage.setItem;
  const state=()=>JSON.stringify([d.wallet,d.earned,d.tourCR,d.bolts,d.cut,d.stageProgress,s.state.kits,s.state.levels,s.record()]);
  const before=state();
  storage.setItem=()=>{throw Error('full')};
  assert(!s.test());assert.equal(state(),before);assert(t.notice.failed);assert(!t.eligible());
  storage.setItem=write;assert(s.test());assert(!s.test());assert.equal(d.bolts,7);assert.equal(s.state.kits,1);
  const back=g.reload().Trip;assert.equal(back.career.distance(2),44);assert(back.eligible());
  assert(back.promote());assert(!back.promote());assert.equal(back.data.bolts,1);
  const idle=game({data:{...data,km:54.99}});
  assert(!idle.Trip.eligible());idle.play(1,10);assert(idle.Trip.eligible());
  assert.equal(game({data:{...data,passKm:21}}).Trip.career.distance(2),20)
});

test('after collection a sole Sport blocker goes straight to its activity without spending',()=>{
  for(const [change,label] of [
    [{cards:Array(7).fill(1)},'Find missing print'],
    [{trips:0},'View crew trips'],
    [{bolts:0},'View bolt tasks'],
    [{},'sport requirements']
  ]){
    const g=game({width:320,height:568,unlocked:true,data:{full:true,cup:3,earned:1e8,wallet:30300000,
      bolts:20,km:180,trips:4,level:[36,28,6,12,12,12],cards:Array(8).fill(1),progress:[99,99,99],...change}});
    g.placeButtons();g.button('Open quests').click();g.button('Collect all').click();
    const d=g.Trip.data,held=()=>[d.wallet,d.bolts,d.cup,d.pin,d.station,d.trips,d.left,g.Trip.gallery()];
    const before=held();
    g.button(label).click();
    assert.deepEqual(held(),before);
    if(change.cards)g.button('Drive for print');
    if(!Object.keys(change).length)g.button('Buy cup')
  }
});

test('station save keys preserve the original ordered titles',()=>{
  const files='velocity-drift speed-trial midnight-ridge street-arcade midnight-drift ridge-racer blue-bird-flight street-deck apex-shift speed-rally cyber-scene daybreak distant-surface drifting-currents dusty-groove fast-rally funk-royale human-unity keep-it-up kick-drum-pulse atmospheric-drift cyber-pulse dark-flow drift-away glitch-dream resonant-horizon'.split(' ');
  const tracks=game().Radio.tracks;
  assert.deepEqual(Array.from(tracks,t=>t.title),'Velocity Drift|Speed Trial|Midnight Ridge|Street Arcade|Midnight Drift|Ridge Racer|Blue Bird Flight|Street Deck|Apex Shift|Speed Rally|Cyber Scene|Daybreak|Distant Surface|Drifting Currents|Dusty Groove|Fast Rally|Funk Royale|Human Unity|Keep It Up|Kick Drum Pulse|Atmospheric Drift|Cyber Pulse|Dark Flow|Drift Away|Glitch Dream|Resonant Horizon'.split('|'));
  assert.deepEqual(Array.from(tracks,t=>t.file),files.map(key=>'music/'+key+'.mp3'))
});
