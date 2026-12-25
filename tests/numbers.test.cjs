'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {game}=require('./fixtures/game.cjs');
test('credit readouts never round up to a higher tier',()=>{
  const {fmt}=game().Trip;
  for(const [amount,expected] of [[9999,'9999'],[10000,'10k'],[10999,'10.9k'],[999999,'999k'],[1e6,'1m'],[1.234e9,'1.23b'],[1e15-1,'999t'],[1e15,'1q'],[Infinity,'0'],[NaN,'0']]){
    assert.equal(fmt(amount),expected,String(amount));
  }
});
