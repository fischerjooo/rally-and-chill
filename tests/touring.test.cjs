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
