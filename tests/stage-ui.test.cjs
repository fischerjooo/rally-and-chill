'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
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
