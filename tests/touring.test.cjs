'use strict';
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
  assert.equal(t.cruiseSpeed(),116);
});

test('quotes skip flat levels without changing the car',()=>{
  const t=game().Trip;
  assert.equal(t.speedStep(0).gain,6);
  assert.equal(t.speedStep(0,1).level,4);
  assert.equal(t.speedStep(4,1).level,3);
  assert.equal(t.speedStep(6,11),null);
  assert.equal(t.cruiseSpeed(),86);
});
