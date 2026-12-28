'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {game}=require('./fixtures/game.cjs');

function stage(width,height){
  const g=game({unlocked:true,width,height,data:{bolts:30}});
  const w=g.window;
  // Measure the game's own proportional labels in HUD coordinates.
  const words=[];
  w.Pixel.draw=(_,text,x,y,advance,h)=>{
    if(!text)return;
    const label=String(text),right=x+advance*label.length,bottom=y+h;
    assert(x>=0&&y>=0&&right<=width/g.scale+.01&&bottom<=height/g.scale+.01,label);
    for(const a of words)
      assert(x+.01>=a.right||y+.01>=a.bottom||right<=a.x+.01||bottom<=a.y+.01,
        [label,a.label,width,height].join('/'));
    words.push({label,x,y,right,bottom})
  };
  const make=w.document.createElement;
  w.document.createElement=()=>{
    const el=make();
    el.getContext=()=>({fillRect(){},clearRect(){}});
    return el
  };
  const panel=()=>{
    words.length=0;
    g.RallyUI.draw(true);
    for(const b of w.document.getElementById('controls').children){
      if(!b.padBox)continue;
      const {id,cx,cy,w,h}=b.padBox;
      assert(cx>=w/2&&cy>=h/2&&cx+w/2<=width/g.scale+.01&&cy+h/2<=height/g.scale+.01,id)
    }
    return words.map(a=>a.label)
  };
  return {...g,panel}
}

test('stage route, pace note, pedals and retry fit at phone and desktop sizes',()=>{
  for(const [w,h] of [[320,568],[568,320],[390,844],[844,390],[1280,720]]){
    const {Rally:r,Trip:t,button,RallyUI,panel,advance}=stage(w,h);
    RallyUI.open();
    assert(panel().includes("Race -1 bolt"));
    for(let i=0;i<r.tracks.length;i++){
      const road=r.tracks[i],labels=panel();
      assert(labels.includes(road.name));
      assert(labels.includes(road.surface));
      button('Next course').click()
    }
    t.data.records.fill(41000);
    t.data.stars.fill(7);
    button('Previous course').click();
    panel();
    button('Free practice').click();
    assert(panel().some(line=>line.includes('hold')));
    const s=r.state,track=r.tracks[s.i];
    s.countdown=0;s.time=4;s.speed=40;
    const bend=track.notes.find(n=>n.speed<=85);
    s.distance=bend.apex-12;
    const notes=panel();
    assert(notes.includes('brake'));
    assert(notes.includes('12m'));
    assert(notes.includes(bend.speed+' km/h'));
    for(const [j,hazard] of track.hazards.entries()){
      s.hazard=j;s.distance=hazard.d-29;
      s.gate=Math.floor(3*s.distance/track.length);
      s.x=hazard.x;
      const cues=panel();
      assert(cues.includes(hazard.type==='hole'?'pothole':hazard.type));
      assert(cues.includes('29m'));
      if(hazard.speed)assert(cues.includes(hazard.speed+' km/h'));
      s.x=-hazard.x;
      panel()
    }
    s.hazard=0;s.distance=0;s.impact=.5;s.flash=.8;
    const contact=panel();
    assert(contact.includes('impact'));
    assert(contact.includes('+1s'));
    s.impact=s.flash=s.x=s.gate=0;
    s.distance=track.length/3-14;
    panel();
    button('Pause Rally').click();
    assert(panel().some(line=>line.includes('coast')));
    button('Resume Rally').click();
    s.time=track.limit-.01;
    advance(.1);panel();
    button('Retry free practice')
  }
});

test('road mesh follows the measured clearance and the signed obstacle contact point',()=>{
  const g=game({unlocked:true});
  g.Trip.data.records.fill(40500);
  const draw=vm.runInContext(`()=>{
    m=drive.meters;
    const B=new Mesh();
    roadCourse(B,new Mesh(),new Mesh(),courseCamera(Rally.chase()));
    return B.vertices.subarray(0,B.length)
  }`,g.window);
  const track=g.Special.tracks.findIndex(t=>new Set(t.hazards.map(h=>h.type)).size===4);
  assert(g.Rally.start(track,false));
  const seen=new Set();
  for(const h of g.Special.tracks[track].hazards){
    if(seen.has(h.type))continue;
    seen.add(h.type);
    g.Rally.state.distance=g.drive.meters=h.d;
    const v=draw(),row=[],obstacle=[];
    assert(v.every(Number.isFinite));
    // At the contact line, the chase camera sees the road in body
    // coordinates. Positive steering points toward negative body X.
    for(let i=0;i<v.length;i+=10){
      if(v[i+9]!==2||Math.abs(v[i+2])>.12)continue;
      row.push(v[i]);
      if(Math.abs(v[i]+h.x)<.22)obstacle.push(v[i+1])
    }
    const width=g.Special.edge(track,h.d);
    assert(Math.abs(Math.max(...row)-width-1.075)<.01);
    assert(Math.abs(Math.min(...row)+width+1.095)<.01);
    if(h.type==='hole')assert(Math.min(...obstacle)<-.12);
    if(h.type==='bump')assert(Math.max(...obstacle)>.13);
    if(h.type==='rock')assert(Math.max(...obstacle)>.42);
    if(h.type==='dip'){
      const sample=d=>g.Special.height(track,h.d+d);
      assert(sample(0)+.07<(sample(-5)+sample(5))*.5)
    }
  }
});

test('applying and releasing the brake changes only the extra lamp pass',()=>{
  const g=game({unlocked:true});
  for(let model=0;model<5;model++){
    g.Trip.data.model=model;
    const car=g.buildCelica();
    car.pose(0,0,0,null);
    const rest=car.lights.length;
    car.pose(0,0,0,null,.75);
    assert(car.lights.length>rest);
    assert(car.lights.vertices.subarray(rest,car.lights.length).every(Number.isFinite));
    car.pose(0,0,0,null,0);
    assert.equal(car.lights.length,rest)
  }
});

test('the grid distinguishes a locked race from a fee and shows only unearned payoffs',()=>{
  const g=stage(320,568),d=g.Trip.data;
  d.bolts=0;
  g.RallyUI.open();
  const labels=g.panel();
  assert(labels.includes('Need 1 bolt')&&labels.includes('Bolts from Tasks'));
  assert(!labels.some(t=>t.startsWith('#')));
  assert(labels.includes('+'+g.Trip.fmt(g.Rally.prize(0,3).cr-g.Rally.prize(0).cr)+' CR / paid win'));
  assert.match(g.button('Free practice')['aria-description'],/future paid Rally wins/);
  d.records[0]=41000;d.stars[0]=3;
  assert(g.panel().includes('Aim 2 gates'));
  d.stars[0]=5;
  assert(g.panel().includes('Aim 38s'));
  d.stars[0]=7;
  assert(!g.panel().some(t=>t.includes('CR / paid win')))
});
