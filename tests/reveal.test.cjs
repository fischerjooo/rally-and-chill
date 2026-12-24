'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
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

test('late game controls and pixel labels fit narrow views even with an available PWA update',()=>{
  for(const [width,height] of [[320,568],[568,320],[640,360],[844,390],[390,844],[1280,720]]){
    const {window,button,placeButtons,scale}=game({width,height,data:{
      earned:1e15,wallet:1e15,cup:8,season:3,builds:[[5,4,4,3,4,3,3,1,1,1,1,1]],
      level:[20,20,3,3,3,3,3,3,3,3],repairs:{format:2,kits:100},
      shop:[30,20,11,26],bolts:1286,trips:500,run:1,left:236,crate:80,haul:186478551
    }});
    window.RallyApp={action:()=>'update',apply:()=>{}};
    // Measure the actual final text sprites, including descenders. Stub
    // canvas paint operations only. The browser suite renders real frames.
    const book=vm.runInContext(`
      ui.createLinearGradient=()=>({addColorStop(){}});
      canvas=()=>({getContext:()=>({fillRect(){},clearRect(){}})});
      Book
    `,window);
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
