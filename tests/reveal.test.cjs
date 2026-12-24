'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {game}=require('./fixtures/game.cjs');

for(const device of ['keyboard','gamepad'])test(device+' follows the visible book as it grows',()=>{
  const {Trip:t,window:w,GamepadInput:pad,placeButtons,button,play}=game();
  const key=key=>w.emit('keydown',{key});
  const poll=i=>{
    w.navigator={getGamepads:()=>[{mapping:'standard',index:0,axes:[0,0,0,0],buttons:{[i]:{value:1}}}]};
    pad.poll(w.performance.now())
  };
  const press=i=>{poll(i);poll()};
  const act=(k,i)=>device==='keyboard'?key(k):press(i);
  const right=()=>act('ArrowRight',5),left=()=>act('ArrowLeft',4);
  const list=prefix=>w.document.getElementById('controls').children
    .filter(b=>b.padBox.id.startsWith(prefix)).map(b=>b.title);
  w.bindHUDKeys();
  placeButtons();poll();
  key('s');button('Garage'); // locked shortcut keeps the driver on the road
  act('b',1);
  assert.deepEqual(list('tab'),['garage','Journey','radio','drive']);
  assert.deepEqual(list('part'),['engine','navigator']);
  right();button('Career journey');
  right();button('Slower tempo');
  left();left();button('Buy engine');
  if(device==='keyboard'){key('Tab');button('Buy engine').focus()}
  else for(let j=0;j<6&&w.document.activeElement.title!=='Buy engine';j++)press(13);
  assert.equal(w.document.activeElement.title,'Buy engine');

  t.credit(42,true);placeButtons();
  assert.equal(w.document.activeElement.title,'Buy engine','adding a tab must preserve focus');
  assert.deepEqual(list('part'),['engine','navigator','dash cam']);
  right();right();button('Pin sunset valley');
  t.credit(2000,true);placeButtons();
  left();button('Send recon');
  left();left();button('Buy engine');
  right();button('Career journey'); // skills still require a cup
  assert(t.buy(2));
  play(180,1);
  assert(t.claim(0)&&t.promote());
  placeButtons();
  left();button('Build 1');
  assert.deepEqual(list('tab'),['garage','skills','Journey','crew','routes','radio','album','drive']);
});
