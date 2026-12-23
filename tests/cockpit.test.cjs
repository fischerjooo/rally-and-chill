'use strict';

const test = require('node:test');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {game, near} = require('./fixtures/game.cjs');

for (const [width,height] of [[320,568],[390,844],[600,320],[844,390],[1280,720]]) {
  test(width + 'x' + height + ': cockpit toggle shares the toolbar without covering the shutter', () => {
    const g = game({width,height});
    g.nextCamera(2);
    g.placeButtons();
    const [shutter, seat, full] = ['Take postcard','Cockpit view','Full screen'].map(g.button);
    const x = el => parseFloat(el.style.cssText.match(/left:([.\d]+)/)[1]);
    const w = el => parseFloat(el.style.cssText.match(/width:([.\d]+)/)[1]);
    assert.ok(x(shutter)+w(shutter) <= x(seat)+.01);
    assert.ok(x(seat)+w(seat) <= x(full)+.01);
    assert.ok(w(seat) >= 32);
    seat.emit('click');
    const cam = g.camera();
    assert.equal(cam.cockpit, true);
    assert.ok(cam.eye > 1 && cam.eye < 1.3);
    near(cam.z,.352);
    near(cam.uni[2][2],-1);
    assert.ok(cam.uni.flat().every(Number.isFinite));
    const geometry = () => {
      const mesh = vm.runInContext('new Mesh()',g.window);
      vm.runInContext('Cockpit',g.window).draw(cam,mesh);
      return mesh.vertices.slice(0,mesh.length);
    };
    cam.steering = 0;
    const initial = geometry();
    assert.ok(initial.length > 10000 && initial.every(Number.isFinite));
    cam.steering = .72;
    const turn = geometry();
    assert.equal(initial.length,turn.length);
    assert.ok(initial.some((v,i)=>turn[i]!==v));
    g.button('Exterior view').emit('click');
    assert.equal(g.drive.cam,2);
    assert.equal(!!g.camera().cockpit,false);
  });
}

test('switching seats restores the navigator inspection, zoom and previous camera', () => {
  const g = game();
  g.Trip.data.level[1]=1;
  g.nextCamera(3);
  g.nextCamera(4,true);
  g.zoomCamera(1);
  g.camera();
  const before = {...g.look};
  g.placeButtons();
  g.button('Cockpit view').emit('click');
  g.camera();
  g.button('Exterior view').emit('click');
  assert.equal(g.drive.cam,4);
  assert.deepEqual({...g.look},before);
});

test('first-person drag steers on the road, taps on the dash boost, and the tour resumes', () => {
  const g = game({width:390,height:844});
  g.nextCamera(5);g.camera();
  const finger = (type,x,y) => g.view.emit(type,{pointerId:1,button:0,clientX:x,clientY:y});
  finger('pointerdown',180,410);
  finger('pointerup',180,410);
  assert.equal(g.drive.burst,0);
  finger('pointerdown',180,650);
  finger('pointerup',180,650);
  near(g.drive.burst,2.4);
  finger('pointerdown',180,420);
  finger('pointermove',90,420);
  g.play(.4);
  assert.ok(g.steer.held && g.steer.x > .5);
  finger('pointercancel',90,420);
  g.play(5);
  near(g.steer.x,0);
  assert.equal(g.tourShot(29),null);
  assert.ok(g.tourShot(1.1));
  assert.notEqual(g.drive.cam,5);
  g.button('Cockpit view');
});

test('manual cameras stay inside with reduced motion and can zoom independently', () => {
  const g = game({reducedMotion:true});
  g.nextCamera(5);
  const initial = g.camera();
  g.zoomCamera(1);
  assert.ok(g.camera().focal > initial.focal);
  assert.equal(g.tourShot(120),null);
  assert.equal(g.drive.cam,5);
});
