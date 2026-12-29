'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {game, near} = require('./fixtures/game.cjs');

const click = (game, ...labels) => {
  for (const label of labels) game.button(label).emit('click');
};

test('a pre-season save keeps its progress and locked cars cannot be selected', () => {
  const tab = game({data:{earned:8000, wallet:72, cup:2, level:[4], km:11, seconds:472, builds:[[2]]}});
  const t = tab.Trip;
  assert.equal(t.data.season, 0);
  assert.equal(t.data.tourCR, 8000);
  assert.equal(t.data.tourTime, 472);
  assert.equal(t.data.tree[0], 2);
  assert.equal(t.data.level[0], 4);
  assert.equal(t.requiredCups(), 3);
  assert.equal(t.canPrestige(), false);
  assert.equal(t.prestige(), false);
  assert.equal(t.legacy.award(), 0);
  assert.equal(t.legacy.select(1), false);
  assert.equal(t.legacy.train(0), false);
  assert.equal(tab.reload().Trip.data.km, 11);
});

test('reviewing and cancelling New Game+ does nothing, then retirement banks only career progress', () => {
  const tab = game({data:{
    earned:1e6, wallet:2e5, km:29, bolts:10, cup:3, jobs:[3], builds:[[1]],
    level:[5,2], shop:[4], trips:3, run:0, left:11, charge:60, boost:5,
    cards:[2,1], prints:{0:'data:image/jpeg;base64,ZmFrZQ=='}, air:[430], visits:[240],
    station:2, song:{file:'music/speed-trial.mp3',seconds:95}, pin:1, music:false, pace:1, tourTime:1234,
    finishes:[1,1,1], stage:2, stageProgress:[2,3,1],
    repairs:{format:2, records:[{active:true,wear:.66}], levels:[1,2,1,1,1], kits:3}
  }});
  tab.placeButtons();
  const t = tab.Trip, d = t.data;
  const before = tab.saved();
  click(tab, 'Open quests','New Game+','Review New Game+','Cancel New Game+');
  assert.deepEqual(tab.saved(), before);
  assert.equal(t.legacy.award(), 2);
  click(tab, 'Review New Game+', 'Start New Game+');
  assert.equal(t.data, d, 'UI and service references must keep pointing to the same object');
  assert.equal(d.model, 1);
  assert.equal(t.prestige(), false);
  const next = tab.reload();
  const {Trip, Service} = next;
  const s = Trip.data;
  assert.equal(s.season, 1);
  assert.equal(Trip.requiredCups(), 4);
  assert.equal(s.trophies, 3);
  assert.equal(s.best, 1234);
  assert.equal(s.medals, 2);
  assert.equal(s.earned, 0);assert.equal(s.pastCR,1e6);
  assert.equal(Trip.gallery(), 0);
  assert.equal(s.prints[0], before.prints[0]);
  assert.equal(s.air[0], 0);
  assert.equal(s.visits[0], 0);
  assert.equal(s.pin, -1);
  assert.equal(next.drive.pace, 0);
  assert.equal(next.Radio.playing, false);
  assert.equal(next.Radio.index, 0);
  assert.equal(next.Radio.position, 0);
  assert.equal(next.Radio.station, 0);
  assert.equal(Service.crew(), 0);
  assert.equal(Service.pending(), 0);
  assert.equal(Service.state.kits, 0);
  assert.equal(s.run, -1);
  for (const key of ['km','cup','bolts','trips','charge','boost','wallet','tourCR','tourTime'])
    assert.equal(s[key], 0, key);
  for (const key of ['stageProgress','finishes','level','tree','jobs','shop'])
    assert.ok(s[key].every(n => n===0), key);
  assert.equal(Trip.prestige(), false);
  near(Trip.photoFactor(), 1.5);
  next.placeButtons();
  click(next,'Open quests','New Game+','Legacy tuning','Upgrade power','Confirm power');
  assert.equal(next.saved().medals, 1);
  assert.equal(next.saved().perks[0], 1);
  assert.equal(Trip.legacy.select(2), false);
  assert.equal(Trip.legacy.select(0), true);
  near(Trip.photoFactor(), 1);
  near(Trip.legacy.bonus(), 1.5 * 1.15);
  assert.equal(next.reload().Trip.data.model, 0);
});

test('a full series rewards extra medals and models have distinct play styles', () => {
  const {Trip:t} = game({data:{cup:8, season:2, finishes:[9], perks:[1], medals:2}});
  assert.equal(t.requiredCups(), 5);
  assert.equal(t.legacy.award(), 1 + 3 + 3 + 2);
  assert.equal(t.prestige(), true);
  assert.equal(t.data.medals, 11);
  assert.equal(t.data.perks[0], 1);
  assert.equal(t.data.model, 3);
  near(t.surge(), 2.8);
  assert(t.legacy.select(2));
  near(t.surge(), 2);
  near(t.awayRate(), .55);
  assert(t.legacy.train(1));
  assert.equal(t.cap(), 9);
  near(t.awayRate(), .59);
  assert(t.legacy.train(2));
  near(t.journeyTime(0), 120 * .96);
  assert.equal(t.legacy.select(4), false);
  assert.equal(t.legacy.train(-1), false);
  assert.equal(game({data:{season:12}}).Trip.requiredCups(), 8);
});

test('a failed save cannot consume a season or mint medals', () => {
  const tab = game({data:{earned:2e5, wallet:100, cup:3}});
  const before = tab.saved();
  tab.window.localStorage.setItem = () => { throw Error('QuotaExceededError'); };
  assert.equal(tab.Trip.prestige(), false);
  assert.equal(tab.Trip.data.wallet, 100);
  assert.equal(tab.Trip.data.cup, 3);
  assert.equal(tab.Trip.data.season, 0);
  assert.equal(tab.Trip.data.medals, 0);
  assert.deepEqual(tab.saved(), before);
});

test('an old tab cannot save over a later season, even after its own autosave', () => {
  const old = game({data:{earned:2e5, wallet:600, cup:3}});
  const active = old.reload();
  assert(active.Trip.prestige());
  const retired = active.saved();
  old.play(6, 5);
  old.Trip.save();
  assert.equal(active.saved().season, retired.season);
  assert.equal(active.saved().medals, retired.medals);
  old.hide(true);
  old.hide(false);
  assert.equal(old.Trip.data.season, 1);
  assert.equal(old.Trip.data.model, 1);
});

test('offline distance counts toward one tracked stage with a single payout across restarts', () => {
  const tab = game({unlocked:true});
  tab.play(5, 5);
  tab.Trip.save();
  const returning = tab.reload(9*3600);
  const {Trip:t, Service:s} = returning;
  near(t.data.km, tab.Trip.data.km + 8*86/3);
  near(t.data.progress[0], t.data.km);
  assert(t.stages.ready());
  const before=t.data.wallet, prize=t.stages.reward(0);
  returning.placeButtons();
  click(returning,'Open quests','Rally stages','Claim stage');
  near(t.data.wallet, before+prize);
  assert.equal(t.data.bolts, 3);
  assert.equal(s.state.kits, 1);
  assert.equal(t.stages.count(), 1);
  const reloaded = returning.reload();
  assert.equal(reloaded.Trip.stages.claim(), false);
  reloaded.setPause(true);
  near(reloaded.reload(1e4).Trip.data.km, t.data.km);
});

test('changing contracts keeps partial work and only matching, manual objectives score', () => {
  const tab = game({unlocked:true});
  const {Trip:t, Service:s} = tab;
  tab.play(15, 5);
  const km = t.data.stageProgress[0];
  assert(t.stages.choose(2));
  assert.equal(s.challenge('photo'), false);
  assert(s.challenge('boost'));
  assert.equal(s.challenge('boost'), false);
  assert(t.stages.choose(1));
  assert(t.snap(true));
  t.photograph();
  assert.equal(t.data.stageProgress[1], 0);
  for (let i=0; i<30 && !t.perfect(); i++) tab.play(.1,10);
  assert(t.perfect());
  assert(t.snap());
  t.photograph();
  assert(t.stages.choose(3));
  assert.equal(s.test(), false);
  while (s.task()) assert(s.act(s.targets()[0]));
  assert(s.test());
  assert.equal(s.test(), false);
  const restored = tab.reload().Trip;
  assert.deepEqual([...restored.data.stageProgress],[km,1,1,1]);
  assert.equal(restored.stages.claim(), false);
  assert.equal(restored.stages.choose(9), false);
  assert.equal(restored.data.stage, 3);
});

test('after Evolution the two-clear sponsor rotates without blocking retirement', () => {
  const tab = game({data:{season:3,cup:8,finishes:[0,0,1],stage:2,stageProgress:[0,0,2]}});
  const t = tab.Trip, L = t.legacy;
  assert.equal(L.featured(), 2);
  assert(t.canPrestige());
  assert.equal(L.award(), 3);
  assert(t.stages.claim());
  assert.equal(L.sponsor(), 2);
  assert.equal(L.award(), 5);
  const next=tab.reload().Trip;
  assert.equal(next.legacy.award(), 5);
  assert(next.prestige());
  assert.equal(next.data.medals, 5);
  assert.equal(next.legacy.featured(), 0);
  assert.equal(next.legacy.sponsor(), 0);
  assert.equal(next.legacy.award(), 0);
  for(const [season,stage] of [[2,-1],[5,1],[6,3],[7,2]])
    assert.equal(game({data:{season}}).Trip.legacy.featured(),stage);
});

test('opening a save from a newer game never downgrades it on autosave or page hide', () => {
  const data = {format:3, revision:7, wallet:42, earned:42, futureGarage:['rare']};
  const tab = game({data});
  tab.Trip.save();
  tab.hide(true);
  tab.hide(false);
  tab.reload(60).Trip.save();
  assert.deepEqual(tab.saved(), data);
  assert.equal(tab.Trip.stored, false);
});

test('a future format arriving during play is protected even at equal revision', () => {
  const store = new Map();
  const tab = game({store, data:{earned:100, wallet:42}});
  tab.Trip.save();
  const key = 'watchorama.roadbook.v1';
  const payload = JSON.stringify({...tab.saved(), format:3, futureGarage:['rare']});
  store.set(key, payload);
  assert.equal(tab.Trip.save(), false);
  assert.equal(tab.Trip.notice.text, 'update game to save');
  tab.Trip.show('test notice');
  assert.equal(tab.Trip.save(), false);
  assert.equal(tab.Trip.notice.text, 'test notice');
  assert.equal(store.get(key), payload);
});

test('a supported replacement for a future format still wins a revision tie', () => {
  const store = new Map();
  const tab = game({store, data:{format:3, revision:7, earned:42, wallet:42}});
  const key = 'watchorama.roadbook.v1';
  const replacement = JSON.stringify({format:2, revision:7, earned:100, wallet:100});
  store.set(key, replacement);
  assert.equal(tab.Trip.save(), false);
  assert.equal(store.get(key), replacement);
});

test('champions can preview Proto or track their sponsor without retiring',()=>{
  const g=game({data:{season:3,cup:8,model:3,finishes:[0,0,1],stage:0,medals:4,won:true,finishTime:8000}});
  const d=g.Trip.data;
  g.placeButtons();
  click(g,'Open quests');
  g.button('view finish');
  assert.throws(()=>g.button('Unlock guide'));
  click(g,'Milestones','Unlock guide','Back to quests');
  click(g,'Preview Proto');
  g.button('Locked Proto');g.button('Review New Game+');
  click(g,'Quests','Track sponsor stage');
  assert.equal(d.stage,2);
  click(g,'Quests','Back to drive');
  assert.equal(d.season,3);assert.equal(d.medals,4);assert.equal(d.cup,8);
  assert.equal(d.model,3);assert.equal(d.finishTime,8000);
  assert.equal(g.Trip.legacy.sponsor(),0);
});

test('a cleared champion sponsor offers optional rally practice without spending a bolt',()=>{
  const g=game({data:{season:4,cup:8,model:4,won:true,finishes:[2],bolts:9}});
  g.placeButtons();
  click(g,'Open quests','Browse rally courses');
  g.button('Free practice');
  assert.equal(g.Trip.data.bolts,9);
  assert.equal(g.Trip.data.season,4);
  assert.equal(g.Rally.running(),false);
});

test('keyboard champion choices land on the preview and the tracked stage',()=>{
  const g=game({data:{season:3,cup:8,model:3,won:true,stageProgress:[4]}});
  g.window.bindHUDKeys();g.placeButtons();click(g,'Open quests');
  g.window.emit('keydown',{key:'Tab'});
  function follow(label,next){
    const b=g.button(label);
    b.focus();b.click();
    assert.equal(g.window.document.activeElement?.title,next);
  }
  follow('Preview Proto','Locked Proto');
  follow('Review New Game+','Cancel New Game+');
  follow('Cancel New Game+','Locked Proto');
  click(g,'Quests');
  follow('Track sponsor stage','Track pace setter');
  assert(g.Trip.stages.ready(0));
  assert.equal(g.Trip.data.stage,2);
});

test('collect all matches individual rewards, keeps selection and persists once',()=>{
  const data={season:3,cup:8,km:400,earned:1e7,wallet:100,bolts:7,crate:6,haul:250,run:1,left:300,
    stage:2,stageProgress:[4,5,1,0],progress:[4,3,1]};
  const a=game({data}),b=game({data}),t=a.Trip,u=b.Trip;
  const inspect=g=>{const d=g.Trip.data;return JSON.stringify([d.jobs,d.progress,d.stageProgress,d.finishes,d.stage,d.run,d.left,d.bolts,d.wallet,d.earned,d.tourCR,d.crate,d.haul,g.Service.state.kits])};
  const before=a.saved().revision;
  a.placeButtons();click(a,'Open quests','Tasks','Collect all');
  for(let i=0;i<3;i++)assert(u.claim(i));
  for(const i of [0,1]){u.stages.choose(i);assert(u.stages.claim())}
  u.stages.choose(2);assert(u.collect());
  assert.equal(inspect(a),inspect(b));
  assert.equal(a.saved().revision,before+1);
  assert(!t.collectAll());assert.equal(inspect(a),inspect(b));
  assert.equal(inspect(a.reload()),inspect(b));
});

test('failed grouped reward save leaves every reward available',()=>{
  const g=game({data:{season:3,cup:8,stageProgress:[4],progress:[1],crate:4,haul:120}});
  const before=g.saved(),d=g.Trip.data;
  g.window.localStorage.setItem=()=>{throw Error('quota')};
  assert(!g.Trip.collectAll());
  assert.deepEqual(g.saved(),before);
  assert(g.Trip.claimable(0)&&g.Trip.stages.ready(0));
  assert.equal(d.crate,4);assert.equal(d.bolts,before.bolts);
  assert.equal(g.Service.state.kits,before.repairs.kits);
});

test('a stale collect all preserves the winning save and announces how to recover',()=>{
  for(const format of [2,3]){
    const g=game({data:{season:3,cup:8,crate:4,haul:80}}),key='watchorama.roadbook.v1';
    const winner={...g.saved(),format,crate:0,haul:0,bolts:4};
    g.window.localStorage.setItem(key,JSON.stringify(winner));
    assert(!g.Trip.collectAll());
    assert.deepEqual(g.saved(),winner);
    assert.match(g.window.document.getElementById('receipt').textContent,format===2?/reload first/:/update game/);
  }
});

for(const [name,claim] of [['job',t=>t.claim(0)],['stage',t=>t.stages.claim(0)],['crew',t=>t.collect()]]){
  test(name+' receipts require a durable payout and quota failures can retry once',()=>{
    const g=game({data:{season:3,cup:8,stageProgress:[4],progress:[1],crate:4,haul:120}});
    const t=g.Trip,initial=JSON.stringify(t.data),before=g.saved(),store=g.window.localStorage,write=store.setItem;
    store.setItem=()=>{throw Error('quota')};
    assert(!claim(t));
    assert.equal(JSON.stringify(t.data),initial);
    assert.equal(g.Service.state.kits,before.repairs.kits);
    assert.deepEqual(g.saved(),before);
    const receipt=g.window.document.getElementById('receipt');
    assert.match(receipt.textContent,/try again/);
    store.setItem=write;
    assert(claim(t));assert.match(receipt.textContent,/CR/);
    assert(!claim(t));assert.equal(g.saved().revision,before.revision+1);
    assert(!claim(g.reload().Trip));
  });
  test(name+' leaves newer saves intact',()=>{
    for(const format of [2,3]){
      const g=game({data:{season:3,cup:8,stageProgress:[4],progress:[1],crate:4,haul:120}});
      const initial=JSON.stringify(g.Trip.data),winner={...g.saved(),format,revision:g.saved().revision+1,bolts:7};
      g.window.localStorage.setItem('watchorama.roadbook.v1',JSON.stringify(winner));
      assert(!claim(g.Trip));assert.deepEqual(g.saved(),winner);
      assert.equal(JSON.stringify(g.Trip.data),initial);
      assert.match(g.window.document.getElementById('receipt').textContent,format===2?/reload first/:/update game/);
    }
  });
}

test('champions collect banked stages and see optional sponsor progress before retirement',()=>{
  const g=game({data:{season:3,cup:8,won:true,model:3,medals:4,stage:0,
    finishes:[9,0,1],stageProgress:[8,0,1]}});
  const t=g.Trip,hud=()=>t.career.hud();
  assert.equal(hud().label,'claim stage');
  g.placeButtons();
  click(g,'Open quests','Track sponsor stage','Quests');
  assert.equal(hud().label,'claim stage');
  const claim=g.button('Claim stage');
  claim.click();claim.click();
  assert.equal(t.data.bolts,6);
  assert.equal(t.data.stage,2);
  assert.equal(t.data.stageProgress[2],1);
  assert.equal(hud().label,'wins 1/2');
  assert(!hud().ready);
  t.stages.advance(2);
  g.placeButtons();
  click(g,'Claim stage');
  assert.equal(t.legacy.award(),8);
  assert.equal(t.data.medals,4);
  assert.equal(hud().label,'NG+ 8 Diamonds');
  assert(!hud().ready);
  const back=g.reload().Trip;
  assert.equal(back.data.medals,4);
  assert.equal(back.legacy.award(),8);
  assert.equal(back.data.bolts,16);
});

test('an optional sponsor leaves passive progress and the next season intact',()=>{
  const g=game({data:{season:4,cup:8,won:true,stage:1,stageProgress:[0,2]}});
  const t=g.Trip;
  assert.equal(t.career.hud().checkpoint,0);
  g.placeButtons();click(g,'Open quests');
  assert.match(g.button('View seasons')['aria-description'],/0\/2 clears.*2 Diamonds/);
  assert(!t.career.hud().ready);
  click(g,'Back to drive');
  assert.equal(t.data.stage,1);
  assert.equal(t.data.stageProgress[1],2);
  assert(t.prestige());
  assert.equal(t.legacy.featured(),1);
  assert.notEqual(t.career.hud().label,'sponsor 0/2');
});

test('a full World Tour rewards earnings once, including credits already spent',()=>{
  const data={season:3,cup:8,won:true,earned:8e12,tourCR:250e9-1,wallet:0,medals:4,finishes:[9,0,2]};
  const g=game({data}),t=g.Trip;
  assert.equal(t.legacy.award(),8);
  t.credit(1,true);
  assert.equal(t.legacy.award(),9);
  assert(t.save());
  const back=g.reload().Trip;
  assert.equal(back.data.wallet,1);
  assert.equal(back.legacy.award(),9);
  assert.equal(back.data.medals,4);
  assert(back.prestige());
  assert.equal(back.data.medals,13);
  assert.equal(back.data.tourCR,0);
  assert(!back.prestige());
  for(const season of [2,3,5]){
    const u=game({data:{...data,season,cup:season===2?8:7,tourCR:8e12}}).Trip;
    assert.equal(u.legacy.tourBonus(),0)
  }
});

test('a champion may resume passive distance after a sponsor without losing tracked work',()=>{
  const g=game({data:{season:3,cup:8,won:true,stage:2,finishes:[9,0,2],stageProgress:[2,0,1]}});
  g.placeButtons();click(g,'Open quests','Track Long Road');
  assert.equal(g.Trip.data.stage,0);
  const t=g.reload().Trip;
  assert.equal(t.data.stage,0);
  t.stages.advance(0,6);
  assert(t.stages.ready());
  assert.equal(t.data.stageProgress[2],1);
  assert.equal(t.legacy.sponsor(),2);
});

test('failed World Tour retirement keeps the optional bonus and banked stages',()=>{
  const g=game({data:{season:3,cup:8,won:true,earned:1e12,tourCR:250e9,wallet:100,
    finishes:[9,0,2],stageProgress:[8,0,1],stage:2}});
  const t=g.Trip,save=g.saved();
  g.window.localStorage.setItem=()=>{throw Error('QuotaExceededError')};
  assert(!t.prestige());
  assert.equal(t.data.medals,0);
  assert.equal(t.legacy.award(),9);
  assert(t.stages.ready(0));
  assert.deepEqual(g.saved(),save);
});

test('the road names the champion action and a banked stage takes priority over NG+',()=>{
  const g=game({data:{season:3,cup:8,won:true,model:3,finishes:[9,0,2],stage:0}});
  const road=()=>{g.placeButtons();return g.button('Open quests')['aria-label']};
  assert.match(road(),/Quest.*NG\+.*Diamonds/);
  g.Trip.data.stageProgress[0]=g.Trip.stages.target(0);
  assert.match(road(),/Quest.*claim stage/);
  click(g,'Open quests');
  g.button('Claim stage');
  assert.equal(g.Trip.data.season,3)
});

test('extended World Tour rewards spent season CR without charging or retiring early',()=>{
  for(const [i,limit] of [250e9,2.5e12,25e12].entries()){
    const g=game({data:{season:3,cup:8,won:true,earned:4e14,tourCR:limit-1,wallet:0,finishes:[9,0,2],medals:3}});
    const t=g.Trip;
    assert.equal(t.legacy.tourBonus(),i);
    assert.equal(t.legacy.nextTour(),limit);
    assert.equal(t.data.tourGrowth,0);
    const forecast=t.legacy.forecast(i+1);
    t.credit(1,true);
    assert.equal(t.legacy.award(),9+i);
    assert.equal(t.data.wallet,1);
    assert(t.save());
    const r=g.reload().Trip;
    assert.equal(r.legacy.tourBonus(),i+1);
    assert.equal(r.data.medals,3);
    assert(r.prestige());
    assert.equal(r.data.medals,12+i);
    assert.equal(r.data.season,4);
    assert.equal(r.data.tourBest,i+1);
    assert.equal(r.data.tourGrowth,[5,15,45][i]);
    near(r.legacy.bonus(),forecast);
    assert(!r.prestige());
    assert.equal(r.legacy.tourBonus(),0)
  }
});

test('extended rewards neither leak into earlier cups nor erase old retirement rights',()=>{
  for(const [season,cup] of [[0,8],[2,8],[3,7],[4,7]]){
    const t=game({data:{season,cup,earned:4e14,tourCR:4e14}}).Trip;
    assert.equal(t.legacy.tourBonus(),0)
  }
  const g=game({data:{format:2,season:3,cup:8,won:true,earned:4e14,tourCR:4e14,finishes:[9,0,2],medals:33,early:true}});
  const t=g.Trip,award=t.legacy.award();
  assert.equal(award,13);
  assert.equal(t.legacy.nextTour(),undefined);
  assert.equal(t.legacy.tourBonus(),3);
  assert(t.prestige());
  assert.equal(g.reload().Trip.data.medals,33+award)
});

test('a cleared sponsor points to the next medal without switching stages or paying early',()=>{
  for(const clears of [2,5,8,9]){
    const g=game({data:{season:3,cup:8,won:true,earned:4e14,tourCR:3e12,finishes:[clears-2,0,2],stage:0}});
    const t=g.Trip,award=t.legacy.award();
    g.placeButtons();click(g,'Open quests');
    const hint=g.button('Preview Proto')['aria-description'];
    assert.match(hint,clears===9?/2t CR for a stronger reset.*2\.75×.*One Diamond at 25t CR/:/1 stage for \+1 NG\+ Diamond/);
    assert.equal(t.data.stage,0);
    t.stages.advance(0,8);g.placeButtons();
    click(g,'Claim stage');
    assert.equal(t.legacy.award(),award+Number(clears<9));
    assert.equal(t.data.medals,0)
  }
});

test('a failed extended payout keeps the complete career and allows one retry',()=>{
  const g=game({data:{format:2,season:3,cup:8,won:true,tourCR:25e12,earned:25e12,wallet:7,finishes:[9,0,2],medals:1}});
  const t=g.Trip,storage=g.window.localStorage,write=storage.setItem;
  assert(t.save());
  const saved=g.saved();
  storage.setItem=()=>{throw Error('quota')};
  assert(!t.prestige());
  assert.deepEqual(g.saved(),saved);
  assert.equal(t.legacy.award(),11);
  assert.equal(t.data.wallet,7);
  assert.equal(t.data.tourGrowth,0);
  assert.equal(t.data.tourBest,0);
  storage.setItem=write;
  assert(t.prestige());
  assert(!t.prestige());
  assert.equal(g.reload().Trip.data.medals,12)
});

test('tuning preview quotes drive and trip changes without spending until confirmed',()=>{
  const g=game({data:{season:4,perks:[18,0,9],medals:20,run:2,left:500}});
  const t=g.Trip,before=t.rate(),seconds=t.journeyTime(2);
  assert.equal(t.legacy.effect(0),'Drive +3.41%');
  assert.equal(t.legacy.effect(2),'Trips -6.25%');
  assert.ok(t.legacy.train(0));assert.equal(t.data.left,500);assert.ok(t.legacy.train(2));
  near(t.rate()/before,4.55/4.4);
  near(t.journeyTime(2)/seconds,.9375);
  assert.equal(t.data.left,356);
  assert.equal(t.legacy.effect(2),'Max level');
});

test('tuning preview warns before permanent capped spending and retains the benefit after ascension',()=>{
  const g=game({data:{season:4,full:true,earned:4e14,cup:8,won:true,medals:11,perks:[5,5,4],
    shop:[1,1,3,0],level:[50,50,6,12,12,12,12,12,12,8],builds:[[5,4,4,3,4,3,3,1,1,1,1,1]]}});
  const t=g.Trip;
  assert.equal(t.legacy.effect(1),'24h 100% cap');
  g.placeButtons();click(g,'Open quests','New Game+','Legacy tuning','Select endurance','Upgrade endurance');
  assert.match(g.button('Confirm endurance')['aria-description'],/2 Diamonds.*24h 100% cap.*NG\+/);
  click(g,'Cancel tuning');
  assert.equal(t.data.medals,11);
  click(g,'Upgrade endurance','Confirm endurance');
  assert.equal(g.saved().medals,9);
  assert.equal(t.cap(),24);
  assert.equal(t.awayRate(),1);
  assert.ok(t.prestige());
  assert.equal(t.cap(),14);
  near(t.awayRate(),.59);
});

test('tuning preview shows only remaining room and disables unaffordable or finished purchases',()=>{
  const g=game({data:{season:4,full:true,perks:[20,3,3],level:[50,50,6,12,12,12,12,12],model:2}});
  const t=g.Trip;
  assert.equal(t.cap(),23);
  assert.equal(t.legacy.effect(1),'+1h');
  g.placeButtons();click(g,'Open quests','New Game+','Legacy tuning','Select power');
  assert.equal(String(g.button('Upgrade power')['aria-disabled']),'true');
  click(g,'Select endurance');
  assert.equal(String(g.button('Upgrade endurance')['aria-disabled']),'true');
  t.data.model=0;t.data.shop[2]=6;
  assert.equal(t.legacy.effect(1),'+1h +2 pt');
});

test('champion forecast separates the permanent drive factor from the current car and unspent medals',()=>{
  for(const model of [0,4]){
    const g=game({data:{season:4,cup:8,won:true,earned:4e14,tourCR:4e14,model,
      medals:3,perks:[5,4,2],finishes:[9,0,2],wallet:3.7e14}});
    const t=g.Trip;
    near(t.legacy.bonus(),2.45*(model?1:1.15));
    g.placeButtons();click(g,'Open quests','New Game+');
    const quote=g.button('Review New Game+')['aria-description'];
    assert.match(quote,/2\.45.*4\.22/);
    assert.match(quote,/3.*11.*14 Diamonds/);
    click(g,'Review New Game+');
    assert.equal(g.button('Start New Game+')['aria-description'],quote);
    click(g,'Cancel New Game+');
    assert.equal(t.data.medals,3);
    assert.equal(t.data.wallet,3.7e14);
    click(g,'Review New Game+','Start New Game+');
    const next=g.reload().Trip;
    assert.equal(next.data.medals,14);
    assert.equal(next.data.model,4);
    assert.equal(next.legacy.bonus().toFixed(2),'4.22');
  }
});

for(const stages of [false,true])test('a repeated stage claim stays on '+(stages?'Stages':'Career')+' until deliberate driving',()=>{
  const g=game({data:{season:4,cup:8,won:true,finishes:[9,0,2],stageProgress:[8],bolts:10}});
  g.placeButtons();click(g,'Open quests');
  if(stages)click(g,'Rally stages');
  const drive='Back to drive';
  assert.throws(()=>g.button(stages?'Drive stage':'Keep driving'));
  const tap=(name,timeStamp)=>g.button(name).emit('click',{detail:1,timeStamp,clientX:254,clientY:530});
  tap('Claim stage',1000);
  tap(drive,1150);
  assert.equal(g.Trip.data.bolts,16);
  assert.equal(g.Trip.data.finishes[0],10);
  tap(drive,1600);
  g.button('Garage');
  assert.equal(g.reload().Trip.data.bolts,16);
});

test('a rejected stage claim stays available on Stages and retries once',()=>{
  const g=game({data:{season:4,cup:8,won:true,finishes:[9,0,2],stageProgress:[8],bolts:10}});
  const storage=g.window.localStorage,write=storage.setItem;
  g.placeButtons();click(g,'Open quests','Rally stages');
  storage.setItem=()=>{throw Error('quota')};
  click(g,'Claim stage');
  assert.equal(g.Trip.data.bolts,10);
  assert(g.Trip.stages.ready());
  assert.match(g.Trip.notice.text,/try again/);
  storage.setItem=write;
  click(g,'Claim stage');
  assert.equal(g.reload().Trip.data.bolts,16);
  assert.throws(()=>g.button('Drive stage'));
  g.button('Back to drive');
});

test('ordinary Journey claim cannot spend newly earned bolts on the replacement Club cup',()=>{
  const g=game({width:568,height:320,unlocked:true,data:{cup:1,km:80,wallet:50000,earned:50000,
    level:[1,1,1],trips:1,cards:[1,1],stageProgress:[4],skillTip:true,bolts:0}});
  const t=g.Trip;
  g.placeButtons();click(g,'Open quests');
  const tap=timeStamp=>g.button(t.career.goal().action).emit('click',{detail:1,clientX:480,clientY:284,timeStamp});
  assert.equal(t.career.goal().id,'stage');
  tap(1000);
  assert.equal(t.career.goal().id,'cup');
  const wallet=t.data.wallet;
  tap(1100);
  assert.equal(t.data.cup,1);
  assert.equal(t.data.bolts,3);
  assert.equal(t.data.wallet,wallet);
  tap(1600);
  assert.equal(t.data.cup,2);
  assert.equal(t.data.wallet,wallet-20000);
  assert.equal(g.reload().Trip.data.bolts,0);
});

test('capped champions preview the nearest route star without rerouting, paying or retiring',()=>{
  const visits=Array(10).fill(1200);
  visits[1]=1191;visits[2]=28;
  for(const width of [320,568,1280]){
    const g=game({width,height:width===568?320:720,data:{season:3,won:true,full:true,earned:4e14,wallet:35000,
      cup:8,visits,finishes:[9,0,2],perks:[20,8,10],pin:0}});
    const t=g.Trip,d=t.data,before=t.mastery();
    g.placeButtons();
    click(g,'Open quests','Preview pine forest');
    assert.equal(d.pin,0);
    assert.equal(d.wallet,35000);
    assert.equal(d.season,3);
    assert.match(g.button('Drive here — pine forest')['aria-description'],/Star in 00:09/);
    click(g,'Drive here — pine forest');
    assert.equal(d.pin,1);
    g.play(16);
    assert.equal(t.mastery(),before+1);
    assert(t.save());
    const r=g.reload();
    assert.equal(r.Trip.grade(r.Trip.data.visits[1]),3);
    assert(r.Trip.prestige());
    assert.equal(r.reload().Trip.grade(r.Trip.data.visits[1]),0)
  }
});

test('pending cargo and failed first claim do not reveal bolts, ascension retains the wallet slot, full reset hides it',()=>{
  const g=game({data:{full:true,crate:2,trips:1,progress:[3],earned:1000,wallet:1000}});
  const t=g.Trip,d=t.data,store=g.window.localStorage,write=store.setItem;
  const visible=()=>g.window.boltBalance(d);
  assert(!visible());
  store.setItem=()=>{throw Error('quota')};
  assert(!t.claim(0));
  assert(!visible());
  store.setItem=write;
  assert(t.claim(0));
  assert(visible());
  d.cup=3;d.bolts=0;
  assert(t.prestige());
  assert(visible());
  assert.equal(d.bolts,0);
  assert(t.reset());
  assert(!visible());
  assert.equal(g.reload().Trip.data.seenBolts,false)
});

test('Diamond migration is 1:1 even above the obsolete season cap and never replays an old purchase',()=>{
  const g=game({data:{format:2,season:4,cup:8,won:true,full:true,medals:125000,
    trophies:24,earned:9e13,tourCR:9e13,wallet:500,level:[5],builds:[[2]],bolts:8,
    perks:[5,2,1],finishes:[9,0,2],jobs:[3],trips:7,km:800,visits:[2000]}});
  const t=g.Trip,d=t.data;
  assert(!d.newRun);
  assert.deepEqual([d.medals,d.wallet,d.level[0],d.tree[0],d.bolts,d.cup],[125000,500,5,2,8,8]);
  assert.equal(t.legacy.cost(0),2);
  assert(t.legacy.train(0));
  const stale=g.reload(),active=stale.reload(),a=active.Trip;
  assert.equal(a.data.medals,124998);
  assert.equal(a.data.perks[0],6);
  const payout=a.legacy.award();
  assert.equal(payout,11);
  active.placeButtons();
  click(active,'Open quests','New Game+','Review New Game+');
  assert.match(active.button('Start New Game+')['aria-description'],/124998 held plus 11.*125009 Diamonds.*Stages \+3.*Earnings \+3/);
  click(active,'Cancel New Game+');
  assert.equal(a.data.medals,124998);
  assert(a.prestige());
  assert(!stale.Trip.prestige());
  assert(!a.prestige());
  const r=active.reload().Trip;
  assert.equal(r.data.medals,125009);
  assert.equal(r.data.perks[0],6);
  assert(r.data.newRun);
  assert.equal(r.data.pastCR,9e13);
  assert.equal(r.legacy.support(),48);
  assert.equal(r.spare(),0);
  assert.equal(r.gallery(),0);
  for(const k of ['wallet','bolts','cup','earned','explored','trips','km','tourCR'])assert.equal(r.data[k],0,k);
  for(const k of ['skills','crew','map','rally','photo','radio','builds'])assert(!r.career.has(k),k);
  assert.equal(r.career.goal().action,null);
});

test('the automatic crew works only beyond the nine kilometre gate on a repeat run',()=>{
  const data={format:2,newRun:true,season:2,cup:1,level:[1],earned:1000,
    full:false,passExplore:0,km:8,explored:8,repairs:{format:2,records:[]}};
  const g=game({data});
  assert(!g.Trip.career.has('crew'));
  const t=g.reload(180).Trip;
  const expected=180-5400/g.Trip.cruiseSpeed();
  assert(t.career.has('crew'));
  near(t.data.scout+t.data.trips*t.journeyTime(0),expected);
  const first=game({data:{...data,cup:0,km:1,explored:1}}).reload(3600).Trip;
  assert.equal(first.data.scout+first.data.trips,0);
});

test('permanent music, photographs and special rewards survive without granting ordinary quest credit',()=>{
  const g=game({unlocked:true,data:{format:2,season:1,cup:4,km:210,earned:3e6,wallet:4550,
    station:2,pin:4,cards:[2],prints:{0:'data:image/jpeg;base64,T0xE'},jobs:[3],builds:[[1]],
    repairs:{format:2,kits:14,levels:[4,4,4,4,4],records:[]}}});
  const t=g.Trip;
  assert(t.ownsSong(17)&&t.buySong(18));
  const old=g.reload();
  assert(old.Trip.ownsSong(18)&&old.Trip.ownsSong(17));
  assert.equal(old.Trip.data.tree[0],1);
  assert.equal(old.Service.state.kits,14);
  assert(old.Trip.prestige());
  const next=old.reload(),r=next.Trip,d=r.data;
  assert(r.ownsSong(18)&&!r.ownsSong(17));
  assert.equal(d.prints[0],'data:image/jpeg;base64,T0xE');
  assert.equal(r.gallery(),0);
  assert.equal(d.pin,-1);
  assert.equal(d.station,0);
  assert.equal(next.Service.state.kits,0);
  assert.equal(next.Service.crew(),0);
  assert(!r.career.tab(5));
  assert.equal(r.autoPeriod(),0);
  d.cup=1;r.career.explore(4);
  assert.equal(r.autoPeriod(),28);
  assert(!r.career.tab(5));
  r.career.explore(3);
  assert(r.career.tab(5)&&r.ownsSong(18));
  assert(!r.ownsSong(17));
  assert(r.pin(0));
  next.play(29);
  assert(r.data.cards[0]>0);
  assert.equal(next.reload().Trip.data.prints[0],'data:image/jpeg;base64,T0xE')
});

test('the first engine quotes the actual change after a career restart',()=>{
  const g=game({data:{format:2,season:3,cup:8,trophies:12,perks:[3],won:true}});
  const t=g.Trip;
  assert(t.prestige());
  g.play(1);
  g.placeButtons();
  const before=t.rate(),gain=t.gain(0);
  assert(gain>.65);
  const button=g.button('Buy engine');
  assert(button['aria-description'].includes('+'+t.dec(gain)+' credits per second'));
  button.click();near(t.rate()-before,gain);
});

test('champion records bank once, repeat runs keep growing without skipping seasons',()=>{
  for(const [best,cr,gain] of [[1,25e12,41],[3,25e12,9],[3,250e9,1],[2,0,0]]){
    const g=game({data:{season:6,cup:8,won:true,earned:25e12,tourCR:cr,tourGrowth:50,tourBest:best,medals:400,perks:[20,8,10]}});
    const t=g.Trip,quote=t.legacy.forecast();
    assert(t.prestige());
    const next=g.reload().Trip;
    assert.equal(next.data.tourGrowth,50+gain);
    assert.equal(next.data.tourBest,cr===25e12?3:best);
    assert.equal(next.data.season,7);
    near(next.legacy.bonus(),quote);
    near(quote,4+.35*Math.sqrt(57+gain))
  }
});

test('the champion quest compares the next income record before and after earning it',()=>{
  const g=game({data:{season:3,cup:8,won:true,earned:205e9,tourCR:205e9,finishes:[9,0,2]}});
  const t=g.Trip;
  assert.match(t.career.hud().quest[1],/2\.05× after reset/);
  g.placeButtons();click(g,'Open quests');
  const preview=()=>g.button('Preview Proto')['aria-description'];
  assert.match(preview(),/1\.99×.*45b CR.*2\.05×/);
  t.credit(45e9,true);
  g.placeButtons();
  assert.match(preview(),/2\.05×.*2\.16×.*First-time bonus/);
  assert.equal(t.data.tourGrowth,0);
  click(g,'Back to drive');
  assert.match(t.career.hud().quest[1],/2\.16× after reset/);
  assert.equal(t.data.season,3)
});

test('early champion checkpoints improve the quote without granting Diamonds or changing current pay',()=>{
  for(const [i,goal] of [2e9,12e9,45e9,120e9].entries()){
    const g=game({data:{season:3,cup:8,won:true,tourCR:goal-1,earned:goal-1,medals:7}});
    const t=g.Trip,L=t.legacy;
    assert.equal(L.step(),i);
    assert.equal(L.nextStop(),goal);
    const preview=L.forecast(L.nextTier()),pay=L.bonus(),award=L.award();
    t.credit(1,true);
    assert.equal(t.career.hud().checkpoint,i+1);
    assert.equal(L.award(),award);
    assert.equal(L.tourBonus(),0);
    near(L.bonus(),pay);
    near(L.forecast(),preview);
    near(preview,1+.35*Math.sqrt(5+i));
    assert(t.prestige());
    assert(!t.prestige());
    const r=g.reload().Trip;
    near(r.legacy.bonus(),preview);
    assert.equal(r.data.tourGrowth,i+1);
    assert.equal(r.data.tourBest,(i+1)/5);
    assert.equal(r.data.medals,7+award)
  }
});

test('partial record credit survives reload and later ascensions pay only remaining record growth',()=>{
  for(const [best,prior,cr,expected] of [[.8,4,250e9,5.8],[1,5,2e9,5.2],[.2,1.2,2e9,1.4],[3,45,120e9,45.8]]){
    const g=game({data:{season:5,cup:8,won:true,tourCR:cr,earned:cr,tourGrowth:prior,tourBest:best}});
    const t=g.Trip;
    const preview=t.legacy.forecast();
    assert(t.prestige());
    const r=g.reload().Trip;
    assert.equal(r.data.tourGrowth,expected);
    near(r.legacy.bonus(),preview);
    assert.equal(r.data.tourBest,Math.max(best,cr===250e9?1:0))
  }
});

test('all three Diamond legs bank partial growth once and keep the original Diamond thresholds',()=>{
  const stops=[250e9,500e9,1e12,1.5e12,2e12,2.5e12,5e12,10e12,15e12,20e12,25e12];
  for(const [i,cr] of stops.entries()){
    const g=game({data:{season:3,cup:8,won:true,tourCR:cr-1,earned:cr-1,medals:25}});
    const t=g.Trip,L=t.legacy,award=L.award();
    assert.equal(L.nextStop(),cr);
    const preview=L.forecast(L.nextTier());
    t.credit(1,true);
    assert.equal(L.award(),award+Number(i%5===0));
    assert.equal(L.step(),5+i);
    assert.equal(L.nextStop(),stops[i+1]);
    near(L.forecast(),preview);
    assert(t.prestige());
    assert(!t.prestige());
    const r=g.reload().Trip;
    near(r.legacy.bonus(),preview);
    near(r.data.tourGrowth,i<=5?5+2*i:15+6*(i-5));
    assert.equal(r.data.tourBest,1+i/5);
    assert.equal(r.data.medals,25+award+Number(i%5===0))
  }
});

test('a partial final leg preserves the remaining record gain on the next championship',()=>{
  const t=game({data:{season:5,cup:8,won:true,tourCR:25e12,earned:25e12,tourBest:2.6,tourGrowth:33}}).Trip;
  assert(t.prestige());
  near(t.data.tourGrowth,33+9+4*(9-6.6))
});

test('scenic activity complements the earnings quest without displacing a chosen sponsor or ready stage',()=>{
  const g=game({data:{season:3,cup:8,won:true,earned:335e9,tourCR:335e9,visits:[0,36],full:true,pin:3}});
  const t=g.Trip;
  assert.equal(t.career.hud().checkpoint,5);
  assert.match(t.career.hud().quest[0],/165b CR left/);
  g.placeButtons();click(g,'Open quests');
  assert.match(g.button('Preview pine forest')['aria-description'],/24s here.*base CR/);
  assert.equal(t.data.pin,3);
  click(g,'Track sponsor stage');
  assert.equal(t.career.hud().id,'stage');
  t.data.stageProgress[0]=t.stages.target(0);
  assert.equal(t.career.hud().label,'claim stage')
});

test('Touring retirement or Sport share one quote, with no advance Diamond payment',()=>{
  const data={cup:3,passKm:0,passExplore:0,full:false,won:false,km:55,explored:55,level:[4,1],
    wallet:320000,earned:420000,bolts:9,trips:2,cards:Array(8).fill(1),jobs:[2],medals:2};
  const early=game({data}).Trip;
  assert.equal(early.legacy.award(),1);
  const wallet=early.data.medals;
  assert(early.prestige());assert.equal(early.data.medals,wallet+1);
  const g=game({data}),t=g.Trip,c=t.career,d=t.data;
  assert.equal(c.quest().need,100);
  assert.equal(c.hud().ratio,.55);
  assert(!t.promote());assert.equal(d.medals,wallet);
  d.km=100;assert(t.eligible());
  const before=t.legacy.award(),extra=c.quest().extra;
  assert(t.promote());assert(!t.promote());
  assert.equal(d.wallet,20000);assert.equal(d.bolts,0);
  const r=g.reload().Trip;
  assert.equal(r.data.medals,wallet);assert.equal(r.legacy.award(),before+extra);
  assert(r.prestige());assert(!r.prestige());assert.equal(r.data.medals,wallet+2);
  assert.equal(r.data.cup,0);assert.equal(r.data.km,0);
  assert.equal(game({data:{...data,passKm:36}}).Trip.career.distance(3),36)
});

test('the next actionable Sport goal precedes passive mileage and respects existing repairs',()=>{
  const g=game({data:{cup:3,won:false,full:false,passExplore:0,passKm:0,km:55,explored:55,earned:420000,
    wallet:320000,bolts:9,trips:1,cards:Array(7).fill(1),level:[4,1],jobs:[2]}});
  const t=g.Trip,d=t.data,c=t.career;
  assert.equal(c.quest().unit,'trips');d.trips++;
  assert.equal(c.quest().unit,'unique prints');d.cards[7]=1;
  assert.equal(c.quest().unit,'km');assert(!c.quest().repair);
  g.play(18,5);assert(c.quest().repair);
  d.cut=1;assert(!c.quest().repair);assert.equal(c.quest().need,80)
});

test('the Sport repair shortcut opens work even when the default Pit would refuel',()=>{
  const g=game({data:{cup:3,won:false,full:false,passExplore:0,passKm:0,km:55,explored:55,earned:420000,
    wallet:320000,bolts:9,trips:2,cards:Array(8).fill(1),level:[4,1],jobs:[2],fuel:1}});
  g.play(18,5);assert(g.Trip.fuelFactor()<1);assert(g.Service.pending());
  g.placeButtons();click(g,'Open quests','Repair • cut 20%');
  assert(g.button('pull the plugs up 1'));assert.throws(()=>g.button('Refuel'))
});

test('champion sets use only banked stages, cap at nine and end on retirement',()=>{
  const data={season:3,cup:8,won:true,earned:5e8,tourCR:5e8,finishes:[2],stageProgress:[5]};
  const g=game({data}),t=g.Trip,base=t.baseRate(),quote=t.legacy.award();
  assert.equal(t.career.hud().label,'claim stage');
  assert(t.stages.claim());assert(!t.stages.claim());
  near(t.baseRate(),base*1.1);
  assert.equal(t.legacy.award(),quote+1);
  const back=g.reload().Trip;
  near(back.baseRate(),base*1.1);
  assert.match(back.career.hud().quest[1],/0\/3 > 1.2×/);
  assert(back.prestige());assert.equal(back.stages.driveFactor(),1);
  for(const n of [0,2,3,6,9,99]){
    const u=game({data:{...data,finishes:[n]}}).Trip;
    near(u.baseRate(),base*(1+Math.min(3,Math.floor(n/3))/10))
  }
  for(const opts of [{season:2},{cup:7}])assert.equal(game({data:{...data,...opts,finishes:[9]}}).Trip.stages.driveFactor(),1)
});

test('a multi-stage bank quotes the next rate in order and a rejected bank keeps the prior set',()=>{
  const g=game({data:{season:3,cup:8,won:true,earned:5e8,tourCR:5e8,wallet:500,finishes:[2],stageProgress:[5,5,2,2]}});
  const t=g.Trip,quote=t.quoteAll(),ls=g.window.localStorage,write=ls.setItem;
  ls.setItem=()=>{throw Error('quota')};
  assert(!t.collectAll());assert.equal(t.data.wallet,500);assert.equal(t.stages.driveFactor(),1);
  assert.equal(t.quoteAll(),quote);
  ls.setItem=write;assert(t.collectAll());assert.equal(t.data.wallet,500+quote);
  assert(!t.collectAll());assert.equal(g.reload().Trip.stages.driveFactor(),1.2);
  assert.equal(t.legacy.award(),5);
  assert.match(g.window.document.getElementById('receipt').textContent,/1.2× drive CR active.*5 Diamonds total on ascension/)
});

test('nine stages reveal an optional two-clear choice with saved partial work and no advance payment',()=>{
  for(const [season,i,total] of [[3,2,'4 wins'],[4,0,'8 km'],[5,1,'10 perfect shots'],[6,3,'4 repairs']]){
    const finishes=[0,0,0,0];finishes[(i+1)%4]=9;
    const g=game({unlocked:true,data:{season,cup:8,won:true,finishes,stage:(i+1)%4,stageProgress:finishes.map(n=>n?1:0),medals:7,earned:5e8,tourCR:5e8}});
    const t=g.Trip,s=t.stages;
    assert.equal(s.offer().left,total);
    assert.equal(s.offer().prize,8);
    assert.equal(t.legacy.award(),6);
    assert.equal(t.data.medals,7);
    assert.equal(t.career.hud().quest[0],'Track sponsor');
    assert.match(t.career.hud().quest[1],/2 Diamonds at reset/);
    g.placeButtons();click(g,'Open quests');
    assert(g.button('Track sponsor stage')['aria-description'].includes(total+' left'));
    click(g,'Track sponsor stage');
    assert.equal(g.saved().stage,i);
    assert.equal(t.career.hud().quest[0],total+' left');
    assert.equal(t.data.stageProgress[(i+1)%4],1);
    for(let n=1;n<=2;n++){
      s.advance(i,s.target(i));assert(s.claim());assert(!s.claim());
      assert.equal(t.data.medals,7);assert.equal(t.legacy.award(),n===1?6:8)
    }
    assert(!s.offer());assert.match(g.window.document.getElementById('receipt').textContent,/Sponsor.*8 Diamonds total/);
    const back=g.reload().Trip;
    assert.equal(back.stages.driveFactor(),1.3);assert(back.prestige());assert(!back.prestige());
    assert.equal(back.data.medals,15);assert.equal(back.stages.driveFactor(),1)
  }
});

test('a failed sponsor selection cannot redirect saved distance, and viewing courses never spends bolts',()=>{
  const g=game({unlocked:true,data:{season:3,cup:8,won:true,finishes:[9,0,1],stageProgress:[3,0,1],bolts:9,earned:5e8,tourCR:5e8}});
  const s=g.Trip.stages,ls=g.window.localStorage,write=ls.setItem;
  assert.equal(s.offer().left,'1 win');
  ls.setItem=()=>{throw Error('quota')};
  assert(!s.choose(2));assert.equal(g.Trip.data.stage,0);assert.equal(g.saved().stage??0,0);
  ls.setItem=write;
  g.placeButtons();click(g,'Open quests','Track sponsor stage','Browse rally courses');
  assert.match(g.button('Free practice')['aria-description'],/Practice does not count.*1 win left/);
  assert.equal(g.Trip.career.hud().quest[0],'1 win left');
  assert.equal(g.Trip.data.bolts,9);assert(!g.Rally.running());
});

test('income steps pay only at retirement and never advance Diamond or sponsor eligibility',()=>{
  const g=game({data:{season:3,cup:8,won:true,finishes:[9],tourCR:2e9,earned:2e9,medals:7}});
  const t=g.Trip,L=t.legacy;
  for(const span of [2e9,6.6e9,15e9]){
    for(let j=0;j<5;j++){
      const before=L.forecast(),quote=L.pace().quote;
      assert.equal(L.pace().left,span);
      t.credit(span-1,true);
      near(L.forecast(),before);
      assert.equal(L.pace().left,1);
      t.credit(1,true);
      assert.equal(L.forecast().toFixed(2),quote);
      assert(L.forecast()>before);
      assert.equal(L.award(),6);
      assert.equal(t.data.medals,7);
      assert.equal(t.data.tourGrowth,0)
    }
  }
  assert.equal(L.pace().left,130e9);
  assert.equal(L.tier(),.8)
  t.credit(25e12,true);
  assert.equal(L.pace(),undefined);
  assert.equal(L.tier(),3)
});

test('daily record can retry a failed ascension and reload with exactly the quoted benefit',()=>{
  const g=game({data:{season:3,cup:8,won:true,finishes:[9,0,2],tourCR:24.8e9,earned:24.8e9,medals:7}});
  const t=g.Trip,L=t.legacy,quote=L.forecast(),storage=g.window.localStorage,write=storage.setItem;
  assert.equal(L.pace().left,4e8);
  assert.equal(L.tier(),.44);
  assert(t.save());
  storage.setItem=()=>{throw Error('quota')};
  assert(!t.prestige());
  assert.equal(t.data.tourGrowth,0);
  storage.setItem=write;
  assert(t.prestige());
  assert(!t.prestige());
  const r=g.reload().Trip;
  near(r.legacy.bonus(),quote);
  assert.equal(r.data.tourBest,.44);
  assert.equal(r.data.tourGrowth,2.2);
  assert.equal(r.data.medals,15);
  assert.equal(r.data.tourCR,0);
  assert.equal(r.legacy.tier(),0);
  const repeat=game({data:{season:4,cup:8,won:true,tourCR:24.8e9,earned:24.8e9,tourBest:.44,tourGrowth:2.2}});
  assert(repeat.Trip.prestige());
  assert.equal(repeat.reload().Trip.data.tourGrowth,2.64)
});

test('a close income step hands back to the optional sponsor without changing the tracked activity',()=>{
  const t=game({data:{season:3,cup:8,won:true,finishes:[9],earned:24.8e9,tourCR:24.8e9}}).Trip;
  assert.equal(t.career.hud().id,'plus');
  t.credit(4e8,true);
  assert.equal(t.career.hud().quest[0],'Track sponsor');
  assert.equal(t.data.stage,0);
  assert.equal(t.legacy.award(),6)
});

test('only a committed ascension shows the opening rate with its actual career factor',()=>{
  for(const [season,cup] of [[0,3],[3,8],[24,8]]){
    const g=game({data:{season,cup,won:cup===8,tourCR:24.8e9,earned:24.8e9,tourBest:3,tourGrowth:9*season}});
    const t=g.Trip,L=t.legacy,storage=g.window.localStorage,write=storage.setItem;
    const award=L.award(),quoted=L.comparison()[1];
    storage.setItem=()=>{throw Error('quota')};
    assert(!t.prestige());
    assert(!t.notice.diamonds);
    storage.setItem=write;
    assert(t.prestige());
    assert.equal(t.notice.diamonds,'Base '+t.dec(t.rate()/L.bonus())+' ×'+quoted+' • '+t.dec(t.rate())+' CR/s');
    assert.equal(t.data.medals,award);
    assert(!t.prestige());
    const next=g.reload().Trip;
    assert(!next.notice.diamonds);
    near(next.rate(),t.rate());
    assert.equal(next.data.medals,award)
  }
});

test('tiny veteran income increments remain distinct through the decision and receipt',()=>{
  const g=game({data:{season:24,cup:8,won:true,earned:24.8e9,tourCR:24.8e9,tourBest:3,tourGrowth:216}});
  const t=g.Trip,L=t.legacy,p=L.pace();
  assert.equal(p.left,4e8);
  assert.equal(p.now,'6.4384');
  assert.equal(p.quote,'6.4389');
  t.credit(p.left,true);
  assert.equal(L.comparison()[1],p.quote);
  assert(t.prestige());
  assert(t.notice.diamonds.includes('×'+p.quote));
  near(L.bonus(),1+.35*Math.sqrt(25+216.48))
});

test('the quoted career multiplier keeps its precision on arrival at every veteran stop',()=>{
  for(const season of [3,24,1000]){
    const t=game({data:{season,cup:8,won:true,tourBest:3,tourGrowth:season*9}}).Trip;
    for(let i=0;i<27;i++){
      const {left,now,quote}=t.legacy.pace();
      assert(Number(quote)>Number(now));
      t.credit(left,true);
      assert.equal(t.legacy.comparison()[1],quote)
    }
    assert(!t.legacy.pace())
  }
});

test('an ascended first engine offers one optional Diamond review until the first task is ready',()=>{
  for(const season of [0,3]){
    const g=game({data:{season,cup:season?8:3,earned:24.8e9,won:!!season}});
    const t=g.Trip;
    assert(t.prestige());
    g.play(1);g.placeButtons();
    assert.equal(t.career.hud().id,'garage0');
    click(g,'Buy engine');
    const held=t.data.medals,rate=t.rate();
    assert(t.career.hud().direct);
    assert(t.career.hud().quest.includes(t.legacy.effect(0)));
    g.placeButtons();click(g,'Open quests','Upgrade power','Cancel tuning');
    assert.equal(t.data.medals,held);
    near(t.rate(),rate);
    click(g,'Free cars','Drive Works');
    assert.equal(t.data.medals,held);
    assert.equal(t.data.model,0);
    near(t.rate(),rate*1.15);
    click(g,'Back to drive');
    assert.equal(t.career.hud().id,'job0');
    assert(g.reload().Trip.data.medalTip)
  }
});

test('the Diamond shortcut respects the price tier, capped purchases and claim priority',()=>{
  const seed={season:4,newRun:true,model:4,medals:1,perks:[3,0,0],level:[1],km:.1,earned:100};
  const g=game({data:seed}),t=g.Trip;
  assert.equal(t.career.hud().label,'Review endurance');
  g.placeButtons();click(g,'Open quests','Upgrade endurance','Confirm endurance');
  assert.equal(g.saved().medals,0);
  assert.equal(g.saved().perks[1],1);
  assert.equal(t.data.perks[0],3);
  assert.match(g.window.document.getElementById('receipt').textContent,/endurance.*0 Diamonds/);
  for(const patch of [{medals:0},{perks:[20,8,10]},{progress:[1],km:1}]){
    const r=game({data:{...seed,...patch}}).Trip;
    assert.equal(r.career.hud().id,'job0')
  }
});

test('Endurance previews real away efficiency and cap, then pays only after confirmation',()=>{
  const seed={season:4,newRun:true,cup:1,km:10,explored:10,full:true,model:4,medals:1,level:[1],fuel:100};
  function away(seconds,buy){
    const g=game({data:seed}),t=g.Trip;
    assert.equal(t.legacy.outlook(1),'Away CR 35% 8h > 39% 9h');
    assert.equal(t.data.medals,1);
    if(buy)assert(t.legacy.train(1));
    assert(t.save());
    const r=g.reload(seconds).Trip;
    assert.equal(r.data.medals,buy?0:1);
    assert.equal(r.cap(),buy?9:8);
    near(r.awayRate(),buy?.39:.35);
    return r.data.wallet
  }
  near(away(3600,true)/away(3600,false),39/35);
  near(away(9*3600,false),away(8*3600,false));
  assert(away(9*3600,true)>away(8*3600,true));
  near(away(24*3600,true),away(9*3600,true))
});

test('Pit Crew quotes Recon, speeds up a live trip and earns only completed cargo',()=>{
  const g=game({data:{season:1,cup:1,full:true,medals:1}}),t=g.Trip;
  assert(t.send(0));
  assert.equal(t.legacy.outlook(2),'Recon 120s > 115.2s');
  assert(t.legacy.train(2));
  near(t.data.left,115.2);
  t.dispatch(115.19);
  assert.equal(t.data.crate,0);
  t.dispatch(.02);
  assert.equal(t.data.crate,2);
  assert(t.collect());
  const r=g.reload().Trip;
  assert(r.send(0));
  near(r.data.left,115.2);
  r.dispatch(115.19);assert.equal(r.data.crate,0);
  r.dispatch(.02);assert.equal(r.data.crate,2);
  assert.equal(r.data.medals,0)
});

test('permanent upgrade receipts match the owned value while the next quote advances',()=>{
  const t=game({data:{season:3,medals:2}}).Trip;
  for(const i of [1,2]){
    const before=t.legacy.outlook(i,0),after=t.legacy.outlook(i,1);
    assert.notEqual(before,after);
    assert(t.legacy.train(i));
    assert.equal(t.legacy.outlook(i,0),after);
    assert.notEqual(t.legacy.outlook(i,1),after)
  }
});

test('manual and Alpine Recon keep equal elapsed time through Pit Crew and reload',()=>{
  const g=game({data:{season:2,cup:1,full:true,medals:2}}),t=g.Trip;
  assert(t.send(0));t.dispatch(60);
  assert(t.legacy.train(2));
  const r=g.reload().Trip,d=r.data;
  near(d.left,55.2);near(d.scout,60);
  const pay=Math.ceil(r.baseRate()*r.rewards[0]*r.payout());
  r.dispatch(55.19);assert.equal(d.crate,0);
  r.dispatch(.02);assert.equal(d.crate,4);assert.equal(d.haul,2*pay);
  assert(r.collect());assert(!r.collect());
  const saved=r.data.bolts;
  assert.equal(saved,4);assert.equal(d.medals,1);
  assert.equal(d.run,-1)
});

test('a failed Pit Crew purchase cannot accelerate cargo and a retry pays once at the boundary',()=>{
  const g=game({data:{season:2,cup:1,full:true,medals:1}}),t=g.Trip,d=t.data;
  assert(t.send(0));t.dispatch(119);
  const store=g.window.localStorage,write=store.setItem;
  store.setItem=()=>{throw Error('quota')};
  assert(!t.legacy.train(2));near(d.left,1);near(d.scout,119);
  assert.equal(d.medals,1);assert.equal(d.crate,0);
  store.setItem=write;assert(t.legacy.train(2));assert(!t.legacy.train(2));
  const r=g.reload().Trip;
  r.dispatch(.01);r.dispatch(.01);
  assert.equal(r.data.trips,2);assert.equal(r.data.crate,4);
  assert.equal(r.data.medals,0);assert.equal(r.data.run,-1)
});

test('Scout and Pit Crew preserve elapsed time on longer manual routes in either order',()=>{
  for(const route of [1,2])for(const first of [true,false]){
    const t=game({unlocked:true,data:{full:true,season:1,cup:4,medals:3,earned:1e9,builds:[[1,1,1]]}}).Trip;
    assert(t.send(route));t.dispatch(100);
    if(first)assert(t.train(5));
    assert(t.legacy.train(2));
    if(!first)assert(t.train(5));
    near(t.data.left,t.journeyTime(route)-100);
    t.dispatch(t.data.left-.1);assert.equal(t.data.crate,0);
    t.dispatch(.2);assert.equal(t.data.crate,t.bolts[route])
  }
});

test('champion follows the next Long Road leg without losing a near reset record',()=>{
  const data={season:3,cup:8,won:true,earned:24.8e9,tourCR:24.8e9,finishes:[9,0,2],stageProgress:[3.5],bolts:30};
  const g=game({data}),t=g.Trip,s=t.stages;
  const goal=t.career.hud();
  assert.equal(goal.quest[0],'Drive 4.5 km');
  assert.equal(goal.quest[1],'+6 bolts +1 kit');
  t.data.progress[0]=t.goal(0);g.placeButtons();
  assert(g.button('Review task rewards'));
  near(goal.ratio,3.5/8);
  g.placeButtons();click(g,'Open quests');
  assert(g.button('Track long road'));
  assert.equal(t.data.bolts,30);
  s.advance(0,4.5);
  assert(t.career.hud().ready);
  const kits=g.Service.state.kits;
  assert(s.claim());assert(!s.claim());
  const back=g.reload();
  assert.equal(back.Trip.data.bolts,36);
  assert.equal(back.Service.state.kits,kits+1);
  const nearStop=game({data:{...data,tourCR:25.2e9-1,earned:25.2e9}});
  assert.match(nearStop.Trip.career.hud().quest[1],/after reset/)
});

test('NG+ cannot offer a paid Rally shortcut to unlock Rally itself',()=>{
  for(const [cup,km] of [[1,18.1],[2,19.9],[2,20]]){
    const g=game({data:{season:2,won:true,cup:8,earned:1e10,km:900,full:true,medals:4}});
    assert(g.Trip.prestige());
    const d=g.Trip.data;
    Object.assign(d,{cup,km,explored:km,wallet:238000,earned:250000,bolts:10,trips:3,skillTip:true,practiceSeen:true});
    d.level[0]=4;d.jobs[0]=1;d.cards.fill(1,0,5);
    g.Trip.save();
    const a=g.reload(),t=a.Trip,c=t.career;
    assert(t.data.newRun);
    const ready=cup===2&&km>=20;
    assert.equal(c.has('rally'),ready);
    const before=[t.data.wallet,t.data.bolts,t.data.medals,t.data.cut];
    a.placeButtons();click(a,'Open quests');
    if(ready){
      click(a,'open Rally');
      a.button('Free practice')
    }else{
      assert.throws(()=>a.button('open Rally'));
      assert.match(c.quest().next,/Club.*20 km/);
      assert.doesNotMatch(c.shortcut(),/Rally win/);
      click(a,'milestones');
      a.button('Buy cup')
    }
    assert.deepEqual([t.data.wallet,t.data.bolts,t.data.medals,t.data.cut],before)
    if(cup===1){
      assert(!t.promote());
      t.data.km=t.data.explored=20;
      assert(!c.has('rally'));
      assert(t.promote());
      assert.equal(t.data.bolts,7);
      assert.equal(t.data.wallet,218000);
      const restored=a.reload();
      assert(restored.Trip.career.has('rally'));
      restored.placeButtons();click(restored,'Open quests','open Rally');
      restored.button('Free practice')
    }
  }
});
