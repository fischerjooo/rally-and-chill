'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {game, near} = require('./fixtures/game.cjs');

const plan = require('./fixtures/rally-driver.cjs');
const tap = (tab,name) => tab.button(name).emit('click');
const key = (tab,key) => tab.RallyUI.key({key,preventDefault(){}});

// Stay near the centre with short left / right taps and default throttle.
// Drive the real career clock so jobs, wear and the save system run too.
function finish(tab) {
  const {Rally,Special} = tab;
  for(let n=0;n<230 && Rally.running();n++){
    const s=Rally.state,d=s.distance,l=s.speed*.55;
    const aim=Special.line(s.i,d+l)-Special.line(s.i,d)-Special.slope(s.i,d)*l-s.x-s.heading*l;
    Rally.control.turn=Math.abs(aim)>.55?Math.sign(aim):0;
    tab.play(.3);
  }
  assert(!Rally.running());
  return Rally.receipt;
}

test('old saves get Pine, each new course needs a finish and practice pays only once',()=>{
  const tab=game({unlocked:true,data:{km:17,earned:320}}),{Trip:t,Rally:r}=tab;
  assert.deepEqual([...t.data.records],Array(12).fill(0));
  assert(!r.start(0,true) && !r.start(1,false) && !r.start(3,false));
  tab.placeButtons();
  tap(tab,'Rally');
  tap(tab,'Free practice');
  const first=finish(tab);
  assert(first.win && first.unlocked && first.clean);
  assert.equal(first.cr+first.kit,0);
  assert.equal(first.bolts,1);
  assert.equal(t.data.records[0],first.time);
  assert.equal(t.data.rallyWins[0],0);
  assert(t.data.km>=18.07 && t.data.wallet>0);
  tap(tab,'Next course');
  tap(tab,'Free practice');
  assert.equal(r.state.i,1);
  assert(finish(tab).unlocked && r.unlocked(2));
  assert.equal(t.data.bolts,2);
  assert(r.start(0,false));
  const repeat=finish(tab);
  assert(!repeat.unlocked && !repeat.bolts && !repeat.cr && !repeat.kit);
  assert.equal(tab.reload().Trip.data.bolts,2);
});

test('the stake commits once at entry even if abandoned, reloaded or out of time',()=>{
  const tab=game({unlocked:true,data:{bolts:3}}),r=tab.Rally;
  assert(r.start(0,true));
  assert(!r.start(0,true));
  assert.equal(tab.saved().bolts,2);
  const retry=tab.reload();
  assert(!retry.Rally.running() && !retry.Rally.receipt);
  assert(retry.Rally.start(0,true));
  retry.play(56);
  const result=retry.Rally.receipt;
  assert(!result.win && result.remaining>0 && result.hits>0);
  assert.equal(result.bolts+result.kit+result.cr,0);
  assert.equal(retry.Trip.data.bolts,1);
  assert(retry.Rally.start(0,true));
  retry.Rally.pause();
  tap(retry,'Retire from Rally');
  assert.equal(retry.saved().bolts,0);
  assert(!retry.Rally.unlocked(1));
});

test('a blocked or older save can never commit a paid start',()=>{
  const tab=game({unlocked:true,denied:true});
  tab.Trip.data.full=true;tab.Trip.data.bolts=1;
  assert(!tab.Rally.start(0,true));
  assert.equal(tab.Trip.data.bolts,1);
  assert(tab.Rally.start(0,false));
  const old=game({unlocked:true,data:{bolts:1}}),fresh=old.reload();
  assert(!old.Rally.start(0,true));
  assert.equal(fresh.saved().bolts,1);
  assert(fresh.Rally.start(0,true));
  fresh.hide(true);
  const newer=fresh.reload();
  newer.play(10);
  fresh.hide(false);
  assert(!fresh.Rally.running());
  assert.equal(fresh.Trip.data.bolts,0);
  assert(!fresh.Rally.receipt);
});

test('clean payout locks at the start, pays once, advances Pace Setter and keeps PBs through NG+',()=>{
  const tab=game({unlocked:true,data:{bolts:1,cup:3,level:[0,1,1,0,6]}}),{Trip:t,Rally:r}=tab;
  t.stages.choose(2);
  const prize=r.prize(0);
  assert(r.start(0,true));
  assert.equal(r.state.grip,1);
  // A mechanic purchase or wear changes the drive rate mid-run.
  t.install(0);
  assert.notEqual(prize.cr,r.prize(0).cr);
  const result=finish(tab);
  assert(result.clean && result.record);
  assert.equal(result.cr,Math.ceil(prize.cr*1.25));
  assert.equal(tab.Service.state.kits,1);
  assert.equal(t.gallery(),0);
  assert.equal(t.data.stageProgress[2],1);
  assert.deepEqual([...t.data.rallyWins],Array.from(r.tracks,(_,i)=>+(i===0)));
  r.advance(60);
  assert.equal(t.data.bolts,4);
  assert(t.prestige());
  const next=tab.reload();
  assert.equal(next.Trip.data.bolts,0);
  assert.equal(next.Trip.data.records[0],result.time);
  assert.equal(next.Trip.data.rallyWins[0],1);
  assert(!next.Rally.unlocked(1));
  next.Trip.data.cup=2;next.Trip.career.explore(20);
  assert(next.Rally.unlocked(1));
});

test('suspension cushions rough surfaces by 2% per level without waiving contact penalties',()=>{
  function cross(i,level){
    const g=game({unlocked:true,data:{records:[40000,44000,49000],level:[0,0,0,0,0,0,0,0,level]}});
    const r=g.Rally;
    assert(r.start(i,false));
    const s=r.state,h=r.tracks[i].hazards[0];
    assert.equal(s.protection,.02*level);
    s.distance=h.d-.02;s.speed=30;s.x=h.x;
    r.advance(2.5);
    r.advance(1/120);
    assert.equal(s.hits,1);
    assert.equal(s.penalty,1);
    return s;
  }
  for(const i of [0,1,3]){
    const stock=cross(i,0),half=cross(i,6),max=cross(i,12);
    if(i===3){ // Rock
      assert.equal(stock.speed,max.speed);
      assert.equal(max.shock,1);
    }else{
      assert(stock.speed<half.speed&&half.speed<max.speed);
      near(max.shock,.76);
      near(max.yaw,stock.yaw*.76);
    }
  }
});

test('a shoulder contact forfeits the kit and 25% premium, not the race',()=>{
  const tab=game({unlocked:true,data:{bolts:1}}),r=tab.Rally;
  const prize=r.prize(0);
  assert(r.start(0,true));
  key(tab,'ArrowRight');
  tab.play(3.6);
  tab.window.emit('keyup',{key:'ArrowRight'});
  const result=finish(tab);
  assert(result.win && !result.clean && result.hits>0);
  assert.equal(result.cr,prize.cr);
  assert.equal(result.kit,0);
  assert.equal(tab.Trip.data.stageProgress[2],0);
});

test('brake, gas and steering are independent and cancellation cannot leave stuck controls',()=>{
  const tab=game({unlocked:true}),{Rally:r}=tab;
  r.start(0,false);
  const press=(name,id)=>tab.button(name).emit('pointerdown',{button:0,pointerId:id,clientX:25});
  press('Steer left',1);
  press('Accelerate',2);
  tab.play(2.85);
  assert(r.state.x<0 && r.control.push);
  tab.button('Steer left').emit('pointercancel',{pointerId:1});
  assert.equal(r.control.turn,0);
  assert(r.control.push);
  tab.button('Accelerate').emit('lostpointercapture',{pointerId:2});
  key(tab,' ');
  key(tab,'ArrowRight');
  assert(!r.control.push && r.control.brake && r.control.turn===1);
  tab.window.emit('blur');
  assert(r.state.paused);
  assert(!r.control.brake && !r.control.turn);
  key(tab,'Escape');
  assert(!r.state.paused);
  tab.hide(true);
  const before=r.state.distance;
  tab.wait(90);
  tab.hide(false);
  assert(r.state.paused && tab.Trip.data.wallet>0);
  assert.equal(r.state.distance,before);
});

test('losing graphics pauses the run and blocks entry or resume until restored',()=>{
  const tab=game({unlocked:true,data:{bolts:1}}),r=tab.Rally;
  r.start(0,true);
  tab.play(4);
  const before=r.state.time;
  tab.view.emit('webglcontextlost');
  r.pause(false);
  tab.play(60);
  assert(r.state.paused);
  assert.equal(r.state.time,before);
  r.retire();
  assert(!r.start(0,false));
});

test('Rally borrows the camera and road without changing the saved route, zoom or pause setting',()=>{
  const tab=game({unlocked:true,data:{pin:3,station:2,earned:900,paused:true,timer:60,remaining:50}});
  const {drive,Trip:t,Rally:r}=tab;
  tab.nextCamera(4);tab.zoomCamera(1);
  const zoom=tab.look.zoom;
  r.start(0,false);
  assert.equal(drive.cam,2);
  key(tab,'v');
  assert.equal(drive.cam,5);
  tab.play(4);
  r.pause();tab.play(12);
  near(drive.remaining,46);
  r.retire();
  assert.equal(drive.cam,4);
  assert.equal(tab.look.zoom,zoom);
  assert.equal(drive.scene,3);
  assert.equal(t.data.station,2);
  assert.equal(tab.saved().pin,3);
  assert(tab.saved().paused && drive.pause);
  assert(!tab.steer.held && !tab.steer.x);
});

test('World Tour grants the shortcut for a paid win and never for practice',()=>{
  const g=game({unlocked:true,data:{season:3,won:false}}),t=g.Trip;
  assert(g.Rally.start(0,false));
  assert(finish(g).win);
  assert.equal(t.career.distance(7),720);
  assert(g.Rally.start(0,true));
  assert(finish(g).shortcut);
  const again=g.reload();
  assert.equal(again.Trip.career.distance(7),576);
  assert(again.Rally.start(0,true));
  const result=finish(again);
  assert(result.win&&!result.shortcut);
  assert.equal(t.career.distance(7),576)
});

test('older personal bests count toward mastery without replaying or duplicating the prize',()=>{
  const g=game({unlocked:true,data:{records:[41000,53000,57400],rallyWins:[1,0,0],cup:3}});
  const r=g.Rally;
  assert.equal(r.stars(0),3);
  assert.equal(r.stars(1),1);
  assert.equal(r.bonus(),12);
  assert(r.unlocked(3)&&!r.unlocked(4));
  assert(r.start(0,false));
  const result=finish(g);
  assert(result.win&&!result.record);
  assert.equal(result.fresh&3,0);
  assert.equal(result.bolts,0);
  assert(g.Trip.prestige());
  const again=g.reload();
  assert.equal(again.Rally.bonus(),r.bonus());
  assert.equal(again.Rally.stars(0),r.stars(0));
  assert(!again.Rally.unlocked(3));
  again.Trip.data.cup=2;again.Trip.career.explore(20);
  assert(again.Rally.unlocked(3));
});

test('new times use the current par and the next load keeps earned stars',()=>{
  const g=game({unlocked:true,data:{records:[40000],stars:[1]}});
  assert.equal(g.Rally.stars(0),1);
  assert.equal(g.reload().Rally.stars(0),1);
  const old=game({unlocked:true,data:{records:[40000]}});
  assert.equal(old.Rally.stars(0),3);
  assert(old.Rally.start(0,false));
  assert.equal(finish(old).fresh&3,0);
  assert.equal(old.reload().Rally.stars(0)&3,3);
});

test('missing the deadline forfeits the stars even with two precision gates',()=>{
  const g=game({unlocked:true});
  assert(g.Rally.start(0,false));
  const s=g.Rally.state;
  s.gate=s.marks=2;
  s.distance=920;s.time=g.Rally.tracks[0].limit-1;
  g.play(5);
  assert(!g.Rally.receipt.win);
  assert.equal(g.Rally.receipt.earned,0);
  assert.equal(g.Rally.bonus(),0);
  assert.equal(g.reload().Rally.stars(0),0);
});

test('one starter bolt can fund all twelve paid wins and 36 stars on a stock car',()=>{
  let g=game({unlocked:true});
  assert(g.Rally.start(0,false));
  assert.equal(finish(g).bolts,1);
  for(let i=0;i<12;i++){
    const {Rally:r,Special:s}=g;
    const quote=r.prize(i);
    assert(r.start(i,true));
    g.play(2.5);
    // Apply analogue corrections every 150 ms, previewing the next bend,
    // lane obstruction, speed warning and gold stripe.
    for(let n=0;n<=r.tracks[i].limit/.15&&r.running();n++){
      Object.assign(r.control,plan(s,r.state,{analog:true,precision:true,attack:2}));
      g.play(.15)
    }
    const result=r.receipt;
    assert(result.win&&result.clean,r.tracks[i].name);
    assert.equal(result.earned,7,r.tracks[i].name);
    assert.equal(result.kit,2);
    assert.equal(result.cr,Math.ceil(quote.cr*1.25));
    assert.equal(result.unlocked,i>0&&i<11);
    g=g.reload();
    assert.equal(g.Rally.bonus(),(i+1)*9);
    assert.equal(g.Service.state.kits,(i+1)*2);
  }
  assert.deepEqual([...g.Trip.data.rallyWins],Array(12).fill(1));
  assert(g.Rally.start(0,false));
  assert.equal(finish(g).fresh,0);
  assert.equal(g.reload().Rally.bonus(),108);
});

test('six-course save extends from Aurora without losing access, marks or income',()=>{
  const g=game({unlocked:true,data:{
    records:[40000,43000,48000,50000,55000,53000],stars:Array(6).fill(7),rallyWins:[5,4,3,2,1,2]
  }});
  const restored=g.reload(),r=restored.Rally;
  assert.equal(r.bonus(),54);
  assert.equal(restored.Trip.data.rallyWins[5],2);
  assert(r.unlocked(6)&&!r.unlocked(7));
  assert.equal(restored.Trip.data.records[6],0);
  assert(r.start(6,false));
  restored.play(4);
  assert(r.state.distance>0);
  assert(r.note()===null||r.note().distance>0);
  r.retire();
  assert.equal(r.note(),null)
});

test('Dash cam drivers can preview practice and see the first-win reward end after one finish',()=>{
  const g=game({width:568,height:320,data:{cup:2,km:32,explored:22,passExplore:0,cards:[1,1],earned:25000,wallet:1000,bolts:2,trips:1,level:[4,1,1],jobs:[2]}});
  g.placeButtons();tap(g,'Open quests');
  assert.match(g.button('Free practice')['aria-description'],/First win.*1 bolt/);
  tap(g,'Back to drive');tap(g,'Open quests');g.button('view tasks');tap(g,'Back to drive');
  const link=g.button('Rally');
  const here=timeStamp=>({clientX:link.padBox.cx,clientY:link.padBox.cy,button:0,pointerId:7,detail:1,timeStamp});
  link.emit('click',here(100));
  g.button('Enter Rally for 1 bolt').emit('click',here(800));
  assert(!g.Rally.running());
  assert.match(g.button('Free practice')['aria-description'],/First win.*1 bolt/);
  assert.equal(g.Trip.data.bolts,2);
  tap(g,'Free practice');
  const result=finish(g);
  assert(result.unlocked&&result.win);
  assert.equal(result.bolts,1);assert.equal(result.cr,0);assert.equal(result.kit,0);
  const next=g.button('Next course');
  const point=timeStamp=>({clientX:next.padBox.cx,clientY:next.padBox.cy,button:0,pointerId:3,detail:1,timeStamp});
  next.emit('click',point(2000));
  g.button('Enter Rally for 2 bolts').emit('click',point(2100));
  assert(!g.Rally.running());assert.equal(g.Trip.data.bolts,3);
  tap(g,'Previous course');
  assert.match(g.button('Free practice')['aria-description'],/Beat your time/);
  tap(g,'Free practice');assert.equal(finish(g).bolts,0);
  const back=g.button('Back to Rally');
  const at=timeStamp=>({...point(timeStamp),clientX:back.padBox.cx+90,clientY:back.padBox.cy});
  back.emit('click',at(70000));
  const entry=g.button('Enter Rally for 1 bolt');
  entry.emit('click',at(70100));
  entry.emit('pointerdown',at(70200));entry.emit('click',at(70700));
  assert(!g.Rally.running());assert.equal(g.Trip.data.bolts,3);
  assert.equal(g.saved().bolts,3);
  entry.emit('click',at(71500));
  assert(g.Rally.running());assert.equal(g.Trip.data.bolts,2)
  assert.equal(g.reload().Trip.data.bolts,2)
});

test('one new Rally star raises future paid quotes only, across pace and gate paths',()=>{
  for(const mask of [1,3,5]){
    const g=game({unlocked:true,data:{cup:3,records:[mask===3?37000:45000],stars:[mask],bolts:4}});
    const r=g.Rally,d=g.Trip.data;
    const base=g.Trip.baseRate()*g.Trip.payout()*g.Service.output()*150;
    const expected=Math.ceil(base*(103+r.bonus())/100);
    assert.equal(r.prize(0,3).cr,expected);
    const rate=g.Trip.baseRate(),before=r.prize(0).cr;
    assert(r.start(0,false));
    const s=r.state;
    Object.assign(s,{countdown:0,distance:r.tracks[0].length-.01,time:mask===5?36:42,gate:2,marks:mask===5?0:2});
    g.play(.05);
    assert.equal(r.receipt.fresh,mask===5?2:4);
    assert.equal(r.receipt.cr,0);assert.equal(d.bolts,4);
    assert.equal(g.Trip.baseRate(),rate);
    assert.equal(r.prize(0).cr,expected);assert(expected>before);
    const again=g.reload().Rally;
    assert.equal(again.stars(0),mask|(mask===5?2:4));
    assert.equal(again.prize(0).cr,expected)
  }
});

test('a paid precision finish previews a usable part without auto-spending the kits',()=>{
  const g=game({width:320,height:568,data:{cup:2,km:32,explored:22,earned:25000,wallet:1000,bolts:3,trips:1,level:[8,1,1],jobs:[2]}});
  g.RallyUI.open();
  assert.match(g.button('Enter Rally for 1 bolt')['aria-description'],/25%.*kit.*gates.*kit/);
  tap(g,'Enter Rally for 1 bolt');
  const r=g.Rally;
  Object.assign(r.state,{countdown:0,distance:r.tracks[0].length-.01,time:42,gate:2,marks:2});
  g.play(.05);
  assert.equal(r.receipt.kit,2);
  const S=g.Service,i=S.suggested(),name=g.Trip.upgrades[i],cost=S.cost(i);
  assert(!S.can(0)&&S.can(i));
  g.button('Next course');
  const view=g.button('View '+name+' in Garage');
  const tapAt=timeStamp=>({clientX:view.padBox.cx,clientY:view.padBox.cy,button:0,pointerId:1,detail:1,timeStamp});
  view.emit('click',tapAt(1000));
  const fit=g.button('Fit '+name+' with kits');
  fit.emit('click',tapAt(1100));assert.equal(S.state.kits,2);
  const wallet=g.Trip.data.wallet,level=g.Trip.data.level[i];
  fit.emit('click',tapAt(2500));
  assert.equal(g.Trip.data.wallet,wallet);
  const back=g.button('Back to Pine Bend');
  back.emit('click',tapAt(3400));
  g.button('Enter Rally for 1 bolt').emit('click',tapAt(4100));
  assert(!r.running());assert.equal(g.Trip.data.bolts,6);
  const loaded=g.reload();
  assert.equal(loaded.Service.state.kits,2-cost);
  assert.equal(loaded.Trip.data.level[i],level+1);
  assert.equal(loaded.Trip.data.rallyWins[0],1)
});

test('clean driving and both gates independently add one kit only on paid wins',()=>{
  for(const clean of [false,true])for(const gates of [false,true]){
    const g=game({unlocked:true,data:{cup:3,bolts:1,records:[41000]}});
    const r=g.Rally;
    assert(r.start(0,true));
    const quote=r.state.prize.cr;
    Object.assign(r.state,{countdown:0,distance:r.tracks[0].length-.01,time:44,gate:2,marks:gates?2:1,hits:clean?0:1});
    g.play(.05);
    assert.equal(r.receipt.cr,Math.ceil(quote*(clean?1.25:1)));
    assert.equal(r.receipt.kit,Number(clean)+Number(gates));
    r.advance(1);
    assert.equal(g.reload().Service.state.kits,r.receipt.kit)
  }
});

test('best-lap gates follow the actual time record, never accumulated stars',()=>{
  let g=game({unlocked:true,data:{cup:3,records:[42000],stars:[7]}});
  const run=(time,marks)=>{
    const r=g.Rally;
    assert(r.start(0,false));
    Object.assign(r.state,{countdown:0,distance:r.tracks[0].length-.01,time,gate:2,marks});
    g.play(.05);
    const result=r.receipt;
    assert.equal(result.cr+result.bolts+result.kit,0);
    g=g.reload();
    return result
  };
  const first=run(38,0);
  assert.equal(first.old,42000);
  assert.equal(first.oldGates,null);
  const slower=run(41,2);
  assert.equal(slower.old,first.time);assert.equal(slower.oldGates,0);
  const faster=run(36,1);
  assert.equal(faster.old,first.time);assert.equal(faster.oldGates,0);
  assert(g.Trip.prestige());
  assert.equal(g.reload().Trip.data.bestGates[0],1);
  assert.equal(g.Trip.data.records[0],faster.time)
});

test('a cancelled retry leaves the benchmark intact and a new game clears it',()=>{
  const g=game({unlocked:true,data:{cup:3,records:[40500],bestGates:[2]}});
  assert(g.Rally.start(0,false));
  g.Rally.retire();
  assert.equal(g.Trip.data.bestGates[0],2);
  assert.equal(g.Trip.data.records[0],40500);
  assert(g.Trip.reset());
  const d=g.reload().Trip.data;
  assert.equal(d.bestGates[0],null);assert.equal(d.records[0],0)
});

test('retry coaching separates gate direction, impact and moving time by section',()=>{
  const g=game({unlocked:true,data:{cup:3,records:[40000],bolts:5}});
  const r=g.Rally;
  function lap(extra){
    assert(r.start(0,false));
    Object.assign(r.state,{countdown:0,distance:r.tracks[0].length-.01,time:39,gate:2,marks:2,splits:[12,25]},extra);
    g.play(.05);
    assert.equal(r.receipt.cr+r.receipt.kit+r.receipt.bolts,0);
    return r.receipt.coach
  }
  assert.equal(lap({hits:1,strike:-2,time:40}),'Section 2 • dodge obstacle');
  assert.equal(lap({hits:1,strike:3,wide:-1,time:40}),'Section 3 • brake earlier');
  assert.equal(lap({}),'');
  assert.match(lap({splits:[12,26]}),/Section 2 .*1.0s vs last/);
  assert.equal(lap({wide:-1,marks:1}),'Gate 1 • aim more right');
  assert.equal(lap({wide:2,marks:1}),'Gate 2 • aim more left');
  assert.equal(g.Trip.data.bolts,5)
});

test('the direct free retry can be retired without touching the record or charging entry',()=>{
  const g=game({unlocked:true,data:{cup:3,records:[50000],bolts:5}});
  g.placeButtons();tap(g,'Rally');tap(g,'Free practice');
  const lap=finish(g);
  assert.match(g.button('Back to Rally')['aria-description'],/Gate/);
  tap(g,'Retry free practice');
  assert(g.Rally.running());assert.equal(g.Rally.state.entry,0);
  assert(!g.Rally.start(0,true));
  g.Rally.retire();
  const d=g.reload().Trip.data;
  assert.equal(d.bolts,5);assert.equal(d.records[0],lap.time)
});

test('Club promotion hands off to a free first lap without a second purchase or a repeat-tap start',()=>{
  for(const camera of [0,1]){
    const g=game({width:568,height:320,data:{cup:1,km:21,explored:20,passExplore:0,cards:[1,1],earned:25000,wallet:21000,bolts:5,trips:1,level:[4,1,camera],jobs:[2]}});
    const d=g.Trip.data;
    g.placeButtons();tap(g,'Open quests');
    if(camera)tap(g,'Milestones');
    const buy=g.button(camera?'Buy cup':'buy club cup');
    const at=timeStamp=>({clientX:buy.padBox.cx,clientY:buy.padBox.cy,button:0,pointerId:7,detail:1,timeStamp});
    buy.emit('click',at(1000));
    const free=g.button('Free practice');
    assert.equal(d.cup,2);assert.equal(d.bolts,2);assert.equal(d.wallet,1000);
    assert.throws(()=>g.button('Enter Rally for 1 bolt'));
    assert.throws(()=>g.button('view dash cam'));
    free.emit('click',at(1100));assert(!g.Rally.running());
    free.emit('click',at(1700));
    assert(g.Rally.running());assert.equal(g.Rally.state.entry,0);
    assert.equal(d.wallet,1000);assert.equal(d.bolts,2);
    assert.equal(finish(g).bolts,1);
    const t=g.reload().Trip;
    assert.equal(t.data.bolts,3);assert.equal(t.data.level[2],camera);
    assert(!['practice','garage2'].includes(t.career.quest().id))
  }
});

test('passing on the Club invitation leaves the grid available and no recurring sales or practice dialog',()=>{
  const g=game({data:{cup:2,km:21,explored:20,cards:[1,1],earned:25000,wallet:1000,bolts:2,trips:1,level:[4,1],jobs:[2]}});
  g.placeButtons();tap(g,'Open quests');g.button('Free practice');tap(g,'Back to drive');
  g.Trip.save();
  const h=g.reload();h.placeButtons();
  assert.notEqual(h.Trip.career.quest().id,'practice');
  assert.equal(h.Trip.data.wallet,1000);assert.equal(h.Trip.data.bolts,2);
  tap(h,'Rally');h.button('Free practice');assert(!h.Rally.running())
});

test('a combined claim outranks practice and the invitation cannot spend the rewards',()=>{
  const g=game({data:{cup:2,km:32,explored:32,level:[2,1,1],cards:[1,1],jobs:[1],progress:[5,4],earned:25000,wallet:1000,trips:1}});
  const t=g.Trip;
  assert.equal(t.career.quest().id,'bank');
  g.placeButtons();tap(g,'Open quests');tap(g,'Collect all');
  const {bolts,wallet}=t.data;
  assert.equal(bolts,2);assert(wallet>1000);
  assert.equal(t.career.quest().id,'practice');
  tap(g,'Free practice');assert.equal(g.Rally.state.entry,0);
  assert.equal(t.data.wallet,wallet);assert.equal(t.data.bolts,bolts)
});
