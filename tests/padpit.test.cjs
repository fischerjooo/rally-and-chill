'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {game} = require('./fixtures/game.cjs');

function tool(tab) {
  const task = tab.Service.task(), index = tab.Service.targets()[0];
  const label = !task ? 'Start engine' : task.mode === 'fit' ? 'Drag new ' + task.part
    : task.mode === 'pour' ? 'Fill coolant' : task.title + ' ' + (index + 1);
  return tab.button(label);
}

// Hold A, step along each axis to the marked part, then release. Only
// the tool's normal hit testing can decide whether the move succeeded.
function moveTool(tab, pad) {
  const {Service, Pit} = tab;
  const p = Pit.path(), mode = Service.task().mode;
  function push(direction, count) {
    for (let n=0; n<count; n++) {
      pad.move(direction);
      tab.wait(1/9);
    }
  }
  if (p.dir) push(p.dir<0 ? 'Left' : 'Right', 4);
  else {
    const stride = ['fit','pour'].includes(mode) ? 24*Pit.layout().z : 6/tab.scale;
    push(p.ex<p.x ? 'Left' : 'Right', Math.round(Math.abs(p.ex-p.x)/stride));
    push(p.ey<p.y ? 'Up' : 'Down', Math.round(Math.abs(p.ey-p.y)/stride));
  }
}

for (const [width,height] of [[320,568],[844,390],[1280,720],[3840,2160]]) {
  test(width+'×'+height+' controller tools can finish each repair, including the timed pour and rev',()=>{
    const tab=game({unlocked:true,width,height}), {Pit,Service,Trip}=tab;
    Service.tick(1200);
    for (let i=0; i<Service.jobs.length; i++) {
      Pit.open(i);
      while (Service.task()) {
        const pad=tool(tab).padGrab;
        const before=JSON.stringify(Service.record());
        assert(pad.begin());
        moveTool(tab,pad);
        assert.equal(JSON.stringify(Service.record()),before);
        if (Service.task().mode==='pour') {
          pad.end(true);
          assert.equal(JSON.stringify(Service.record()),before,'short pour accepted');
          const bottle=tool(tab).padGrab;
          assert(bottle.begin());
          moveTool(tab,bottle);
          tab.wait(1.5);
          bottle.end(true);
        } else pad.end(true);
        assert.notEqual(JSON.stringify(Service.record()),before,'gesture failed');
      }
      const starter=tool(tab).padGrab;
      assert(starter.begin());
      starter.end(true);
      assert(!Service.record().paid);
      assert(starter.begin());
      tab.wait(Pit.rpmTime()/1000);
      starter.end(false);
      assert(!Service.record().paid);
      assert(starter.begin());
      tab.wait(Pit.rpmTime()/1000);
      starter.end(true);
      starter.end(true);
      assert(Service.record().perfect);
    }
    assert.equal(Service.state.kits,5);
    assert.equal(Trip.data.bolts,10);
  });
}

test('A must include movement and cannot release a keyboard tool or a replacement tool',()=>{
  const tab=game({unlocked:true}), {Pit,Service}=tab;
  tab.play(16);
  Pit.open(0);
  const bits=()=>Service.record().bits;
  let pad=tool(tab).padGrab;
  assert(pad.begin());
  pad.end(true);
  assert.equal(bits(),0);
  const button=tool(tab);
  pad=button.padGrab;
  button.emit('keydown',{key:' '});
  assert(!pad.begin());
  moveTool(tab,pad);
  pad.end(true);
  button.emit('keyup',{key:' '});
  assert.equal(bits(),0);
  const old=tool(tab).padGrab;
  assert(old.begin());
  moveTool(tab,old);
  old.end(false);
  assert.equal(bits(),0);
  assert(old.begin());
  moveTool(tab,old);
  tab.placeButtons();
  const fresh=tool(tab).padGrab;
  assert(!old.begin());
  assert(fresh.begin());
  moveTool(tab,fresh);
  old.end(true);
  assert.equal(bits(),0);
  fresh.end(true);
  assert.equal(bits(),1);
});
