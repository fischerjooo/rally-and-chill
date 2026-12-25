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
  assert.equal(g.window.document.getElementById('coach').textContent,t.notice.text);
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
