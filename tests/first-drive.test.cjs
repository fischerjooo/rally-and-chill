'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {game,near}=require('./fixtures/game.cjs');

const controls=g=>{
  g.placeButtons();
  return g.window.document.getElementById('controls').children.map(b=>b.title);
};
function noModes(g){
  const {Trip:t,Service:s,Rally:r}=g;
  g.window.bindHUDKeys();
  for(const key of ['g','p','w','v','r','s','h','f','x','d','c','+'])g.window.emit('keydown',{key});
  const device={mapping:'standard',index:0,axes:[0,0,0,0],buttons:{}};
  g.window.navigator={getGamepads:()=>[device]};
  const poll=()=>g.GamepadInput.poll(g.window.performance.now());
  poll();
  for(const i of [0,2,3,4,5,7,8]){
    device.buttons[i]={value:1};poll();
    device.buttons[i]={value:0};poll();
  }
  assert(!r.start(0,false)&&!r.start(0,true)&&!r.unlocked(0));
  assert(!t.snap()&&!t.snap(true)&&!t.tune(10)&&!t.pin(0));
  assert(!t.buy(1)&&!t.buy(2)&&!t.send(0)&&!t.boost()&&!t.career.pack());
  assert(!t.stages.choose(0)&&!t.stages.ready()&&!t.train(0));
  assert(!s.pending()&&!s.event()&&!s.task()&&!s.loss());
  assert.deepEqual([g.drive.cam,g.look.zoom,g.drive.burst,t.gallery()],[0,1,0,0]);
  assert.deepEqual(controls(g),t.career.tab(0)?['Garage','Drive settings']:['Drive settings']);
}

test('even a long idle return must earn every mode, beginning with a single engine',()=>{
  let g=game({width:320,height:568});
  noModes(g);
  g=g.reload(8*3600);
  const {Trip:t,Service:s}=g,c=t.career;
  assert(t.data.wallet>1000&&t.data.km>200);
  noModes(g);
  assert(!t.claim(0));
  assert(t.buy(0)&&t.claimable(0));
  assert.deepEqual(controls(g),['Garage','Drive settings','Jobs and earnings']);
  g.play(150,1);
  assert(!c.has('camera')&&!c.has('boost')&&!c.has('cups')&&!t.promote());
  assert(t.claim(0)&&c.has('camera'));
  g.play(120,1);
  assert(c.has('boost')&&c.has('cups')&&!c.has('photo')&&!t.snap());
  assert(t.promote()&&t.snap());
  t.photograph();
  assert(c.tab(6)&&!c.tab(4)&&!c.tab(5));
  const until=km=>{for(let n=0;n<400&&t.data.explored<km;n++)g.play(1,1);near(Math.floor(t.data.explored*10)/10,km)};
  until(6);
  assert(t.pin(1)&&!t.pin(2)&&!t.tune(1));
  until(7);
  assert(t.tune(1)&&!t.tune(2)&&!t.send(0));
  until(9);
  assert(t.send(0)&&!c.has('pit')&&!s.pending());
  until(11);
  assert(!s.pending()&&c.pitCount()===1);
  g.play(16,1);
  assert(s.available(0)&&s.record().lesson&&s.task().points.length===1);
  assert(!s.event()&&!c.stages()&&!c.has('ascend')&&!g.Rally.unlocked(0));
  g.play(400,1);
  assert(c.events()&&c.has('skills')&&c.has('shop')&&!g.Rally.unlocked(0));
  assert(controls(g).includes('Take postcard')&&!controls(g).includes('Rally'));
  assert(t.data.explored===20&&c.pitCount()===1);
});

test('early Touring and retirement carry exploration without opening every repair',()=>{
  let g=game({data:{full:false,cup:2,km:198,passExplore:0,explored:34,earned:1e6,wallet:1e6,
    level:[1],bolts:12,trips:2,cards:[1,1,1,1]}});
  const t=g.Trip;
  assert(t.career.has('rally')&&t.career.stages()&&!t.career.has('builds'));
  assert(g.Rally.unlocked(0)&&!g.Rally.unlocked(1));
  assert(t.promote());
  assert.equal(g.Service.openCount(),2);
  assert(t.prestige());
  g=g.reload();
  assert.equal(g.Trip.data.km,0);
  assert.equal(g.Trip.data.explored,34);
  assert(!g.Trip.career.has('builds'));
  assert.equal(g.Service.openCount(),2);
  g.play(210,1);
  assert(g.Trip.career.has('builds'));
  assert.equal(g.Service.openCount(),3);
  assert(!g.Trip.career.part(9));
});

test('a different tab erasing the save also releases a zoomed classic camera and locked actions',()=>{
  const g=game({unlocked:true,data:{km:200,earned:50000,cup:3,level:[1]}});
  g.zoomCamera(4);
  assert(g.look.zoom>1);
  g.hide(true);
  const current=g.reload();
  assert(current.Trip.reset());
  g.hide(false);
  noModes(g);
  noModes(g.reload());
});

test('an unattended old repair never penalizes a newly reset driver',()=>{
  const g=game({data:{won:false,earned:67,km:1.72,wallet:67,repairs:{format:2,
    records:[{active:true,wear:.8,step:0,bits:0}],next:8,event:{kind:'sprint',left:9}}}});
  noModes(g);
  assert(!g.Service.record().active);
  assert.equal(g.Service.state.next,15);
  g.play(180,1);
  noModes(g);
});

test('first fit keeps both the next goal and the next purchase in reach',()=>{
  const g=game({width:320,height:568}),t=g.Trip;
  g.play(13,1);g.placeButtons();g.button('Garage').click();
  g.button('Buy engine').click();
  assert(!t.can(0));
  g.button('Drive to first job').click();
  g.play(30,1);g.placeButtons();
  g.button('Garage').click();
  g.button('View first job').click();
  g.button('claim job').click();
  assert.equal(t.data.bolts,1);
  assert(!t.claim(0));
});
