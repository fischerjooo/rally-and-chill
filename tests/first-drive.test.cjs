'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {game,near}=require('./fixtures/game.cjs');

const controls=g=>{
  g.placeButtons();
  return g.window.document.getElementById('controls').children.map(b=>b.title);
};
function noModes(g){
  const {Trip:t,Service:s,Rally:r}=g;
  g.window.bindHUDKeys();
  for(const key of ['g','p','w','v','r','s','h','f','x','d','c','+'])g.window.emit('keydown',{key});
  const device={mapping:'standard',index:0,axes:[0,0,0,0],buttons:{}};
  g.window.navigator={getGamepads:()=>[device]};
  const poll=()=>g.GamepadInput.poll(g.window.performance.now());
  poll();
  for(const i of [0,2,3,4,5,7,8]){
    device.buttons[i]={value:1};poll();
    device.buttons[i]={value:0};poll();
  }
  assert(!r.start(0,false)&&!r.start(0,true)&&!r.unlocked(0));
  assert(!t.snap()&&!t.snap(true)&&!t.tune(10)&&!t.pin(0));
  assert(!t.buy(1)&&!t.buy(2)&&!t.send(0)&&!t.boost()&&!t.career.pack());
  assert(!t.stages.choose(0)&&!t.stages.ready()&&!t.train(0));
  assert(!s.pending()&&!s.event()&&!s.task()&&!s.loss());
  assert.deepEqual([g.drive.cam,g.look.zoom,g.drive.burst,t.gallery()],[0,1,0,0]);
  assert.deepEqual(controls(g),t.career.tab(0)?[t.data.level[0]?'Garage':'Buy engine','Drive settings']:['Drive settings']);
}

test('even a long idle return must earn every mode, beginning with a single engine',()=>{
  let g=game({width:320,height:568});
  noModes(g);
  g=g.reload(8*3600);
  const {Trip:t,Service:s}=g,c=t.career;
  assert(t.data.wallet>1000&&t.data.km>200);
  noModes(g);
  assert(!t.claim(0));
  assert(t.buy(0)&&t.claimable(0));
  assert.deepEqual(controls(g),['Garage','Claim bolt','Drive settings','Open quests']);
  g.play(150,1);
  assert(!c.has('camera')&&!c.has('boost')&&!c.has('cups')&&!t.promote());
  assert(t.claim(0)&&c.has('camera'));
  g.play(120,1);
  assert(c.has('boost')&&c.has('cups')&&!c.has('photo')&&!t.snap());
  assert(t.promote()&&t.snap());
  t.photograph();
  assert(c.tab(6)&&!c.tab(4)&&!c.tab(5));
  const until=km=>{for(let n=0;n<400&&t.data.explored<km;n++)g.play(1,1);near(Math.floor(t.data.explored*10)/10,km)};
  until(6);
  assert(t.pin(1)&&!t.pin(2)&&!t.tune(1));
  until(7);
  assert(t.tune(1)&&!t.tune(2)&&!t.send(0));
  until(9);
  assert(t.send(0)&&!c.has('pit')&&!s.pending());
  until(11);
  assert(!s.pending()&&c.pitCount()===1);
  g.play(16,1);
  assert(s.available(0)&&s.record().lesson&&s.task().points.length===1);
  assert(!s.event()&&!c.stages()&&!c.has('ascend')&&!g.Rally.unlocked(0));
  g.play(400,1);
  assert(c.events()&&c.has('skills')&&c.has('shop')&&!g.Rally.unlocked(0));
  assert(controls(g).includes('Take postcard')&&!controls(g).includes('Rally'));
  assert(t.data.explored===20&&c.pitCount()===1);
});

test('early Touring keeps exploration until a deliberate new run',()=>{
  let g=game({data:{full:false,cup:2,km:198,passExplore:0,explored:34,earned:1e6,wallet:1e6,
    level:[1],bolts:12,trips:2,cards:[1,1,1,1]}});
  const t=g.Trip;
  assert(t.career.has('rally')&&t.career.stages()&&!t.career.has('builds'));
  assert(g.Rally.unlocked(0)&&!g.Rally.unlocked(1));
  assert(t.promote());
  assert.equal(g.Service.openCount(),2);
  assert(t.prestige());
  g=g.reload();
  assert.equal(g.Trip.data.km,0);
  assert.equal(g.Trip.data.explored,0);
  assert(!g.Trip.career.has('builds'));
  assert.equal(g.Service.openCount(),0);
  g.Trip.data.cup=2;g.Trip.career.explore(34);assert.equal(g.Service.openCount(),2);
  g.play(210,1);
  assert(g.Trip.career.has('builds'));
  assert.equal(g.Service.openCount(),3);
  assert(!g.Trip.career.part(9));
});

test('a different tab erasing the save also releases a zoomed classic camera and locked actions',()=>{
  const g=game({unlocked:true,data:{km:200,earned:50000,cup:3,level:[1]}});
  g.zoomCamera(4);
  assert(g.look.zoom>1);
  g.hide(true);
  const current=g.reload();
  assert(current.Trip.reset());
  g.hide(false);
  noModes(g);
  noModes(g.reload());
});

test('an unattended old repair never penalizes a newly reset driver',()=>{
  const g=game({data:{won:false,earned:67,km:1.72,wallet:67,repairs:{format:2,
    records:[{active:true,wear:.8,step:0,bits:0}],next:8,event:{kind:'sprint',left:9}}}});
  noModes(g);
  assert(!g.Service.record().active);
  assert.equal(g.Service.state.next,15);
  g.play(180,1);
  noModes(g);
});

test('first fit keeps both the next goal and the next purchase in reach',()=>{
  const g=game({width:320,height:568}),t=g.Trip;
  g.play(13,1);g.placeButtons();
  g.button('Buy engine').click();
  assert(!t.can(0));
  g.button('Garage').click();
  assert.throws(()=>g.button('Drive to first task'));
  assert.match(g.button('Buy engine')['aria-description'],/m to a bolt/);
  g.button('Back to drive').click();
  g.play(30,1);g.placeButtons();
  g.button('Garage').click();
  g.button('View first task').click();
  g.button('claim task').click();
  assert.equal(t.data.bolts,1);
  assert(!t.claim(0));
});

test('the compact garage quotes the next engine level and its real income gain',()=>{
  const g=game({width:320,height:568,data:{earned:60,wallet:60}}),t=g.Trip;
  g.window.bindHUDKeys();g.placeButtons();g.window.emit('keydown',{key:'b'});
  g.button('Buy engine').click();
  const quote=()=>g.button('Buy engine')['aria-description'];
  assert.match(quote(),/16 credits.*level 2.*0\.65 credits per second/i);
  assert.match(quote(),/92 kilometres per hour.*level 4/i);
  const rate=t.rate(),speed=t.cruiseSpeed(),wallet=t.data.wallet;
  g.button('Buy engine').click();
  near(t.rate()-rate,.65);assert.equal(t.cruiseSpeed(),speed);
  assert.equal(wallet-t.data.wallet,16);
  assert.match(quote(),/28 credits.*level 3.*0\.65 credits per second/i);
  g.button('Buy engine').click();
  assert.match(quote(),/level 4.*adds 1 kilometre per hour/i);
});

test('a temporary boost never increases the quoted permanent engine benefit',()=>{
  const g=game({data:{earned:13,wallet:1,level:[1]}});
  g.Trip.data.boost=5;
  assert(g.Trip.gain(0)>.65);
  g.placeButtons();g.button('Garage').click();
  assert.match(g.button('Buy engine')['aria-description'],/0\.65 credits per second/);
});

test('the compact garage keeps its purchase and × targets thumb-sized',()=>{
  for(const [width,height] of [[320,568],[568,320],[390,844]]){
    const g=game({width,height,data:{earned:28,wallet:16,level:[1]}});
    g.placeButtons();g.button('Garage').click();
    for(const name of ['Buy engine','Back to drive']){
      const {w,h}=g.button(name).padBox;
      assert(w>=44&&h>=44,name+' '+width+'×'+height);
    }
  }
});

test('the first priced fit keeps driving and cannot spend twice',()=>{
  const g=game({width:320,height:568,data:{wallet:60,earned:60}});
  g.placeButtons();
  const fit=g.button('Buy engine');
  assert.match(fit['aria-description'],/12 credits.*0.65.*6 kilometres/);
  fit.click();fit.click();
  assert.equal(g.Trip.data.wallet,48);
  assert.equal(g.Trip.cruiseSpeed(),92);
  assert.equal(g.reload().Trip.data.level[0],1);
  g.button('Garage').click();
  assert.match(g.button('Buy engine')['aria-description'],/16 credits/);
});

test('an unsaved first engine keeps the original car and balance for retry',()=>{
  const g=game({data:{wallet:12,earned:12}}),store=g.window.localStorage,write=store.setItem;
  store.setItem=()=>{throw Error('quota')};
  assert(!g.Trip.buy(0));
  assert.equal(g.Trip.data.wallet,12);assert.equal(g.Trip.data.level[0],0);
  assert.equal(g.Trip.cruiseSpeed(),86);
  assert.match(g.Trip.notice.text,/try again/);
  store.setItem=write;
  assert(g.Trip.buy(0));assert.equal(g.reload().Trip.data.level[0],1);
});

test('an old tab cannot fit over a newer garage or change its own paint',()=>{
  const g=game({unlocked:true,data:{wallet:10000,earned:10000}}),t=g.Trip;
  const winner={...g.saved(),revision:g.saved().revision+1,wallet:450};
  g.window.localStorage.setItem('watchorama.roadbook.v1',JSON.stringify(winner));
  const before=JSON.stringify(t.data);
  assert(!t.buy(9));
  assert.match(t.notice.text,/reload first/);
  assert.equal(JSON.stringify(t.data),before);
  assert.deepEqual(g.saved(),winner);
});

test('queued repeat taps use input time and leave a later Garage press available',()=>{
  const g=game({width:320,height:568,data:{wallet:60,earned:60}});
  g.placeButtons();
  const tap=(name,timeStamp)=>g.button(name).emit('click',{detail:1,clientX:24,clientY:530,timeStamp});
  g.wait(1);
  tap('Buy engine',1000);
  g.wait(.85);
  tap('Garage',1150);
  assert.equal(g.Trip.data.wallet,48);
  assert.equal(g.reload().Trip.data.level[0],1);
  tap('Garage',1500);
  assert.match(g.button('Buy engine')['aria-description'],/16 credits/);
});

test('first distance payout replaces the meter once and keeps Jobs accessible',()=>{
  const g=game({width:320,height:568,data:{earned:60,km:1,level:[1],progress:[1]}});
  const t=g.Trip;
  assert(controls(g).includes('Open quests'));
  const claim=g.button('Claim bolt'),before=t.data.wallet,payout=t.reward(0);
  assert(claim.padBox.w>=44&&claim.padBox.h>=44);
  assert.match(claim["aria-description"],/credits and one bolt/);
  const store=g.window.localStorage,write=store.setItem;
  store.setItem=()=>{throw Error("quota")};
  claim.click();
  assert.deepEqual([t.data.wallet,t.data.bolts,t.data.jobs[0]],[before,0,0]);
  assert(t.claimable(0));
  store.setItem=write;
  claim.click();claim.click();
  assert.equal(t.data.wallet,before+payout);
  assert.match(g.window.document.getElementById('receipt').textContent,/Rookie/);
  assert.match(g.button('Open quests')['aria-label'],/Quest.*Rookie cup/i);
  assert.equal(t.data.bolts,1);
  assert.equal(g.reload().Trip.data.jobs[0],1);
  assert(!controls(g).includes('Claim bolt'));
  t.data.progress[0]=2;
  assert(!controls(g).includes('Claim bolt'));
  assert(t.claimable(0));
});

test('the first fitted engine accelerates promptly toward its new cruise speed',()=>{
  for(const start of [12,17,30,36]){
    const g=game();
    g.play(start,60);
    const before=g.drive.speed;
    assert(g.Trip.buy(0));
    g.play(.5,60);
    assert(g.drive.speed-before>4,'slow response at '+start);
    assert.equal(g.Trip.cruiseSpeed(),92);
    assert.match(g.Trip.notice.text,/cruise.*92 km\/h/);
    g.play(1,60);
    assert.equal(g.drive.pickup,0);
  }
});

test('fast taps retain visual feedback until click without acting on release',()=>{
  const g=game({unlocked:true}),queue=[];
  g.window.requestAnimationFrame=fn=>queue.push(fn);
  g.placeButtons();
  const b=g.button('Garage'),touch={button:0,pointerType:'touch'};
  const tap=()=>{
    for(const e of ['pointerdown','pointerup','lostpointercapture','pointerleave'])b.emit(e,touch)
  };
  tap();
  assert.equal(b['data-press'],'');
  assert.equal(g.button('Garage'),b);
  queue.shift()();
  assert.equal(b['data-press'],'');
  queue.shift()();
  assert.equal(b['data-press'],undefined);
  tap();
  b.emit('pointerdown',touch);
  while(queue.length)queue.shift()();
  assert.equal(b['data-press'],'');
  b.emit('pointercancel',touch);
  assert.equal(b['data-press'],undefined);
  b.emit('pointerdown',{button:0,pointerType:'mouse'});
  b.emit('pointerleave',{pointerType:'mouse'});
  assert.equal(b['data-press'],undefined);
  tap();
  b.click();
  assert.equal(b['data-press'],undefined);
  assert(g.button('Back to drive'))
});

test('Rookie stays central across cockpit and Boost unlocks, including a late first claim',()=>{
  for(const km of [1,1.8,2.6,3.1]){
    const g=game({data:{earned:150,wallet:138,km,explored:km,level:[1],progress:[1]}});
    const t=g.Trip;
    assert(t.claim(0));assert(!t.claim(0));
    const a=g.reload(),c=a.Trip.career;
    assert.equal(c.has('camera'),km>=1.8);
    assert.equal(c.has('boost'),false); // unclaimed first task caps exploration at the cockpit
    c.explore(km-a.Trip.data.explored);assert.equal(c.has('boost'),km>=2.6);
    assert.equal(c.hud().quest[0],'Rookie cup');
    assert.match(c.hud().quest[1],/183\/1000 CR/);
    a.placeButtons();a.button('Open quests').click();a.button('Review engine').click();
    a.button('Back to drive').click();
    assert.deepEqual([a.Trip.data.wallet,a.Trip.data.bolts],[183,1])
  }
});

test('the second task funds Rookie without replacing its price or understating owned bolts',()=>{
  for(const km of [3,5]){
    const g=game({data:{km,explored:km,earned:400,wallet:360,level:[1],jobs:[1],progress:[2],bolts:1}});
    const t=g.Trip,c=t.career;
    assert.equal(c.hud().quest[1],'360/1000 CR');
    g.placeButtons();g.button('Open quests').click();
    const claim=g.button('claim task'),reward=t.reward(0);
    claim.click();claim.click();
    assert.equal(t.data.bolts,2);assert.equal(t.data.wallet,360+reward);
    assert.equal(c.goal().title,'Entry costs 1 bolt');
    assert.equal(c.hud().quest[1],(360+reward)+'/1000 CR');
    assert.equal(g.reload().Trip.data.bolts,2)
  }
});

test('Rookie keeps spending optional and drops the review when saving reaches entry sooner',()=>{
  for(const wallet of [20,990,1001]){
    const g=game({data:{wallet,earned:1200,km:2,explored:2,bolts:2,jobs:[2],level:[1]}});
    const c=g.Trip.career;
    assert.equal(c.goal().action,wallet===20?'Review engine':null);
    assert.equal(c.hud().quest[1],wallet>1000?'2000 m left  •  postcards':wallet+'/1000 CR');
    assert.equal(g.Trip.data.bolts,2)
  }
});
