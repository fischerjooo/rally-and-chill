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
