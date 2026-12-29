'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {game,near}=require('./fixtures/game.cjs');

// Keep real layout and automatic control refresh. Only stub paint
// operations. The browser suite checks the rendered pixels.
const roadbook=window=>vm.runInContext(`
  ui.createLinearGradient=()=>({addColorStop(){}});
  ui.save=ui.restore=()=>{};
  canvas=()=>({getContext:()=>({fillRect(){},clearRect(){},createLinearGradient:ui.createLinearGradient,beginPath(){},arc(){},fill(){}})});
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
  if(device==='keyboard')key('Tab');
  assert.equal(w.document.activeElement.title,'Back to drive');
  act('ArrowDown',7);

  assert.equal(w.document.activeElement.title,'Buy engine');
  button('Buy engine').click();
  t.credit(5000,true);
  book.draw();
  assert.deepEqual(list(''),['Back to drive','Buy engine'],'cash cannot skip the opening lesson');

  play(48,1);
  book.draw();
  assert.equal(w.document.activeElement.title,'Buy engine','adding a tab must preserve focus');
  assert.deepEqual(list('tab'),['garage','Career','Drive settings']);
  right();button('Quests');
  assert.deepEqual(list('league'),['Quests','Tasks']);
  assert(t.claim(0));
  right();button('Review reset');
  assert.deepEqual(list('setting'),[]);
  play(28,1);
  book.draw();
  button('Auto camera');
  left();left();button('Buy engine');
  assert.deepEqual(list('part'),['engine','navigator']);
  play(95,1);
  book.draw();
  assert.deepEqual(list('tab'),['garage','Career','Drive settings']);
  assert(t.promote());
  book.draw();
  assert.deepEqual(list('tab'),['garage','Career']);
  button('More').click();
  assert.deepEqual(list('tab'),['Photos','Drive settings']);
  button('Back to main tabs').click();
  assert.deepEqual(list('part'),['engine','navigator','dash cam']);
  right();right();
  assert.equal(list('card').length,1);
  assert.deepEqual(list('pair'),[]);
  play(129,1);
  book.draw();
  button('Drive for print');
  left();button('Next song');button('FM dial');
  button('FM dial').click();
  assert(list('pick').length>0&&list('pick').length<t.stations.length);
  assert(!list('pick').includes('moon garden'),'the dial respects career unlocks');
  left();button('sunset valley').click();button('Drive here — sunset valley');
  play(205,1);
  book.draw();
  left();button('Send recon');
  assert.deepEqual(list('shop'),[]);
  left();left();assert.equal(list('skill').length,3);
  assert.deepEqual(list('build'),[]);
  button('Learn torque').click();
  assert.equal(list('skill').length,6);
  left();button('Pit stop');
  assert.deepEqual(list('tab'),['garage','skills','Career','crew','routes']);
  button('More').click();
  assert.deepEqual(list('tab'),['FM radio','Photos','Drive settings']);
  button('Back to main tabs').click();
  left();assert.deepEqual(list('ascend'),[]);
});

test('all owned songs are playable, separately from postcard stations',()=>{
  const {Trip,Radio,window:w,placeButtons,button}=game({unlocked:true,data:{earned:3e6,wallet:3e6}});
  const book=roadbook(w);
  w.Pixel.draw=()=>{};
  const tap=(...names)=>names.forEach(name=>button(name).click());
  const collect=prefix=>{
    const titles=[];
    for(let i=0;i<(prefix==='song'?5:3);i++){
      for(const b of w.document.getElementById('controls').children)
        if(b.padBox.id.startsWith(prefix))titles.push(b.title);
      tap('Next page')
    }
    return titles
  };
  for(let i=18;i<26;i++)assert(Trip.buySong(i));
  placeButtons();tap('Radio stations');
  const songs=Array.from(Radio.tracks,t=>'Play '+t.title);
  assert.equal(songs.length,26);
  assert.deepEqual(collect('song'),songs);
  tap(songs[5],'Next song');
  assert.equal(Radio.index,6);
  button(songs[6]);
  tap('Previous song',songs[5]);
  assert.equal(Radio.index,5);
  assert.equal(Trip.data.station,0);
  tap('FM dial');
  assert.deepEqual(collect('pick'),Array.from(Trip.dial,i=>Trip.stations[i]));
  tap('pine echo');
  assert.equal(Trip.data.station,1);
  assert.equal(Radio.index,Radio.featured(1));
  tap('Play songs','Mute music');
  assert(!Radio.playing);
  tap(songs[0]);
  assert(Radio.playing);
  assert.equal(Trip.data.station,1);
  tap('FM dial','Play featured song','Back to drive','Radio stations');
  assert.equal(Radio.index,Radio.featured(1));
  book.draw();
  button(songs[Radio.index])
});

test('a paused driver can queue a song and resume with one tap',()=>{
  const {drive,Radio,button,placeButtons}=game({unlocked:true,data:{paused:true}});
  placeButtons();
  button('Radio stations').click();
  button('Play Speed Trial').click();
  assert(drive.pause);
  button('Play music').click();
  assert(!drive.pause&&Radio.playing);
  assert.equal(Radio.index,1);
  button('Mute music')
});

test('radio sliders preview a drag, commit on release, and accept keyboard input',()=>{
  const {Radio,window:w,placeButtons,button,scale}=game({unlocked:true});
  const book=roadbook(w);
  w.Pixel.draw=()=>{};
  placeButtons();button('Radio stations').click();book.draw();
  const seek=button('Seek song'),volume=button('Music volume');
  const drag=(b,event,fraction)=>{
    const {cx,w}=b.padBox;
    b.emit('pointer'+event,{clientX:scale*(cx+w*(fraction-.5)),button:0,pointerId:1})
  };
  assert.equal(seek.role,'slider');
  drag(seek,'down',.3);drag(seek,'move',.87);book.draw();
  near(Radio.position,0);
  assert.equal(seek['aria-valuenow'],87);
  drag(seek,'cancel',.87);book.draw();
  near(Radio.position,0);
  assert.equal(seek['aria-valuenow'],0);
  drag(seek,'down',.25);drag(seek,'up',.57);
  near(Radio.position/Radio.duration,.57);
  seek.emit('keydown',{key:'ArrowLeft'});
  near(Radio.position/Radio.duration,.52);
  drag(volume,'down',.4);drag(volume,'up',.28);
  near(Radio.volume,.28);
  volume.emit('keydown',{key:'ArrowRight'});
  near(Radio.volume,.38);
  volume.emit('keydown',{key:'End'});
  near(Radio.volume,1)
});

test('settings let a first-time driver cancel or erase without exposing Journey or NG+',()=>{
  const {window:w,placeButtons,button,Trip:t}=game();
  const tap=(...names)=>names.forEach(name=>button(name).click());
  const labels=()=>w.document.getElementById('controls').children.map(b=>b.title);
  w.RallyApp={action:()=>'install',apply(){}};
  placeButtons();
  tap('Drive settings');
  const initial=['Back to drive','Install Rally & Chill','Review reset'];
  assert.deepEqual(labels(),initial);
  tap('Review reset','Cancel reset');
  assert.deepEqual(labels(),initial);
  tap('Back to drive');
  t.credit(12,true);placeButtons();
  tap('Buy engine','Drive settings','Review reset','Review full reset');
  assert(!labels().includes('Career'));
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
    for(const name of ['garage','skills','crew','routes','More','FM radio','Next page',
      'Get songs','Keep It Up • Buy 100 CR','Cancel purchase','Next page',
      'FM dial','Next page','Next page','Play songs','More','Photos','More','Drive settings']){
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
    button('Ascension');button('Review reset');button('Update and reload Rally & Chill');
    const config=window.document.getElementById('controls').children.filter(b=>!/^tab|^close/.test(b.padBox.id));
    assert(config.length<=8);
    assert(config.every(b=>b.padBox.h>=36));
  }
});

test('exploration unlocks music and transport skips locked tracks',()=>{
  const {Trip:t,Radio:r}=game({data:{song:{file:'music/dark-flow.mp3'}}});
  assert.equal(r.index,0);
  assert.equal(r.choose(1),false);
  r.skip(-1);assert.equal(r.index,0);
  t.data.explored=7;
  assert(r.choose(4));
  r.skip(1);assert.equal(r.index,8);
  r.skip(1);assert.equal(r.index,0);
  assert.equal(r.choose(20),false);
  assert.equal(t.buySong(20),false)
});

test('a record needs confirmation and is charged only once across reloads',()=>{
  const tab=game({unlocked:true,data:{wallet:150,earned:150}});
  const {Trip:t,Radio:r,button,placeButtons}=tab;
  const tap=name=>button(name).click();
  placeButtons();tap('Radio stations');
  tap('Get songs');
  tap('Keep It Up • Buy 100 CR');
  tap('Keep It Up • Buy 100 CR');
  assert.equal(t.data.wallet,150);
  tap('Cancel purchase');
  assert.equal(t.data.wallet,150);
  tap('Keep It Up • Buy 100 CR');
  assert.equal(t.data.wallet,150);
  tap('Keep It Up • Confirm 100 CR');
  assert.equal(t.data.wallet,50);
  assert.equal(r.index,18);
  button('Play Keep It Up');
  assert.match(t.notice.text,/100 CR/);
  assert(!t.buySong(18));
  assert(!t.buySong(19));
  const saved=tab.reload();
  assert(saved.Trip.ownsSong(18));
  assert(!saved.Trip.ownsSong(19));
  assert.equal(saved.Trip.data.wallet,50);
  assert.equal(saved.Radio.index,18)
});

test('skills expose selection, dependency and point availability to assistive technology',()=>{
  const {Trip:t,window:w,button}=game({unlocked:true,data:{earned:5000,wallet:5000,cup:1}});
  assert(t.train(0));
  assert(t.train(3));
  roadbook(w).open(1);
  assert.equal(button('torque')['aria-pressed'],true);
  assert.match(button('torque')['aria-description'],/Level 1 of 5/);
  assert.match(button('Learn torque')['aria-description'],/ascension/i);
  assert.match(button('Learn torque')['aria-description'],new RegExp('Points available: '+t.spare()));
  button('stereo').click();
  assert.equal(button('Learn stereo')['aria-disabled'],true);
  assert.match(button('Learn stereo')['aria-description'],/Requires focus/);
});

test('owned songs keep original IDs, hide locks and allow returning to the catalog',()=>{
  const {Trip:t,Radio:r,button,placeButtons}=game({data:{cup:1,explored:7,earned:5000,wallet:5000}});
  t.data.explored=7;
  placeButtons();
  button('Radio stations').click();
  button('Get songs').click();
  button('Next page').click();
  button('Play songs').click();
  button('Play Apex Shift').click();
  assert.equal(r.index,8);
  button('FM dial').click();
  button('Get songs').click();
  button('Next page');
});

test('owned view refreshes on distance gates and equal-size collection changes',()=>{
  const {Trip:t,Radio:r,button,placeButtons,window:w}=game({data:{cup:1,earned:5000,wallet:5000}});
  const book=roadbook(w);
  w.Pixel.draw=()=>{};
  t.data.explored=7;
  t.data.recordsBought=[r.tracks[18].file];
  placeButtons();
  button('Radio stations').click();
  button('Play songs').click();
  button('Play '+r.tracks[18].title);
  t.data.recordsBought[0]=r.tracks[19].file;
  book.draw();
  button('Play '+r.tracks[19].title);
  t.data.explored=10;
  book.draw();
  button('Next page');
});

test('the final spendable rank explains the next automatic bonus',()=>{
  const {Trip:t,window:w,button}=game({unlocked:true});
  t.data.tourCR=50*2.04**30.5;
  t.data.tree=Array.from(t.caps);
  assert.equal(t.skillTotal(),31);
  roadbook(w).open(1);
  assert.match(button('Learn torque')['aria-description'],/Next point adds 2% income/);
});

test('first bolt separates settings from the return to the road without spending a bolt',()=>{
  const g=game({data:{earned:60,km:1,level:[1],progress:[1]}});
  const book=roadbook(g.window);
  g.placeButtons();g.button('Open quests').click();g.button('claim task').click();
  const labels=()=>g.window.document.getElementById('controls').children.map(b=>b.title);
  assert.equal(new Set(labels()).size,labels().length);
  g.button('Drive settings').click();assert.equal(book.tab(),7);
  assert.throws(()=>g.button('drive pause'));g.window.setPause(true);g.button('Career').click();
  assert(!labels().includes('View road'));
  assert(labels().includes('Back to drive'));
  g.button('Drive settings').click();g.window.setPause(false);
  g.button('Career').click();g.button('Back to drive').click();
  assert.equal(vm.runInContext('menu',g.window),'home');
  assert.equal(g.Trip.data.bolts,1);
  assert.equal(g.Trip.data.jobs[0],1);
});

test('keyboard return to a paused road focuses Resume without starting the car',()=>{
  const g=game({data:{earned:75,km:1.1,level:[1],jobs:[1],bolts:1}});
  g.window.bindHUDKeys();g.placeButtons();
  g.button('Drive settings').click();assert.throws(()=>g.button('drive pause'));g.window.setPause(true);
  g.button('Career').click();g.window.emit('keydown',{key:'Tab'});
  const road=g.button('Back to drive');
  road.focus();road.click();
  assert.equal(g.drive.pause,true);
  assert.equal(g.window.document.activeElement.title,'Resume drive');
  g.window.document.activeElement.click();
  assert.equal(g.drive.pause,false);
});

test('one skill tree opens on the saved allocation and preserves alternative presets',()=>{
  const g=game({unlocked:true,data:{earned:1e7,trips:50,build:1,builds:[[2],[1,1,1,1],[0,2]]}});
  const {button,Trip:t}=g,d=t.data,total=t.skillTotal();
  const before=JSON.stringify(d.builds);
  roadbook(g.window).open(1);
  assert.equal(d.build,1);
  assert.throws(()=>button('Build 1'),/Missing button/);
  for(const label of ['Skill presets','Use preset 3','Refund all points','Refund one overrun point'])
    assert.throws(()=>button(label),/Missing button/);
  assert.equal(JSON.stringify(d.builds),before);
  assert.equal(t.spare(),total-4);
  button('focus').click();button('Learn focus').click();
  const back=g.reload().Trip;
  assert.equal(back.data.build,1);assert.equal(back.spare(),total-5);
  assert.deepEqual(Array.from(back.data.builds[0].slice(0,3)),[2,0,0]);
  assert.deepEqual(Array.from(back.data.builds[1].slice(0,4)),[1,2,1,1]);
  assert.deepEqual(Array.from(back.data.builds[2].slice(0,3)),[0,2,0]);
});

test('first skill unlock explains permanence and spends one point per deliberate click',()=>{
  const g=game({data:{earned:5000,cup:1,explored:12,full:false}});
  roadbook(g.window).open(1);
  assert.throws(()=>g.button('Skill presets'),/Missing button/);
  assert.match(g.button('Learn torque')['aria-description'],/ascension/i);
  const n=g.Trip.spare();
  g.button('Learn torque').click();
  assert.throws(()=>g.button('Refund all points'),/Missing button/);
  assert.equal(g.reload().Trip.data.tree[0],1);
  assert.equal(g.Trip.spare(),n-1);
});

test('pre-career skill saves retain the active third preset and all allocations',()=>{
  const g=game({data:{earned:1e7,build:2,builds:[[2],[0,1],[0,0,2]]}});
  const saved=g.Trip;
  roadbook(g.window).open(1);
  assert.throws(()=>g.button('Skill presets'),/Missing button/);
  assert.match(g.button('reserve')['aria-description'],/Level 2/);
  saved.save();
  const next=g.reload().Trip;
  assert.equal(next.data.build,2);
  assert.equal(JSON.stringify(next.data.builds),JSON.stringify(saved.data.builds));
  assert.equal(next.data.tree[2],2);
});

test('compact Garage keeps the pit strip, parts and purchase independently tappable',()=>{
  for(const [width,height] of [[320,568],[360,800],[390,844],[568,320],[844,390],[1280,720]]){
    const g=game({width,height,unlocked:true,data:{wallet:5000,earned:2e6,level:[4,1]}});
    roadbook(g.window).open();
    const rect=name=>g.button(name).padBox;
    for(const name of ['Pit stop','navigator','engine','Buy engine']){
      const {w,h}=rect(name);
      assert(Math.min(w,h)*g.scale>=44,width+' '+name)
    }
    g.button('Buy engine').click();
    assert.equal(g.Trip.data.level[0],5);
    g.button('Pit stop').click();
    g.button('Fuel tank');
  }
});

test('Reserve previews actual away limits and protects permanent points after Scout opens',()=>{
  const g=game({unlocked:true,data:{season:3,perks:[0,8,0],level:[0,0,0,0,0,0,0,12],earned:1e9,tourCR:1e9}});
  const t=g.Trip;
  roadbook(g.window).open(1);
  g.button('reserve').click();
  const learn=()=>g.button('Learn reserve');
  assert.match(learn()['aria-description'],/Capped.*Scout/);
  learn().click();
  const points=t.spare();
  assert.equal(learn()['aria-disabled'],true);
  learn().click();
  assert.equal(t.train(2),false);
  assert.equal(t.spare(),points);
  assert.ok(t.train(5));
  assert.deepEqual(Array.from(g.reload().Trip.data.tree).filter(Boolean),[1,1]);
});

test('Reserve shows partial income gains when hours are full',()=>{
  const g=game({unlocked:true,data:{season:3,perks:[0,7,0],level:[0,0,0,0,0,0,0,12],earned:1e9,tourCR:1e9}});
  roadbook(g.window).open(1);
  g.button('reserve').click();
  assert.match(g.button('Learn reserve')['aria-description'],/99%.*100%.*24h/);
});

test('capped Reserve remains available for explicit tree completion',()=>{
  const g=game({unlocked:true,data:{season:3,perks:[0,8,0],level:[0,0,0,0,0,0,0,12],trips:300}});
  const t=g.Trip;
  t.data.tree=Array.from(t.caps);
  t.data.tree[2]--;
  roadbook(g.window).open(1);
  g.button('reserve').click();
  assert.match(g.button('Learn reserve')['aria-description'],/completion only/);
  g.button('Learn reserve').click();
  assert.equal(g.reload().Trip.data.tree[2],4);
});

test('a completed part reports Garage mastery without offering a purchase',()=>{
  const g=game({unlocked:true,data:{full:true,earned:1e12,wallet:1e12,level:[49,50,6,12,12,12,12,12,12,8]}});
  roadbook(g.window).open(0);
  g.button('navigator').click();
  assert.equal(g.button('navigator fully fitted')['aria-disabled'],true);
  assert.match(g.button('navigator fully fitted')['aria-description'],/9 of 10/);
  assert.throws(()=>g.button('View navigator'),/Missing button/);
  g.button('engine').click();
  g.button('Buy engine').click();
  assert.throws(()=>g.button('Buy engine'),/Missing button/);
  const balance=g.Trip.data.wallet;
  const status=g.button('engine fully fitted');
  assert.match(status['aria-description'],/10 of 10/);
  status.click();
  assert.equal(g.Trip.data.wallet,balance);
  g.button('livery').click();
  g.button('Change paint').click();
  assert.equal(g.reload().Trip.data.paint,g.Trip.data.paint);
});

test('Skills connects claimable tasks, trips and prints to the next spendable point',()=>{
  const g=game({unlocked:true,data:{full:true,earned:2e6,jobs:[2],progress:[5],trips:4,cards:[1,1,1,1]}});
  const t=g.Trip,initial=t.availablePoints();
  const info=()=>{roadbook(g.window).open(1);return g.button('Learn torque')['aria-description']};
  assert.match(info(),/Claim a task.*1 point/);
  assert.ok(t.claim(0));
  assert.equal(t.availablePoints(),initial+1);
  assert.match(info(),/Crew trip.*1 point/);
  t.data.trips++;
  assert.match(info(),/new print.*1 point/);
  t.data.cards[4]=1;
  assert.match(info(),/Earn .* CR.*1 point/);
  t.data.trips=500;
  assert.match(info(),/veteran/i);
  assert.doesNotMatch(info(),/1 point/);
});

test('Skills uses earned CR remaining, regardless of wallet or unspent balance',()=>{
  const g=game({unlocked:true,data:{earned:60,wallet:1}});
  roadbook(g.window).open(1);
  const description=()=>g.button('Learn torque')['aria-description'];
  assert.match(description(),/Earn 42 CR.*1 point/);
  g.button('Learn torque').click();
  assert.match(description(),/Earn 42 CR.*1 point/);
  assert.equal(g.Trip.availablePoints(),0);
});

test('cup entry separates retained milestones from the exact fee',()=>{
  const {Trip:t,window:w,button}=game({data:{full:true,cup:1,earned:2e6,wallet:25000,bolts:2,cards:[1,1],km:300,trips:4}});
  const book=roadbook(w);
  book.open(2);
  button('Milestones').click();
  const d=t.data;
  const state=()=>[d.cup,d.wallet,d.bolts,d.km,t.gallery(),d.trips];
  button('Buy cup').click();
  assert.deepEqual(state(),[1,25000,2,300,2,4]);
  assert.match(button('Buy cup')['aria-description'],/Pay 20k CR .*3 bolts/);
  const buy=()=>button('Buy cup');
  assert.equal(String(buy()['aria-disabled']),'true');
  assert.match(buy()['aria-description'],/1 more bolt/);
  d.bolts++;
  d.wallet=19990;
  buy().focus();
  assert.match(buy()['aria-description'],/10 more CR/);
  d.wallet=25000;
  for(const [key,value,pattern] of [['km',0,/Drive 10 km/],['cards',[],/new photos/],['trips',0,/Crew trips/]]){
    const old=d[key];
    d[key]=value;
    button('Milestones').click();
    assert.match(buy()['aria-description'],pattern);
    d[key]=old;
  }
  book.draw();
  assert.equal(String(buy()['aria-disabled']),'false');
  button('Buy cup').click();
  assert.deepEqual(state(),[2,5000,0,300,2,4]);
});

test('Map separates preview, active scenery, pin and automatic touring',()=>{
  const {Trip:t,window:w,button,drive}=game({unlocked:true,data:{earned:2e6,visits:[73,0,299]}});
  const book=roadbook(w);
  book.open(4);
  assert.equal(button('sunset valley')['aria-current'],'location');
  assert.match(button('Stay here — sunset valley')['aria-description'],/Auto tour/);
  button('red canyon').click();
  assert.equal(t.data.pin,-1);
  assert.equal(drive.scene,0);
  assert.equal(String(button('red canyon')['aria-pressed']),'true');
  assert.equal(button('sunset valley')['aria-current'],'location');
  assert.match(button('Drive here — red canyon')['aria-description'],/00:01/);
  button('Drive here — red canyon').click();
  assert.equal(t.data.pin,2);
  assert.equal(drive.auto,false);
  book.open(4);
  assert.equal(button('red canyon')['aria-current'],'location');
  assert.throws(()=>button('Drive here — red canyon'));
  button('Resume auto tour').click();
  assert.equal(t.data.pin,-1);
  assert.equal(drive.auto,true);
  assert.equal(t.data.visits[2],299);
});

test('the next scenery hint respects discovery limits and lifetime earnings',()=>{
  const {Trip:t}=game({data:{earned:2000,explored:6,km:50,cup:1,level:[1],jobs:[1],full:false}});
  const c=t.career;
  assert.equal(c.nextSceneHint(),'red canyon: drive 4 km');
  c.explore(20);
  assert.equal(c.nextSceneHint(),'violet tunnel: earn 500 CR');
  t.data.earned=4600;
  assert.equal(c.nextSceneHint(),'night city: buy Club cup');
  t.data.cup=2;
  assert.equal(c.nextSceneHint(),'night city: drive 6 km');
  t.data.full=true;
  assert.equal(c.nextSceneHint(),'coral coast: earn 9700 CR');
  t.data.earned=2e6;
  assert.equal(c.nextSceneHint(),'');
});

test('Get separates free exploration from purchases and keeps review stable across unlocks',()=>{
  const {Trip:t,window:w,button}=game({data:{cup:1,explored:7,earned:1500,wallet:30}});
  const book=roadbook(w);w.Pixel.draw=()=>{};
  book.open(5);
  button('Play Apex Shift');
  assert.throws(()=>button('Keep It Up • Buy 100 CR'));
  button('Get songs').click();
  assert.throws(()=>button('Drive for free song'));
  assert.match(button('Get songs')['aria-description'],/10 km/);
  button('Keep It Up • Buy 100 CR').click();
  const buy=()=>button('Keep It Up • Confirm 100 CR');
  assert.equal(String(buy()['aria-disabled']),'true');
  assert.match(buy()['aria-description'],/Earn 70 more CR/);
  t.data.explored=10;
  t.data.wallet=100;book.draw();
  assert.equal(String(buy()['aria-disabled']),'false');
  assert.match(buy()['aria-description'],/Keep through ascension/);
  button('Next page').click();
  assert.throws(buy);
  assert.equal(t.data.wallet,100);
  assert.equal(t.ownsSong(18),false);
  t.data.explored=20;book.draw();
  button('Get songs').click();
  assert.match(button('View Club cup')['aria-description'],/Club cup/);
});

test('a failed record save keeps the review and permits one deliberate retry',()=>{
  const {Trip:t,window:w,Radio:r,button}=game({unlocked:true,data:{wallet:150,earned:150}});
  roadbook(w).open(5);
  button('Get songs').click();
  button('Keep It Up • Buy 100 CR').click();
  const storage=w.localStorage,write=storage.setItem;
  storage.setItem=()=>{throw Error('full')};
  button('Keep It Up • Confirm 100 CR').click();
  assert.equal(t.data.wallet,150);
  assert(!t.ownsSong(18));
  assert.equal(r.index,0);
  storage.setItem=write;
  button('Keep It Up • Confirm 100 CR').click();
  assert.equal(t.data.wallet,50);
  assert(t.ownsSong(18));
});

test('a repeated purchase tap cannot skip the new song, but later intent works',()=>{
  const {Trip:t,Radio:r,window:w,button}=game({width:320,height:568,unlocked:true,data:{wallet:150,earned:150}});
  roadbook(w).open(5);
  button('Get songs').click();
  button('Keep It Up • Buy 100 CR').click();
  const tap=(name,timeStamp)=>button(name).emit('click',{detail:1,clientX:205,clientY:530,timeStamp});
  tap('Keep It Up • Confirm 100 CR',1000);
  tap('Next song',1100);
  assert.equal(r.index,18);
  assert.equal(t.data.wallet,50);
  tap('Next song',1550);
  assert.equal(r.index,0);
});

test('Pics can drive the selected road between Map and FM unlocks',()=>{
  const {Trip:t,window:w,button,drive}=game({data:{passExplore:0,explored:6.1,full:false,cup:1,earned:1600,level:[1],jobs:[1]}});
  roadbook(w).open(6);
  assert(!t.career.tab(5));
  assert.throws(()=>button('Next station'));
  button('pine forest').click();
  assert.equal(drive.scene,0);
  button('Drive for print').click();
  assert.equal(drive.scene,1);
  assert.equal(t.data.pin,1);
  assert.equal(t.data.station,0);
  assert.equal(t.gallery(),0);
});

test('Pics respects earned stamps without images, preserves playback and waits for a shot',()=>{
  const g=game({unlocked:true,data:{earned:2e6,cards:[2,1],level:[1]}});
  const {Trip:t,Radio:r,window:w,button}=g;
  const book=roadbook(w);
  w.Pixel.draw=()=>{};
  r.choose(3);
  book.open(6);
  assert.match(button('sunset valley')['aria-description'],/Star.*no photo/);
  button('pine forest').click();
  button('Drive for star');
  button('Next station').click();
  button('red canyon').click();
  assert.equal(t.data.station,0);
  button('Drive for print').click();
  assert.equal(t.data.station,10);
  assert.equal(r.index,3);
  assert.equal(t.gallery(),2);
  t.notice.camera.until=0;
  assert(!t.snap());
  g.play(5,30);
  assert(t.snap());
  assert.equal(t.gallery(),3);
  assert(t.data.cards[102]);
  const reload=g.reload();
  assert.equal(reload.Trip.data.station,10);
  assert.equal(reload.Trip.data.pin,2);
  assert.equal(reload.Trip.gallery(),3);
});

test('rapid pointer repeats neither undo pause nor spend boost on resume',()=>{
  const {Trip:t,window:w,button,drive}=game({width:320,height:568,unlocked:true,data:{charge:100,earned:2e6}});
  roadbook(w).open(7);
  const tap=(name,timeStamp)=>button(name).emit('click',{detail:1,clientX:105,clientY:350,timeStamp});
  assert.throws(()=>button('drive pause'));
  button('Back to drive').click();
  w.bindHUDKeys();
  const space=repeat=>w.emit('keydown',{key:' ',repeat});
  space(false);space(true);
  assert(drive.pause);
  space(false);assert(!drive.pause);
  space(false);
  tap('Resume drive',2000);
  tap('Boost',2100);
  assert.equal(t.data.charge,100);
  tap('Boost',2500);
  assert(t.data.boost>0);
});

test('Recall puts Cancel under a repeat and rejects a completed or replaced trip',()=>{
  const g=game({unlocked:true,width:320,height:568,data:{run:2,left:3,crate:4,haul:120}});
  const {Trip:t,window:w,button}=g;
  g.placeButtons();w.bindHUDKeys();w.emit('keydown',{key:'Tab'});
  roadbook(w).open(3);
  const first=button('recall').padBox;
  button('recall').click();
  assert.equal(w.document.activeElement.title,'Cancel recall');
  const cancel=button('Cancel recall').padBox,yes=button('Recall enduro').padBox;
  assert.equal(first.cx,cancel.cx);
  assert(yes.cx-yes.w/2>cancel.cx+cancel.w/2);
  button('Cancel recall').click();
  assert.equal(t.data.run,2);
  button('recall').click();
  const stale=button('Recall enduro');
  t.dispatch(4);
  stale.click();
  assert.equal(t.data.crate,34);
  assert.equal(t.data.run,-1);
  assert.throws(()=>button('Recall enduro'));
});

test('failed recall keeps the timer and cargo, deliberate recall persists',()=>{
  const g=game({unlocked:true,data:{run:2,left:83,crate:4,haul:120}});
  const {Trip:t,window:w,button}=g;
  t.save();
  roadbook(w).open(3);
  const storage=w.localStorage,write=storage.setItem;
  storage.setItem=()=>{throw Error('quota')};
  button('recall').click();button('Recall enduro').click();
  assert.deepEqual([t.data.run,t.data.left,t.data.crate,t.data.haul],[2,83,4,120]);
  storage.setItem=write;
  button('recall').click();button('Recall enduro').click();
  const d=g.reload().Trip.data;
  assert.deepEqual([d.run,d.left,d.crate,d.haul],[-1,0,4,120])
});

test('Escape cancels the current price review before closing the book',()=>{
  const g=game({unlocked:true,data:{earned:200,wallet:200}});
  const {window:w,button}=g;
  g.placeButtons();w.bindHUDKeys();w.emit('keydown',{key:'Tab'});
  roadbook(w).open(5);
  button('Get songs').click();button('Keep It Up • Buy 100 CR').click();
  w.emit('keydown',{key:'Escape'});
  assert.equal(vm.runInContext('menu',w),'book');
  assert.equal(w.document.activeElement.title,'Keep It Up • Buy 100 CR');
  w.emit('keydown',{key:'Escape',repeat:true});
  assert.equal(vm.runInContext('menu',w),'book');
  assert.equal(g.Trip.data.wallet,200);
  w.emit('keydown',{key:'Escape'});
  assert.equal(vm.runInContext('menu',w),'home')
});

test('an old recall cannot stop the next automatic Enduro',()=>{
  const g=game({unlocked:true,data:{run:2,left:3}});
  const {Trip:t,window:w,button}=g;
  t.data.tree[11]=1;
  roadbook(w).open(3);button('recall').click();
  const stale=button('Recall enduro');
  t.dispatch(4);
  stale.click();
  assert.equal(t.data.run,2);
  assert.equal(t.data.crate,30);
  assert.throws(()=>button('Recall enduro'))
});

test('a second recall confirmation tap cannot dispatch Recon',()=>{
  const g=game({unlocked:true,data:{run:2,left:50}});
  roadbook(g.window).open(3);
  const tap=(name,timeStamp)=>g.button(name).emit('click',{detail:1,clientX:200,clientY:530,timeStamp});
  g.button('recall').click();tap('Recall enduro',1000);
  tap('Send recon',1100);
  assert.equal(g.Trip.data.run,-1);
  tap('Send recon',1600);
  assert.equal(g.Trip.data.run,0)
});

test('locked Sport previews an unearned print without spending or changing the drive',()=>{
  const g=game({unlocked:true,data:{full:true,cup:3,earned:1e9,wallet:74e6,bolts:226,km:80,trips:102,cards:[1],station:0}});
  const t=g.Trip,d=t.data,book=roadbook(g.window);
  book.open(2);g.button('Milestones').click();
  const state=()=>[d.pin,d.station,g.drive.scene,g.drive.auto,d.wallet,d.bolts,d.cup,t.gallery()];
  const before=state();
  g.button('Find missing print').click();
  assert.deepEqual(state(),before);
  const print=g.button('Drive for print');
  assert.match(print['aria-description'],/Drive .* with /);
  print.click();
  assert.ok(d.pin>=0&&!d.cards[d.station*10+d.pin]);
  assert.equal(d.station,0);
  assert.equal(d.cup,3);
});

test('locked cup paths open Jobs and Crew without claiming, spending or dispatching',()=>{
  for(const bolts of [1,10]){
    const g=game({unlocked:true,data:{full:true,cup:1,earned:2e6,wallet:25000,bolts,km:300,cards:[1,1]}});
    const d=g.Trip.data;
    roadbook(g.window).open(2);g.button('Milestones').click();
    g.button(bolts===1?'View bolt tasks':'View crew trips').click();
    if(bolts===10)g.button('Send recon');
    assert.deepEqual([d.cup,d.bolts,d.wallet,d.run],[1,bolts,25000,-1]);
  }
});

test('a rapid second cup tap cannot pin a print or pay another fee',()=>{
  const g=game({unlocked:true,data:{full:true,cup:3,earned:1e9,wallet:74e6,bolts:226,km:80,trips:102,cards:[1]}});
  const d=g.Trip.data;
  const tap=(name,timeStamp)=>g.button(name).emit('click',{detail:1,clientX:205,clientY:530,timeStamp});
  roadbook(g.window).open(2);g.button('Milestones').click();
  tap('Find missing print',1000);tap('Drive for print',1100);
  assert.equal(d.pin,-1);
  tap('Drive for print',1600);
  assert.ok(d.pin>=0);
  d.cards.fill(1);
  roadbook(g.window).open(2);g.button('Milestones').click();
  tap('Buy cup',3000);tap('Buy cup',3100);
  assert.equal(d.cup,4);
  assert.equal(d.bolts,217);
  tap('Buy cup',3500);
  assert.equal(d.cup,5);
  assert.equal(d.bolts,201);
});

test('a passive print refreshes the cup suggestion and an unopened delivery stays banked',()=>{
  const g=game({unlocked:true,data:{full:true,cup:3,earned:1e9,wallet:74e6,bolts:0,km:80,trips:102,cards:[1],crate:10,haul:300}});
  const d=g.Trip.data,book=roadbook(g.window);
  const cups=()=>{book.open(2);g.button('Milestones').click()};
  cups();g.button('View crew cargo').click();
  g.button('Collect trip');
  assert.equal(d.crate,10);
  d.bolts=12;cups();
  d.cards[1]=1;book.draw();
  g.button('Find missing print').click();
  g.button('Drive for print').click();
  assert.equal(d.pin,2);
});

for(const input of ['touch','mouse','keyboard','cancellation'])test('delayed release after buying a song keeps the record until deliberate '+input+' input',()=>{
  const {Trip:t,Radio:r,window:w,button}=game({width:320,height:568,unlocked:true,data:{wallet:150,earned:150}});
  roadbook(w).open(5);
  button('Get songs').click();
  button('Keep It Up • Buy 100 CR').click();
  w.requestAnimationFrame=fn=>fn();
  const point={clientX:205,clientY:530,button:0,pointerId:4,pointerType:'touch'};
  button('Keep It Up • Confirm 100 CR').emit('click',{...point,detail:1,timeStamp:1000});
  const next=button('Next song');
  next.emit('pointerdown',{...point,timeStamp:1426});
  if(input==='cancellation'){
    next.emit('pointercancel',{...point,timeStamp:1450});
    next.emit('click',{...point,detail:1,timeStamp:1900});
    assert.equal(r.index,0);
    return
  }
  next.emit('pointerup',{...point,timeStamp:1800});
  next.emit('click',{...point,detail:1,timeStamp:1810});
  assert.equal(r.index,18);
  assert.equal(t.data.wallet,50);
  if(input==='keyboard')next.click();
  else{
    const press={...point,pointerType:input,timeStamp:2000};
    next.emit('pointerdown',press);
    next.emit('click',{...press,detail:1,timeStamp:2030});
  }
  assert.equal(r.index,0);
});

test('Club shows the actual CR gap and Torque cruise gain without spending the fee',()=>{
  const g=game({data:{cup:1,km:24,explored:18,earned:8000,wallet:1800.5,bolts:3,trips:1,cards:[1,1],level:[2],jobs:[1]}});
  const t=g.Trip,d=t.data,goal=t.career.goal();
  assert.equal(goal.need,20000);
  assert.equal(goal.have,d.wallet);
  assert.match(goal.hint,/18200 more CR/);
  assert.match(goal.next,/1 point, no CR/);
  const book=roadbook(g.window),wallet=d.wallet,points=t.spare();
  goal.run(tab=>book.open(tab));
  assert.equal(t.spare(),points);
  const base=t.rate();
  d.boost=4;
  for(let rank=0;rank<2;rank++){
    g.placeButtons();
    const learn=g.button('Learn torque'),preview=learn['aria-description'];
    const from=t.dec(t.rate()/t.surge());
    assert.match(preview,/Fixed until ascension/);
    learn.click();
    near(t.rate()/t.surge(),base*(1+.16*(rank+1)));
    assert(preview.includes('Cruise '+from+' to '+t.dec(t.rate()/t.surge())+' CR/s'));
    assert.equal(d.wallet,wallet);
    assert.equal(d.bolts,3);
    assert.equal(t.spare(),points-rank-1)
  }
  assert.equal(g.reload().Trip.data.tree[0],2);
  d.wallet=20000;
  assert.equal(t.career.goal().id,'cup')
});

test('Club compares an affordable engine with Torque and protects the last minute of saving',()=>{
  const g=game({data:{cup:1,km:24,explored:12,earned:3000,wallet:1650,bolts:3,trips:1,cards:[1,1],level:[1],jobs:[2]}});
  const t=g.Trip,d=t.data,book=roadbook(g.window),points=t.spare();
  const preview=()=>{book.open(1);return g.button('Learn torque')['aria-description']};
  const normal=preview();
  const resulting=t.rate()+t.gain(0);
  assert(normal.includes('Engine 16 CR to '+t.dec(resulting)+' CR/s'));
  const gain=t.gain(0);
  d.boost=3;
  assert.equal(preview(),normal);
  book.open(0);
  g.button('navigator').click();
  book.open(1);
  g.button('Car: view engine').click();
  assert.match(g.button('Buy engine')['aria-description'],/16 CR/);
  assert.equal(t.spare(),points);
  assert.equal(d.level[0],1);
  near(t.gain(0)/t.surge(),gain);
  assert.equal(d.wallet,1650);
  d.wallet=19960;
  assert.match(preview(),/Save CR for Club/);
  book.open(0);
  assert.match(g.button('Buy engine')['aria-description'],/Save CR for Club/);
  assert.equal(d.wallet,19960);
  assert.equal(t.spare(),points);
  assert(t.buy(0));
  assert.equal(d.wallet,19944);
  near(t.rate()/t.surge(),resulting);
  d.wallet=20000;
  assert.equal(t.career.goal().id,'cup');
  assert.doesNotMatch(preview(),/Save CR for Club|Engine 16 CR/);
  g.button('Car: view engine').click();
  assert.equal(t.spare(),points);
  assert.equal(d.wallet,20000)
});

test('Map quotes only the next star, preserves preview and names the actual tour destination',()=>{
  for(const [width,height] of [[320,568],[568,320],[1280,720]]){
    const g=game({width,height,unlocked:true,data:{earned:3e6,pin:0,visits:[1200,299],level:[3,2]}});
    const {Trip:t,window:w,button,drive}=g,book=roadbook(w);
    t.data.boost=9;
    const rate=t.baseRate(),delta=t.starGain();
    book.open(4);button('pine forest').click();
    assert.equal(t.data.pin,0);
    assert(button('Drive here — pine forest')['aria-description'].includes('+'+t.dec(delta)+' base CR/s'));
    button('red canyon').click();
    assert.match(button('Resume auto tour')['aria-description'],/pine forest/);
    button('Back to drive').click();
    assert.equal(t.data.pin,0);
    book.open(4);button('pine forest').click();button('Drive here — pine forest').click();
    assert.equal(t.notice.road,1);
    assert(t.notice.text.includes('+'+t.dec(delta)+' base CR/s'));
    t.data.visits[1]=300;
    near(t.baseRate()-rate,delta);
    t.show('new receipt');assert.equal(t.notice.road,null);
    book.open(4);button('red canyon').click();button('Resume auto tour').click();
    assert.equal(t.data.pin,-1);assert.equal(drive.scene,2)
  }
});

test('Map focus reports a star earned since opening without replacing the tile',()=>{
  const {Trip:t,window:w,button}=game({unlocked:true,data:{earned:2e6,visits:[59]}});
  const book=roadbook(w);
  book.open(4);
  const active=button('sunset valley');
  assert.match(active['aria-description'],/0 of 3 stars/);
  t.data.visits[0]=60;
  active.focus();
  assert.match(active['aria-description'],/1 of 3 stars.*04:00/);
  assert.equal(active,button('sunset valley'))
});

test('a second route choice updates the postcard immediately but never replaces a reward',()=>{
  const {Trip:t,window:w,button,drive}=game({width:320,height:568,unlocked:true,data:{earned:2e6,pin:0}});
  const book=roadbook(w);
  book.open(4);button('pine forest').click();button('Drive here — pine forest').click();
  assert.equal(t.notice.road,1);
  assert.match(t.notice.text,/Driving pine forest/);
  book.open(4);button('Resume auto tour').click();
  assert.equal(drive.scene,2);
  assert.equal(t.notice.road,2);
  assert.match(t.notice.text,/Auto tour.*red canyon/);
  t.show('earned 905 CR');
  book.open(4);button('sunset valley').click();button('Drive here — sunset valley').click();
  assert.equal(drive.scene,0);
  assert.equal(t.notice.road,null);
  assert.equal(t.notice.text,'earned 905 CR')
});

test('guide return protects the overlapping first task until a deliberate tap',()=>{
  const g=game({width:1280,height:720,data:{earned:60,km:1,level:[1],progress:[1]}});
  g.placeButtons();g.button('Open quests').click();g.button('Unlock guide').click();
  const {cx,cy}=g.button('Back to quests').padBox;
  const tap=(name,timeStamp)=>g.button(name).emit('click',{detail:1,clientX:cx,clientY:cy,timeStamp});
  tap('Back to quests',1000);
  tap('claim task',1100);
  assert.equal(g.Trip.data.bolts,0);
  tap('claim task',1500);
  assert.equal(g.Trip.data.bolts,1)
});

test('a keyboard guide return cannot focus the newly affordable Cup',()=>{
  const g=game({data:{earned:1200,wallet:1200,km:10,bolts:1,jobs:[1],level:[1]}});
  g.window.bindHUDKeys();g.placeButtons();g.window.emit('keydown',{key:'Tab'});
  g.button('Open quests').click();g.button('Unlock guide').click();
  const back=g.button('Back to quests');
  back.focus();back.click();
  g.button('buy rookie cup');
  assert.equal(g.window.document.activeElement.title,'Back to drive');
  assert.equal(g.Trip.data.bolts,1)
});

test('keyboard Rally pause enters on Resume instead of Retire',()=>{
  const g=game({unlocked:true});
  g.window.bindHUDKeys();g.placeButtons();
  g.window.emit('keydown',{key:'g'});
  g.button('Free practice').click();
  g.button('Pause Rally').click();
  assert.equal(g.window.document.activeElement.title,'Resume Rally');
  g.window.document.activeElement.click();
  assert(g.Rally.running()&&!g.Rally.state.paused)
});

test('Club inspection is free and the open tune quote warns when saving becomes faster',()=>{
  const g=game({width:320,height:568,data:{cup:1,km:24,explored:12,earned:3000,wallet:1650,bolts:3,trips:1,cards:[1,1],level:[1],jobs:[2]}});
  const t=g.Trip,d=t.data,book=roadbook(g.window),points=t.spare();
  g.placeButtons();g.button('Open quests').click();
  const note=g.button('Review tune-up')['aria-description'];
  assert.match(note,/No spend: .*108 min.*Torque.*93 min.*Tune .*42 min/);
  assert.match(note,/No spend: \+171 CR.*Torque.*\+199 CR.*Tune  126 CR: \+322 CR/);
  g.button('view skills').click();
  assert.match(g.button('Learn torque')['aria-description'],/\+28 CR\/min/);
  g.button('Career').click();
  assert.equal(g.button('Review tune-up')['aria-description'],note);
  g.button('Review tune-up').click();
  assert.match(g.button('Fit team build')['aria-description'],/pays back in 28s/);
  d.wallet=19990;book.draw();
  assert.match(g.button('Fit team build')['aria-description'],/Save for Club first/);
  g.button('Cancel team build').click();
  assert.deepEqual([d.wallet,t.spare(),d.bolts],[19990,points,3])
});

test('the side panel keeps the road visible and the utility switch stays free',()=>{
  for(const [width,height] of [[320,568],[390,844],[568,320],[844,390],[1280,720]]){
    const g=game({width,height,unlocked:true,data:{full:true,cup:4,km:180,earned:1e8,wallet:628000,bolts:15,
      level:[26,24,6,12,12,12],builds:[[1,1,1,1,1,1,1,1,2]],autos:[0],autoKnown:true}});
    const book=roadbook(g.window);
    g.placeButtons();g.button('Garage').click();
    for(const page of ['garage','skills','Career']){
      g.button(page).click();
      const {x,flat}=book.layout();
      if(width>height){assert(!flat);assert(x*g.scale>width*.38)}
      const b=g.button('More');
      assert.equal(b['aria-expanded'],'false');
      assert.match(b['aria-description'],/FM, Photos, Settings/);
      assert(b.padBox.h*g.scale>=44);
      b.click();
      assert.equal(g.button('Back to main tabs')['aria-expanded'],'true');
      for(const target of ['FM radio','Photos','Drive settings']){
        const {w,h}=g.button(target).padBox;
        assert(Math.min(w,h)*g.scale>=44)
      }
      g.button('Back to main tabs').click();
      assert.equal(g.button(page)['aria-current'],'page');
      assert.equal(g.Trip.data.wallet,628000);
      assert.deepEqual([...g.Trip.data.autos],[0]);
      assert.equal(g.Trip.data.tree[0],1)
    }
  }
});

test('Dash cam advances only an unfinished guided preview and respects manual card selection',()=>{
  for(const manual of [false,true]){
    const g=game({unlocked:true,data:{full:true,cup:3,earned:1e9,wallet:74e6,bolts:226,km:180,trips:102,cards:[1]}});
    const d=g.Trip.data,book=roadbook(g.window);
    book.open(2);g.button('Milestones').click();g.button('Find missing print').click();
    if(manual)g.button(g.drive.places[1]).click();
    const pin=d.pin;
    d.cards[1]=1;book.draw();
    assert.equal(d.pin,pin);
    g.button(manual?'Drive for star':'Drive for print').click();
    assert.equal(d.pin,manual?1:2)
  }
});

test('a guided Sport finish returns to fee review without changing route or buying on repeat',()=>{
  for(const automatic of [false,true]){
    const g=game({width:320,height:568,unlocked:true,data:{full:true,cup:3,earned:1e9,wallet:74e6,bolts:22,km:180,trips:4,cards:[0,1,1,1,1,1,1,1]}});
    const t=g.Trip,d=t.data,book=roadbook(g.window);
    book.open(2);g.button('Milestones').click();g.button('Find missing print').click();
    assert.match(g.button('Drive for print')['aria-description'],/sport 7\/8 prints/);
    const pin=d.pin;
    assert.ok(t.snap(automatic));
    assert.match(t.notice.text,/sport prints 8\/8/);
    const paid=d.wallet;
    assert.equal(t.snap(),false);t.photograph();book.draw();
    const tap=(name,timeStamp)=>g.button(name).emit('click',{detail:1,timeStamp,clientX:200,clientY:530});
    tap('Milestones',1000);tap('Buy cup',1080);
    assert.deepEqual([d.pin,d.wallet,d.bolts,d.cup],[pin,paid,22,3]);
    assert.equal(g.reload().Trip.gallery(),8)
  }
});
