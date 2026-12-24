'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {game}=require('./fixtures/game.cjs');

// Keep real layout and automatic control refresh. Only stub paint
// operations. The browser suite checks the rendered pixels.
const roadbook=window=>vm.runInContext(`
  ui.createLinearGradient=()=>({addColorStop(){}});
  ui.save=ui.restore=()=>{};
  canvas=()=>({getContext:()=>({fillRect(){},clearRect(){}})});
  Book
`,window);

for(const device of ['keyboard','gamepad'])test(device+' follows the visible book as it grows',()=>{
  const {Trip:t,window:w,GamepadInput:pad,placeButtons,button,play}=game();
  const book=roadbook(w);
  w.Pixel.draw=()=>{};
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
  for(const k of ['s','b','r','w','g'])key(k);
  assert.deepEqual(list(''),['Drive settings'],'locked shortcuts must keep the driver on the road');
  t.credit(12,true);
  placeButtons();act('b',1);
  assert.deepEqual(list(''),['Back to drive','Buy engine']);
  if(device==='keyboard'){key('Tab');button('Buy engine').focus()}
  assert.equal(w.document.activeElement.title,'Buy engine');
  button('Buy engine').click();
  t.credit(5000,true);
  book.draw();
  assert.deepEqual(list(''),['Back to drive','Buy engine'],'cash cannot skip the opening lesson');

  play(48,1);
  book.draw();
  assert.equal(w.document.activeElement.title,'Buy engine','adding a tab must preserve focus');
  assert.deepEqual(list('tab'),['garage','Journey','drive']);
  right();button('Career journey');
  assert.deepEqual(list('league'),['Career journey','Jobs list']);
  assert(t.claim(0));
  right();button('Reset all progression');
  assert.deepEqual(list('setting'),['sound mute','drive pause']);
  play(28,1);
  book.draw();
  button('Toggle camera tour');
  left();left();button('Buy engine');
  assert.deepEqual(list('part'),['engine','navigator']);
  play(95,1);
  book.draw();
  assert.deepEqual(list('tab'),['garage','Journey','drive']);
  assert(t.promote());
  book.draw();
  assert.deepEqual(list('tab'),['garage','Journey','album','drive']);
  assert.deepEqual(list('part'),['engine','navigator','dash cam']);
  right();right();
  assert.equal(list('card').length,1);
  assert.deepEqual(list('pair'),[]);
  play(87,1);
  book.draw();
  button('Drive pair');
  left();button('Slower tempo');
  left();button('Pin sunset valley');
  play(118,1);
  book.draw();
  left();button('Send recon');
  assert.deepEqual(list('shop'),[]);
  left();left();assert.equal(list('skill').length,3);
  assert.deepEqual(list('build'),[]);
  button('Learn torque').click();
  assert.equal(list('skill').length,6);
  left();button('Pit stop');
  assert.deepEqual(list('tab'),['garage','skills','Journey','crew','routes','radio','album','drive']);
  left();assert.deepEqual(list('ascend'),[]);
});

test('settings let a first-time driver cancel or erase without exposing Journey or NG+',()=>{
  const {window:w,placeButtons,button,Trip:t}=game();
  const tap=(...names)=>names.forEach(name=>button(name).click());
  const labels=()=>w.document.getElementById('controls').children.map(b=>b.title);
  w.RallyApp={action:()=>'install',apply(){}};
  placeButtons();
  tap('Drive settings');
  const initial=['Back to drive','sound mute','drive pause','Install Rally Rama','Reset all progression'];
  assert.deepEqual(labels(),initial);
  tap('Reset all progression','Cancel reset');
  assert.deepEqual(labels(),initial);
  tap('Back to drive');
  t.credit(12,true);placeButtons();
  tap('Garage','Buy engine','Back to drive','Drive settings','Reset all progression','Review full reset');
  assert(!labels().includes('Journey'));
  tap('Erase all progression');
  assert.deepEqual(labels(),['Drive settings']);
  assert.equal(t.data.level[0],0);
});

test('late game controls and pixel labels fit narrow views even with an available PWA update',()=>{
  for(const [width,height] of [[320,568],[568,320],[640,360],[844,390],[390,844],[1280,720]]){
    const {window,button,placeButtons,scale}=game({width,height,data:{
      earned:1e15,wallet:1e15,cup:8,season:3,builds:[[5,4,4,3,4,3,3,1,1,1,1,1]],
      level:[20,20,3,3,3,3,3,3,3,3],repairs:{format:2,kits:100},
      shop:[30,20,11,26],bolts:1286,trips:500,run:1,left:236,crate:80,haul:186478551
    }});
    window.RallyApp={action:()=>'update',apply:()=>{}};
    const book=roadbook(window);
    placeButtons();button('Garage').click();
    for(const name of ['garage','skills','crew','routes','radio','album','drive']){
      button(name).click();
      const ink=[];
      window.Pixel.draw=(_,text,x,y,advance,h)=>{
        if(!text)return;
        const right=x+advance*String(text).length,bottom=y+h*(/[gjpqy,]/.test(text)?9/7:1);
        for(const row of ink)assert(x+.1>=row.right||y+.1>=row.bottom||right<=row.x+.1||bottom<=row.y+.1,
          [name,width,text,row.text].join('/'));
        ink.push({text,x,y,right,bottom})
      };
      book.draw();
      assert(ink.length>0);
      const controls=window.document.getElementById('controls').children.map(b=>b.padBox);
      for(const [i,a] of controls.entries()){
        assert(a.cx>=a.w/2-.01 && a.cy>=a.h/2-.01 && a.cx+a.w/2<=width/scale+.01 && a.cy+a.h/2<=height/scale+.01,a.id);
        for(const b of controls.slice(i+1)){
          assert(Math.abs(a.cx-b.cx)+.01>=(a.w+b.w)/2 || Math.abs(a.cy-b.cy)+.01>=(a.h+b.h)/2,
            [name,width,a.id,b.id].join('/'));
        }
      }
    }
    button('Ascension');button('Reset all progression');button('Update and reload Rally Rama');
    const config=window.document.getElementById('controls').children.filter(b=>!/^tab|^close/.test(b.padBox.id));
    assert(config.length<=8);
    assert(config.every(b=>b.padBox.h>=36));
  }
});
