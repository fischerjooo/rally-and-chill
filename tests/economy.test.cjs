'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {game, near, start, saveKey} = require('./fixtures/game.cjs');

test('first minute offers the engine and first task without starting wear', () => {
  const {Trip, Service, play} = game();
  assert.equal(Trip.rate(), 1);
  assert.equal(Trip.buy(0), false);
  assert.equal(Trip.tune(1), false);
  assert.equal(Trip.pin(1), false);
  assert.equal(Service.test(), false);
  play(12);
  near(Trip.data.wallet, 12);
  assert.ok(Trip.buy(0));
  near(Trip.data.wallet, 0);
  near(Trip.rate(), 1.65);
  assert.equal(Trip.cost(0),16);
  assert.equal(Trip.cost(0,2),28);
  play(2.95);
  assert.equal(Service.pending(), 0);
  play(.05);
  assert.equal(Service.pending(), 0);
  assert(!Service.available(0));
  play(17);
  assert.ok(Trip.data.earned >= 42);
  assert.ok(Trip.data.wallet < 42);
  assert(!Trip.tune(1));
  assert(!Trip.pin(1));
  play(15);
  assert(Trip.claim(0));
  assert.equal(Trip.pin(2), false);
});

test('wear integrates across event boundaries and plateaus at 40% lost production', () => {
  const live = game({unlocked:true});
  let elapsed = 0;
  let produced = 0;
  const deadlines = [15, 64, 132, 214, 309];

  // Each fault loses 0 to 8% linearly for 720s and 8% thereafter.
  function missed(seconds) {
    const age = Math.max(0, seconds);
    return .04 * Math.min(age, 720) ** 2 / 720 + .08 * Math.max(0, age - 720);
  }

  for (const seconds of [10, 15, 30, 64, 133, 309, 735, 1029, 3600]) {
    const expected = seconds - deadlines.reduce((loss, at) => loss + missed(seconds - at), 0);
    for (; elapsed < seconds; elapsed++) {
      for (let frame = 0; frame < 10; frame++) produced += live.Service.tick(.1);
    }
    const away = game({unlocked:true}).reload(seconds);
    near(produced, expected);
    near(away.Trip.data.wallet, expected * away.Trip.awayRate());
    assert.equal(away.Service.pending(), deadlines.filter(t => t <= seconds).length);
    assert.equal(live.Service.loss(), away.Service.loss());
  }
  assert.equal(live.Service.loss(), 40);
  near(live.Trip.rate(), .6);
});

test('independent part health colors, upgrades slow wear on their own parts', () => {
  const {Service} = game({unlocked:true});
  const upgraded = game({unlocked:true,data: {level: [10]}}).Service;
  assert.equal(Service.color(0), '#6df49a');
  Service.tick(285);
  upgraded.tick(285);
  near(Service.health(0), .5);
  assert.equal(Service.color(0), '#ffd04b');
  assert.notEqual(Service.color(0), Service.color(3));
  assert.ok(upgraded.health(0) > Service.health(0));
  near(upgraded.health(3), Service.health(3));
  Service.tick(450);
  assert.equal(Service.color(0), '#ff4e4e');
});

test('away credit respects the time cap, sleep timer, explicit pause and clock rollback', () => {
  const capped = game().reload(8 * 3600);
  near(game().reload(48 * 3600).Trip.data.wallet, capped.Trip.data.wallet);
  near(capped.reload(-600).Trip.data.wallet, capped.Trip.data.wallet);
  const timed = game();
  timed.drive.remaining = timed.drive.timer = 120;
  timed.Trip.save();
  const stopped = timed.reload(600);
  assert.ok(stopped.drive.pause);
  near(stopped.Trip.data.wallet, game().reload(120).Trip.data.wallet);
  near(stopped.reload(600).Trip.data.wallet, stopped.Trip.data.wallet);
  const paused = game();
  paused.setPause(true);
  paused.play(60);
  assert.equal(paused.Trip.data.wallet, 0);
  assert.equal(paused.reload(3600).Service.pending(), 0);
});

test('pagehide and visibility changes cannot double count an absence', () => {
  const tab = game();
  tab.hide(true);
  tab.window.emit('pagehide');
  tab.wait(900);
  tab.hide(false);
  tab.window.emit('pageshow');
  const expected = game().reload(900);
  near(tab.Trip.data.wallet, expected.Trip.data.wallet);
  assert.equal(tab.Service.loss(), expected.Service.loss());
});

test('returning tab picks up a newer purchase from another tab', () => {
  const old = game();
  old.hide(true);
  const second = old.reload(60);
  assert.ok(second.Trip.buy(0));
  old.wait(60);
  old.hide(false);
  assert.equal(old.Trip.data.level[0], 1);
  near(old.Trip.data.wallet, second.Trip.data.wallet);
});

test('pre-wear save retains earned money, paid jobs and pending sockets without retroactive loss', () => {
  const old = game({
    unlocked:true, now: start + 3600000,
    data: {
      time: start, earned: 1200, wallet: 337,
      repairs: {kits: 17, levels: [0, 5], records: [{bits: 5}, {step: 6, paid: true, prize: 81}]}
    }
  });
  const {Service, Trip} = old;
  near(Trip.data.wallet, 337 + Trip.baseRate() * Trip.awayRate() * 3600);
  assert.equal(Service.state.kits, 17);
  assert.equal(Service.pending(), 1);
  assert.equal(Service.loss(), 0);
  assert.deepEqual([...Service.targets()], [1, 3]);
  Service.select(1);
  assert.ok(Service.record().paid);
  assert.equal(Service.test(), false);
  assert.equal(old.reload().Service.wait(), 15);
});

test('six-scene album and former factory inventory migrate only once', () => {
  let tab = game({data: {
    format: 1, cards: [1, 0, 0, 0, 0, 2, 1],
    yard: {orders: 7, grid: [{lv: 2}, null], shelf: [{lv: 1}], stock: [6, 6, 6]}
  }});
  for (let i = 0; i < 3; i++) {
    assert.equal(tab.Trip.data.cards[5], 2);
    assert.equal(tab.Trip.data.cards[6], 0);
    assert.equal(tab.Trip.data.cards[10], 1);
    assert.equal(tab.Service.state.kits, 6);
    assert.equal(tab.Service.total(), 7);
    tab = tab.reload();
  }
});

test('unreadable saves and disabled storage leave a playable game', () => {
  const damaged = game({store: new Map([[saveKey, '{']])});
  assert.equal(damaged.saved().earned, 0);
  const guest = game({denied: true});
  guest.play(20);
  assert.equal(guest.Trip.stored, false);
  assert.ok(guest.Trip.buy(0));
  assert.equal(guest.Service.pending(), 0);
});

test('skills require prerequisites, persist through reload and can fund automatic purchases', () => {
  const tab = game({unlocked:true,data: {earned: 2000, wallet: 500, cup: 1}});
  const {Trip} = tab;
  assert.equal(Trip.train(8), false);
  assert.equal(Trip.mechanic(0), false);
  for (const i of [2, 5, 8]) assert.ok(Trip.train(i));
  assert.ok(Trip.mechanic(0));
  tab.play(3.1);
  assert.equal(Trip.data.level[0], 1);
  const restored = tab.reload().Trip;
  assert.equal(restored.data.target, 0);
  assert.equal(restored.data.tree[8], 1);
  assert.equal(restored.spare(), restored.skillTotal() - 3);
});

test('a completed dispatch is collectible only once, including across reload', () => {
  const tab = game({unlocked:true,data: {earned: 220, wallet: 10}});
  assert.ok(tab.Trip.send(0));
  assert.equal(tab.Trip.send(1), false);
  const ready = tab.reload(120);
  const {Trip} = ready;
  assert.equal(Trip.data.trips, 1);
  const {wallet, haul} = Trip.data;
  assert.ok(haul > 0);
  assert.equal(Trip.send(0), false);
  assert.ok(Trip.collect());
  near(Trip.data.wallet, wallet + haul);
  assert.equal(Trip.data.bolts, 2);
  assert.equal(ready.reload().Trip.collect(), false);
});

test('first cup spends one fee, retains the album and permanently raises income', () => {
  const tab = game({data: {earned: 1200, wallet: 1000, bolts: 1, km: 4, level:[1],jobs:[1],cards: [2, 1, 1]}});
  const base = tab.Trip.baseRate();
  assert.ok(tab.Trip.promote());
  const {Trip} = tab.reload();
  assert.equal(Trip.data.cup, 1);
  assert.equal(Trip.data.bolts, 0);
  assert.equal(Trip.data.wallet, 0);
  assert.equal(Trip.gallery(), 3);
  assert.equal(Trip.promote(), false);
  near(Trip.baseRate(), base * 1.25);
});

test('part payback excludes temporary boost and non-income parts',()=>{
  const {Trip:t}=game();
  assert.equal(t.payback(0),'19s');
  t.data.boost=5;
  assert.equal(t.payback(0),'19s');
  assert.equal(t.payback(2),null);
  t.data.level[0]=t.limit[0];
  assert.equal(t.payback(0),null);
});

test('legacy skill spending remains fixed through reload until ascension or new game',()=>{
  for(const reset of ['prestige','reset']){
    const tab=game({unlocked:true,data:{earned:1e7,cup:3,build:1,builds:[[2],[2,0,0,1],[0,2]]}});
    const t=tab.Trip,spare=t.spare();
    assert.equal(t.refundPoint,undefined);
    assert.equal(t.build,undefined);
    for(const i of [-1,12,.5,'1'])assert.equal(t.train(i),false);
    for(const i of [2,5,8])assert(t.train(i));
    assert(t.mechanic(0));
    const saved=tab.reload().Trip;
    assert.equal(saved.spare(),spare-3);
    assert.equal(saved.data.target,0);
    assert.deepEqual(Array.from(saved.data.tree.slice(0,9)),[2,0,1,1,0,1,0,0,1]);
    assert(saved[reset]());
    const next=tab.reload().Trip;
    assert.equal(next.data.season,reset==='prestige'?1:0);
    assert(next.data.tree.every(n=>!n));
    assert(next.data.builds.flat().every(n=>!n));
    assert.equal(next.data.target,-1)
  }
});

test('failed skill saves do not spend points or change the active legacy allocation',()=>{
  const g=game({unlocked:true,data:{earned:5000,cup:1,build:2,builds:[[2],[1],[1]]}});
  const t=g.Trip,n=t.spare(),prior=g.saved(),store=g.window.localStorage,write=store.setItem;
  g.window.localStorage.setItem=()=>{throw Error('QuotaExceededError')};
  assert.equal(t.train(0),false);
  assert.equal(t.spare(),n);
  assert.equal(t.data.tree[0],1);
  assert.equal(t.data.builds[2][0],1);
  assert.deepEqual(g.saved(),prior)
  assert.match(t.notice.text,/save failed/);
  store.setItem=write;
  assert(t.train(0));
  assert.doesNotMatch(t.notice.text,/try again/);
  assert.match(g.window.document.getElementById('receipt').textContent,/torque 2\/5/i);
  assert.equal(g.reload().Trip.spare(),n-1)
});

test('rank meter uses fractional season earnings and resets at each boundary',()=>{
  const {Trip:t}=game();
  for(const [earned,remaining] of [[0,50],[49.9,1],[50,52],[102,107],[207.9,1],[208.09,217]]){
    t.data.tourCR=earned;
    const p=t.rankProgress();
    assert.equal(p.remaining,remaining);
    assert(p.fraction>=0&&p.fraction<1);
  }
  t.data.tourCR=1e15;
  assert.equal(t.rankProgress(),null);
});

test('failed writes preserve pause and timer semantics without advancing the committed revision',()=>{
  for(const paused of [true,false]){
    const tab=game(),{Trip:t,drive,window:w}=tab;
    drive.pause=!paused;
    t.save();
    const rev=tab.saved().revision,write=w.localStorage.setItem;
    w.localStorage.setItem=()=>{throw Error('quota')};
    drive.pause=paused;
    drive.timer=60;drive.remaining=20;
    const before=t.data.wallet;
    tab.hide(true);tab.wait(3600);tab.hide(false);
    const gain=t.data.wallet-before;
    if(paused)assert.equal(gain,0);
    else assert(gain>0&&gain<=20);
    assert(drive.pause);
    tab.hide(false);
    assert.equal(t.data.wallet,before+gain);
    w.localStorage.setItem=write;
    assert(t.save());
    assert.equal(tab.saved().revision,rev+1);
    assert.equal(tab.reload().Trip.data.wallet,t.data.wallet);
  }
});

test('veteran points pay automatically and maxed ranks stay fixed',()=>{
  const {Trip:t}=game({unlocked:true,data:{earned:1e14,wallet:1e14}});
  t.data.tourCR=1e14;
  t.data.tree=Array.from(t.caps);
  assert.equal(t.veteran(),9);
  assert.equal(t.availablePoints(),0);
  assert(!t.train(0));
  assert.equal(t.availablePoints(),0);
  assert.equal(t.veteran(),9);
});

test('Auto DJ protects away income and cargo without retuning or duplicating rewards',()=>{
  function trip(dj,earned){
    const g=game({unlocked:true,data:{full:true,km:80,cup:3,earned,tourCR:earned,wallet:1e5,level:[12,4,4,4,4,12,3,12],jobs:[4,3,1],builds:[[0,1,0,0,1]]}}),t=g.Trip;
    if(dj)t.train(7);
    const best=t.dial.filter(t.career.station).sort((a,b)=>t.radioTier[b]-t.radioTier[a])[0];
    t.tune(dj?0:best,true);
    t.send(0);
    t.save();
    const n=g.reload(28800).Trip;
    assert.equal(n.data.station,dj?0:best);
    assert.equal(g.reload().Trip.data.wallet,n.data.wallet);
    assert.ok(n.data.haul>0);
    return [n.data.wallet,n.data.haul,n.data.crate,n.gallery()];
  }
  for(const earned of [1e10,2000])assert.deepEqual(trip(true,earned),trip(false,earned));
});

test('Mechanic keeps the old target, adds one slot per rank and rotates paid fits transactionally',()=>{
  const g=game({unlocked:true,data:{earned:1e8,wallet:1e6,cup:4,target:0,builds:[[0,0,1,0,0,1,0,0,1]]}});
  const t=g.Trip,d=t.data,store=g.window.localStorage,write=store.setItem;
  const ids=()=>Array.from(d.autos);
  assert.deepEqual(ids(),[0]);
  assert(!t.mechanic(1));
  assert.deepEqual(ids(),[0]);
  assert(t.train(8));
  const wallet=d.wallet;
  store.setItem=()=>{throw Error('quota')};
  assert(!t.mechanic(1));assert(!t.mechanic(0));
  assert.deepEqual(ids(),[0]);
  store.setItem=write;
  assert(t.mechanic(1));assert.equal(d.wallet,wallet);
  assert.deepEqual(Array.from(g.saved().autos),[0,1]);
  store.setItem=()=>{throw Error('quota')};
  g.play(3.1);
  assert.deepEqual(Array.from(d.level.slice(0,2)),[0,0]);
  assert.deepEqual(ids(),[0,1]);
  store.setItem=write;
  g.play(3.1);
  assert.equal(d.level.join(), '1,0,0,0,0,0,0,0,0,0');
  const h=g.reload(),r=h.Trip;
  assert.deepEqual(Array.from(r.data.autos),[1,0]);
  h.play(3.1);
  assert.equal(r.data.level.join(), '1,1,0,0,0,0,0,0,0,0');
  assert(r.mechanic(0));assert.deepEqual(Array.from(h.saved().autos),[1]);
  assert(r.prestige());
  assert.equal(h.reload().Trip.data.autos.length,0)
});

test('Auto slots filter duplicate, invalid, capped and excess entries and retain Veteran income',()=>{
  const g=game({unlocked:true,data:{earned:1e14,tourCR:1e14,wallet:1e14,level:[49,0,6],autos:[2,0,0,1,-1,3],builds:[[0,0,1,0,0,1,0,0,2]]}});
  const t=g.Trip,d=t.data;
  assert.equal(t.veteran(),9);
  assert.equal(t.availablePoints(),36);
  assert.deepEqual(Array.from(d.autos),[0,1]);
  assert(t.buy(0));assert.deepEqual(Array.from(d.autos),[1]);
  while(t.train(8)){}
  assert.equal(d.tree[8],10);
  assert.equal(t.veteran(),9);
  assert.equal(t.caps[8],t.upgrades.length);
  assert(!t.mechanic(0));assert(!t.mechanic(2));
  assert(t.reset());assert.equal(g.reload().Trip.data.autos.length,0)
});
