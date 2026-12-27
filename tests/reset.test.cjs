'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {game,saveKey}=require('./fixtures/game.cjs');

const career=()=>({
  format:2,season:3,won:true,model:3,earned:9e9,wallet:5000,km:800,trips:36,bolts:90,
  cup:8,medals:8,perks:[4,3,1],records:[51500,43000],stars:[7,3],rallyWins:[5,9],
  cards:[2,1],prints:{0:'data:image/jpeg;base64,ZmFrZQ=='},finishes:[6],elapsed:90000,
  finishTime:95000,builds:[[3]],level:[10,4,2],station:2,pin:2,visits:[4000],
  music:false,pace:1,director:false,paused:true,repairs:{format:2,levels:[4,5,4,4,4],kits:18,records:[]}
});
const tap=(g,...labels)=>labels.forEach(name=>g.button(name).click());
const settings='Drive settings',reset='Review reset',review='Review full reset',erase='Erase all progression';
const ids=g=>g.window.document.getElementById('controls').children.map(b=>b.title);
const separated=(g,first,second)=>{
  const a=g.button(first).padBox;
  tap(g,first);
  const b=g.button(second).padBox;
  assert(a.cx-a.w/2>b.cx+b.w/2,'a repeated tap must not confirm')
};

test('ascension stays hidden until Club, then shows the first car before the third cup',()=>{
  const fresh=game();
  fresh.placeButtons();
  assert.deepEqual(ids(fresh),[settings]);
  tap(fresh,settings);
  assert(!ids(fresh).includes('Ascension'));
  const g=game({data:{cup:2,km:14}});
  g.placeButtons();tap(g,settings,'Ascension','Locked Club Hatch');
  assert(ids(g).includes('View milestone details'));
  assert(!ids(g).includes('Review New Game+'));
  tap(g,'Back to drive','Open quests','New Game+');
  assert(!g.Trip.canPrestige()&&!g.Trip.data.model);
  assert(!ids(g).includes('Start New Game+'))
});

for(const [width,height] of [[320,568],[568,320],[390,844],[1280,720]]){
  test('explicit confirmations and safe cancellation at '+width+'x'+height,()=>{
    const g=game({width,height,data:career()});
    g.placeButtons();g.window.bindHUDKeys();
    g.window.emit('keydown',{key:'Tab'});
    const before=g.saved();
    const focus=()=>g.window.document.activeElement.title;
    tap(g,settings,'Ascension');
    separated(g,'Review New Game+','Start New Game+');
    assert.equal(focus(),'Cancel New Game+');
    tap(g,focus(),'Legacy tuning');
    separated(g,'Upgrade power','Confirm power');
    assert.equal(focus(),'Cancel tuning');
    tap(g,focus(),'Back to drive',settings,reset);
    assert.equal(focus(),'Cancel reset');
    separated(g,review,erase);
    assert.equal(focus(),'Cancel erase');
    const old=g.button(erase);
    tap(g,focus());
    assert.equal(focus(),'Back to drive');
    old.click(); // A detached button cannot erase a different screen.
    assert.deepEqual(g.saved(),before);
    assert.equal(g.Trip.data.season,3);
  })
}

test('the fourth ascent unlocks Proto and keeps driver records, stars and skill purchases',()=>{
  const g=game({data:career()});
  g.placeButtons();
  tap(g,settings,'Ascension','Legacy tuning','Upgrade power','Confirm power');
  assert.equal(g.saved().medals,6);
  tap(g,'Back to drive',settings,'Ascension','Review New Game+','Start New Game+');
  const next=g.reload(),d=next.Trip.data;
  assert.deepEqual([d.season,d.cup,d.model,d.medals,d.perks[0],d.won,d.finishTime],[4,0,4,11,5,true,95000]);
  assert.deepEqual([...d.stars],[7,3,...Array(10).fill(0)]);
  assert.equal(next.Trip.payout(),1.25);
  assert(next.Trip.legacy.select(0));
  assert.equal(next.Trip.payout(),1);
  assert(next.Trip.legacy.select(4));
  assert.equal(next.reload().Trip.data.model,4);
});

test('confirmed full reset clears all careers, pending photos and Rally, preserving preferences and sibling installs',()=>{
  const store=new Map([['another-app','keep'],['rally-and-chill.beta.14.roadbook.v1','beta']]);
  const g=game({data:career(),store});
  g.setPause(false);
  g.Trip.snap();
  g.setPause(true);
  g.placeButtons();
  const stale=game({store});
  stale.placeButtons();
  tap(stale,settings,reset,review);
  g.hide(true);g.hide(false);
  tap(g,settings,reset,'Cancel reset',reset,review,erase);
  assert.equal(g.Trip.data.season,0);
  assert.equal(g.Rally.bonus(),0);
  assert(!g.Rally.unlocked(1));
  assert(!g.Trip.career.done());
  assert.equal(g.Service.total(),0);
  assert.equal(g.Service.state.kits,0);
  g.Trip.photograph();
  g.Trip.save();
  assert.equal(store.get('another-app'),'keep');
  assert.equal(store.get('rally-and-chill.beta.14.roadbook.v1'),'beta');
  const saved=store.get(saveKey);
  assert.equal(stale.Trip.save(),false);
  assert(!stale.Trip.prestige());
  tap(stale,erase);
  assert.equal(store.get(saveKey),saved);
  stale.hide(true);stale.hide(false);
  assert.equal(stale.Trip.data.season,0);
  assert(!ids(stale).includes(erase));
  const post=g.reload(3600),d=post.Trip.data;
  assert.deepEqual([post.drive.pause,post.drive.director,post.drive.pace,post.Radio.playing],[true,false,0,false]);
  for(const key of ['season','wallet','earned','km','tourTime','elapsed','medals','model','cup','bolts','trips','finishTime','station'])
    assert.equal(d[key],0,key);
  for(const key of ['stars','rallyWins','records','cards','tree','level','perks','visits','finishes'])
    assert(d[key].every(n=>!n),key);
  assert.equal(Object.keys(d.prints).length,0);
  assert.equal(d.pin,-1);
  assert.equal(post.Trip.career.goal().id,'garage0');
});

test('failed write or hidden document keeps all local progress and lets the driver retry',()=>{
  const g=game({data:career()});
  g.placeButtons();
  const before=g.saved(),storage=g.window.localStorage,write=storage.setItem;
  storage.setItem=()=>{throw Error('Storage disabled')};
  tap(g,settings,reset,review,erase);
  assert.deepEqual(g.saved(),before);
  assert.equal(g.Trip.data.model,3);
  storage.setItem=write;
  g.window.document.hidden=true;
  assert(!g.Trip.reset());
  g.window.document.hidden=false;
  tap(g,erase);
  assert.equal(g.saved().season,0)
});

test('permanent tuning rolls back the original cost on failed save across a price tier',()=>{
  const g=game({data:{...career(),perks:[2]}});
  g.placeButtons();tap(g,settings,'Ascension','Legacy tuning','Upgrade power');
  const storage=g.window.localStorage,original=storage.setItem;
  storage.setItem=()=>{throw Error('Storage disabled')};
  tap(g,'Confirm power');
  assert.equal(g.Trip.data.perks[0],2);
  assert.equal(g.Trip.data.medals,8);
  assert.equal(g.Trip.legacy.select(0),false);
  assert.equal(g.Trip.data.model,3);
  storage.setItem=original;
  tap(g,'Confirm power');
  assert.equal(g.saved().medals,7);
  assert.equal(g.saved().perks[0],3);
});

test('reviewing permanent songs before ascension spends nothing until confirmed',()=>{
  const g=game({data:career()});
  g.placeButtons();
  const t=g.Trip,playing=g.Radio.playing,track=g.Radio.index;
  tap(g,settings,'Ascension','Review New Game+','Review permanent songs');
  assert.equal(g.Radio.playing,playing);
  assert.equal(g.Radio.index,track);
  assert.equal(t.data.wallet,5000);
  tap(g,'Keep It Up • Buy 100 CR','Back to drive');
  assert.equal(t.data.wallet,5000);
  assert(!t.ownsSong(18));
  tap(g,settings,'Ascension','Review New Game+','Review permanent songs',
    'Keep It Up • Buy 100 CR','Keep It Up • Confirm 100 CR');
  assert.equal(t.data.wallet,4900);
  assert(!t.buySong(18));
  const next=g.reload();
  next.placeButtons();
  assert.equal(next.Trip.data.wallet,4900);
  tap(next,settings,'Ascension','Review New Game+','Start New Game+');
  assert.equal(next.Trip.data.season,4);
  assert(next.reload().Trip.ownsSong(18));
});

test('no song prompt without an affordable missing record',()=>{
  for(const wallet of [99,2e5]){
    const g=game({data:{...career(),wallet}});
    if(wallet>99)for(let i=18;i<26;i++)assert(g.Trip.buySong(i));
    g.placeButtons();
    tap(g,settings,'Ascension','Review New Game+');
    assert(!ids(g).includes('Review permanent songs'));
    tap(g,'Cancel New Game+');
  }
});

test('review skips owned pages and a failed record purchase rolls back',()=>{
  const g=game({data:{...career(),wallet:2e5}});
  for(let i=18;i<24;i++)assert(g.Trip.buySong(i));
  g.placeButtons();
  tap(g,settings,'Ascension','Review New Game+','Review permanent songs');
  assert(ids(g).some(title=>title.includes('Buy 30')));
  const wallet=g.Trip.data.wallet;
  g.window.localStorage.setItem=()=>{throw Error('Storage disabled')};
  assert(!g.Trip.buySong(24));
  assert.equal(g.Trip.data.wallet,wallet);
  assert(!g.Trip.ownsSong(24));
});
