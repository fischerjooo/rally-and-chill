'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {game}=require('./fixtures/game.cjs');

function boot(g=game()){
  const w=g.window;
  const guide=vm.runInContext(`
    ui.createLinearGradient=()=>({addColorStop(){}});
    ui.save=ui.restore=()=>{};
    canvas=()=>({getContext:()=>({fillRect(){},clearRect(){}})});
    Pixel.draw=()=>{};
    Guide.start();placeButtons();bindHUDKeys();Guide
  `,w);
  const title=()=>w.document.getElementById('coach').textContent;
  const menu=()=>vm.runInContext('menu',w);
  const tap=label=>g.button(label).click();
  const tick=seconds=>{
    g.wait(seconds);
    if(menu()==='welcome')guide.draw(true,w.performance.now());
    else guide.popup(w.performance.now())
  };
  return {...g,guide,title,menu,tap,tick}
}

test('welcome can finish unattended or skip immediately without granting a mechanic',()=>{
  for(const skip of ['tap','keyboard','idle','manual']){
    const g=boot(game({reducedMotion:skip==='idle'}));
    assert.equal(g.menu(),'welcome');
    assert.match(g.title(),/Welcome/);
    if(skip==='tap')g.tap('Skip intro');
    if(skip==='keyboard')g.window.emit('keydown',{key:'Escape'});
    if(skip==='idle')for(let i=0;i<4;i++)g.tick(4.5);
    if(skip==='manual'){
      g.tap('Show me');assert.match(g.title(),/Earn CR/);
      g.tap('Next');assert.match(g.title(),/12 CR/);
      g.tap('Next');assert.match(g.title(),/1 km/);
      g.tap('Drive')
    }
    assert.equal(g.menu(),'home');
    assert.equal(g.Trip.data.earned,0);
    assert.equal(g.Trip.career.has('garage'),false);
    assert.equal(boot(g.reload()).menu(),'home')
  }
});

test('returning drivers, offline returns and retirement have no duplicate lessons',()=>{
  const existing=boot(game({data:{earned:7000,km:8,level:[1],cup:1,jobs:[1]}}));
  assert.equal(existing.menu(),'home');
  assert(existing.Trip.data.lessons.includes('radio'));
  assert(!existing.Trip.data.lessons.includes('pit'));
  const away=boot(existing.reload(3600));
  assert.equal(away.menu(),'home');
  assert(away.Trip.career.has('pit'));
  away.tick(.1);
  assert.equal(away.title(),'Unlocked crew +5 more. Quests  >  Unlocks');
  assert(away.Trip.data.lessons.includes('pit'));
  const high=boot(game({unlocked:true,data:{season:0,cup:3,records:[44000,50000],stars:[1,3]}}));
  assert(high.Trip.prestige());
  assert(high.Trip.data.lessons.includes('plus'));
  high.tick(.1);
  assert.match(high.title(),/tuning/);
  assert(high.Trip.reset());
  assert.equal(high.Trip.data.lessons.length,0);
  assert.equal(boot(high.reload()).menu(),'home')
});

test('feature hints wait for the road, are seen once and follow purchases',()=>{
  const g=boot();
  g.tap('Skip intro');g.play(13,10);
  g.placeButtons();g.window.emit('keydown',{key:'b'});g.tick(3);
  assert.equal(g.Trip.data.lessons.length,0);
  g.tap('Back to drive');g.tick(.1);
  assert.match(g.title(),/garage.+engine/);
  assert.deepEqual([...g.Trip.data.lessons],['garage']);
  g.Trip.save();
  const next=boot(g.reload());
  next.tick(.1);
  assert(!next.title());
  next.play(60,1);
  assert(!next.Trip.career.has('jobs'));
  assert(next.Trip.buy(0));next.tick(.1);
  assert.match(next.title(),/distance task.+bolt/);
  next.setPause(true);
  for(let n=0;n<40;n++)next.tick(.2);
  assert.equal(next.Trip.data.lessons.length,2)
});

test('the path explains the whole career without granting locked controls or spending CR',()=>{
  for(const [width,height] of [[320,568],[568,320],[390,844],[1280,720]]){
    const g=boot(game({width,height,data:{level:[1],earned:40,wallet:28,km:1}}));
    const {tap,guide,Trip:t}=g;
    const before=JSON.stringify(t.data);
    tap('Open quests');tap('Unlock guide');
    const visited=new Set();
    for(let i=0;i<guide.path.length;i++){
      const label=vm.runInContext("buttons.find(b=>b.padBox.id.startsWith('mile') && b.title.startsWith('Explain')).title",g.window);
      visited.add(label);
      vm.runInContext('Book.draw()',g.window);
      for(const b of g.window.document.getElementById('controls').children){
        const {cx,cy,w,h}=b.padBox;
        assert(cx-w/2>=-.1&&cy-h/2>=-.1&&(cx+w/2)*g.scale<=width+.1&&(cy+h/2)*g.scale<=height+.1,b.title)
      }
      tap('Next milestone')
    }
    assert.equal(visited.size,guide.path.length-2);
    assert(guide.path.every(row=>guide.hints[row[0]]&&guide.gate(row)));
    tap('Back to quests');tap('Back to drive');
    assert.equal(before,JSON.stringify(t.data));
    assert(!g.Rally.unlocked(0));assert(!t.career.has('camera'))
  }
});

test('fast returning drivers see the next earned feature and true exploration distance',()=>{
  const fresh=boot();fresh.tap('Skip intro');
  const g=boot(fresh.reload(3600)),{Trip:t,guide}=g;
  assert(Math.abs(t.data.km-86/3)<.001&&t.data.explored===1);
  assert(t.buy(0));
  const camera=guide.path.find(p=>p[0]==='camera');
  assert.match(guide.gate(camera),/1 task/);
  assert.equal(guide.pendingAction('jobs'),'claim bolt');
  assert(t.claim(0));
  assert.equal(guide.gate(camera),'1 / 1.8 km');
  g.tick(.1);
  assert(!g.title());
  g.play(40,1);g.tick(.1);
  assert.match(g.title(),/cockpit/);
  assert(!g.title().includes('bolt'));
  assert(guide.complete('jobs'))
});

test('first drive starts automatically, with the longer tour available on request',()=>{
  const auto=boot();
  auto.tick(6.6);
  assert.equal(auto.menu(),'home');
  assert.equal(boot(auto.reload()).menu(),'home');
  const tour=boot();
  tour.tap('Show me');
  tour.tick(3.2);
  assert.match(tour.title(),/Earn CR/);
  tour.tick(1.2);
  assert.match(tour.title(),/12 CR/);
});

test('reduced motion drivers can read a requested lesson at their own pace',()=>{
  const g=boot(game({reducedMotion:true}));
  g.tap('Show me');
  g.tick(30);
  assert.match(g.title(),/Earn CR/);
  g.tap('Next');
  g.tick(30);
  assert.match(g.title(),/12 CR/);
  g.tap('Skip intro');
  assert.equal(g.menu(),'home');
});

test('returning to a tip leaves time to reread it without losing the controls',()=>{
  const g=boot();
  g.tap('Show me');g.tap('Next');g.tap('Previous tip');
  g.tick(30);assert.match(g.title(),/Earn CR/);
  g.tap('Next');g.tick(30);assert.match(g.title(),/12 CR/);
  g.tap('Next');g.tap('Drive');assert.equal(g.menu(),'home');
});

test('keyboard navigation holds the tour and moves one lesson in either direction',()=>{
  const g=boot(),press=key=>g.window.emit('keydown',{key});
  press('Tab');g.button('Show me').focus();g.tick(10);
  assert.equal(g.menu(),'welcome');
  press('ArrowRight');press('ArrowRight');g.tick(10);
  assert.match(g.title(),/12 CR/);
  press('ArrowLeft');g.tick(10);assert.match(g.title(),/Earn CR/);
  g.button('Previous tip').focus();
  press('ArrowLeft');press('ArrowLeft');g.tick(10);
  assert.match(g.title(),/Welcome/);
  assert.equal(g.window.document.activeElement.title,'Show me');
  press('ArrowRight');assert.equal(g.window.document.activeElement.title,'Next');
  press('Escape');assert.equal(g.menu(),'home');
});

test('a grouped return opens Path on the first new lesson once, then the next goal',()=>{
  for(const [width,height] of [[320,568],[1280,720]]){
    const g=boot(game({width,height,data:{earned:7000,km:8,level:[1],cup:1,jobs:[1]}}));
    g.Trip.save();
    const away=boot(g.reload(3600));
    away.tick(.1);
    assert.equal(away.title(),'Unlocked crew +5 more. Quests  >  Unlocks');
    const before=JSON.stringify(away.Trip.data);
    away.tap('Open quests');away.tap('Unlock guide');
    assert(away.button('Explain crew'));
    assert(away.button('Explain pit stop'));
    assert(!away.guide.teaching);
    away.tap('Next milestone');
    assert(away.button('Explain skills'));
    away.tap('Back to quests');away.tap('Unlock guide');
    assert(away.button('Explain NG+ preview'));
    assert.equal(JSON.stringify(away.Trip.data),before)
  }
});

test('an early sprint win keeps the return summary and frees guidance after the receipt',()=>{
  const g=boot(game({data:{earned:7000,km:8,level:[1],cup:1,jobs:[1]}}));
  g.Trip.save();
  const a=boot(g.reload(3600)),s=a.Service,t=a.Trip;
  const report=t.notice.away,until=t.notice.until;
  assert(report);
  Object.assign(s.state,{next:.5,trips:0,wins:2,event:null});
  s.tick(.5);
  assert.equal(s.event().kind,'sprint');
  assert.equal(t.notice.away,report);
  assert.equal(t.notice.until,until);
  a.placeButtons();
  a.tap('Sprint boost');
  assert(s.event().won);
  s.tick(3);a.tick(3);
  assert(!a.guide.teaching);
  s.tick(1.5);a.tick(1.5);
  assert(s.event().won);
  assert.match(a.title(),/crew.*5 more/i);
  assert(!s.challenge('boost'));
  assert.equal(t.data.bolts,1);
  assert.equal(s.state.kits,1)
});

test('a missed sprint reserves guidance until expiry and grants nothing',()=>{
  const g=boot(game({data:{earned:7000,km:8,level:[1],cup:1,jobs:[1]}}));
  g.Trip.save();
  const a=boot(g.reload(3600)),s=a.Service;
  Object.assign(s.state,{next:.5,trips:0,event:null});
  s.tick(.5);
  a.setPause(true);a.tick(5);
  assert(!a.guide.teaching);
  a.setPause(false);
  s.tick(19.9);a.tick(19.9);
  assert(s.roadCard());
  assert(!a.guide.teaching);
  s.tick(.2);a.tick(.2);
  assert(!s.roadCard());
  assert(a.guide.teaching);
  assert.equal(a.Trip.data.bolts,0)
});

test('first hire connects the real call gate to the speed control without paying for waiting',()=>{
  const g=game({data:{km:2,explored:2,earned:160,wallet:140,level:[2],jobs:[1]}});
  const t=g.Trip,hints=vm.runInContext('Guide.hints',g.window);
  assert.match(hints.boost,/100%/);
  assert.match(t.career.hud().label,/boost/);
  assert(t.buy(1));
  assert.match(t.career.hud().label,/calls.*2\.6 km/);
  assert.match(t.career.goal().next,/Tap car/);
  assert.match(hints.boost,/calls.*CR.*charge/);
  assert(!t.follow());
  g.play(10);
  assert.equal(t.data.charge,0);
  assert.equal(t.pace.window,0);
  for(let i=0;i<300&&!t.pace.window;i++)g.play(.1);
  assert(t.pace.window>0);
  assert(!t.career.hud().label.includes('calls'));
  const wallet=t.data.wallet;
  assert(t.follow());assert(t.data.wallet>wallet);
  assert(!t.follow());
});

test('a rapid repeat on a filling bend cannot spend the new Boost',()=>{
  const g=game({unlocked:true,data:{charge:94,level:[1,1]}});
  const t=g.Trip;
  g.placeButtons();
  const tap=timeStamp=>g.button('Boost').emit('click',{detail:1,clientX:285,clientY:530,timeStamp});
  t.pace.turn=1;t.pace.window=4;
  tap(1000);
  assert.equal(t.data.charge,100);
  const paid=t.data.wallet;
  tap(1229);
  assert.equal(t.data.charge,100);
  assert.equal(t.data.boost,0);
  assert.equal(t.data.wallet,paid);
  tap(1600);
  assert.equal(t.data.charge,0);
  assert(t.data.boost>0);
});

test('road test labels the existing Boost control only for an available action',()=>{
  for(const width of [320,568,1280]){
    const g=game({width,height:width===568?320:720,unlocked:true,data:{charge:100,level:[4,1]}});
    const t=g.Trip,w=g.window,words=[];
    boot(g);
    w.Pixel.draw=(_,s)=>words.push(s);
    t.fitted.test={km:0,cr:0};
    const draw=()=>{words.length=0;vm.runInContext('home(performance.now())',w)};
    t.pace.turn=1;t.pace.window=4;
    draw();assert(words.includes('Boost'));assert(!words.includes('Bend'));
    assert(t.boost());
    // A concurrent Sprint receipt occupies a separate area.
    g.Service.roadCard=()=>({kind:'sprint',won:true,left:2});
    draw();assert(words.includes('Bend'));
    t.pace.turn=0;
    draw();assert(!words.includes('Bend'));assert(words.includes('+CR'));
    assert(t.follow());
    draw();assert(!words.includes('+CR'));assert(!t.follow());
  }
});

test('Club skips duplicate practice and prestige hints in the live region while retaining both guide entries',()=>{
  const g=boot(game({data:{cup:2,km:20,explored:20,earned:23000,level:[4],trips:1,cards:[1,1],jobs:[2]}}));
  const d=g.Trip.data;
  d.lessons=g.guide.path.map(row=>row[0]).filter(id=>id!=='rally'&&id!=='ascend');
  for(let j=0;j<2;j++){
    g.tick(.1);
    assert.doesNotMatch(g.title()||'',/NG\+|next car|practice/)
  }
  assert(d.lessons.includes('rally')&&d.lessons.includes('ascend'));
  assert.equal(g.Trip.career.quest().id,'practice')
});

test('direct focus on Skip intro preserves native Enter and Space without a prior Tab',()=>{
  for(const key of ['Enter',' ']){
    const g=boot(),skip=g.button('Skip intro');
    skip.focus();
    g.window.emit('keydown',{key,preventDefault(){assert.fail('native button activation intercepted')}});
    assert.match(g.title(),/Welcome/);
    skip.click();
    assert.equal(g.menu(),'home')
  }
});

test('the lesson keeps one deliberate engine purchase separate from navigating tips',()=>{
  const g=boot(game({reducedMotion:true})),d=g.Trip.data;
  g.tap('Show me');g.tap('Next');g.tap('Next');
  d.earned=d.wallet=11;g.tick(.1);
  assert.throws(()=>g.button('Fit engine 12 CR'));
  d.earned=d.wallet=12;g.tick(.1);
  assert.equal(d.level[0],0);
  const buy=g.button('Fit engine 12 CR');
  assert.match(buy['aria-description'],/0[.]65 CR[/]s.*6 km/);
  buy.click();buy.click();
  assert.equal(g.menu(),'home');
  assert.equal(d.wallet,0);
  assert.equal(g.reload().Trip.data.level[0],1)
});
