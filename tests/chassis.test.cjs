'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {game} = require('./fixtures/game.cjs');

// Inspect chassis-space vertices, excluding the four spinning wheel joints.
function envelope({car}) {
  const result = {arch:0, wing:0, roof:0};
  for (let i=0; i<car.length; i+=10) {
    const v = car.vertices;
    if (v[i+9] >= 32) continue;
    const x = Math.abs(v[i]), y = v[i+1], z = v[i+2];
    if (z < -1 && z > -1.5 && y > .48) result.arch = Math.max(x, result.arch);
    if (z > 1.8) result.wing = Math.max(y, result.wing);
    if (y > 1.25 && z < 1.65) result.roof = Math.max(z, result.roof);
  }
  return result;
}

test('New Game+ silhouettes differ in 3D with the same paint and equipment', () => {
  const {Trip,buildCelica} = game({data:{season:3,level:[0,0,0,0,0,0,0,0,0,1],paint:1}});
  const stock = envelope(buildCelica());
  const [club,alpine,evolution] = [1,2,3].map(id => {
    assert.ok(Trip.legacy.select(id));
    assert.equal(Trip.data.paint, 1);
    const body = buildCelica();
    assert.equal(body.lift > 0, id===2);
    return envelope(body);
  });
  assert.ok(club.arch > stock.arch + .04, 'Club box arches');
  assert.ok(alpine.roof > stock.roof + .36, 'Alpine extended hatch');
  assert.ok(evolution.arch > club.arch + .02, 'Evolution widebody');
  assert.ok(evolution.wing > club.wing + .22, 'Evolution high rear wing');
  assert.ok(Trip.legacy.select(0));
  assert.deepEqual(envelope(buildCelica()),stock);
});

test('upgraded chassis keep working lights and rain rig at full equipment', () => {
  const {Trip,Service,buildCelica} = game({data:{season:3,cup:8,paint:4}});
  Trip.data.level.fill(6);
  const stock = buildCelica().car.length;
  for (const id of [1,2,3]) {
    assert.ok(Trip.legacy.select(id));
    const model = buildCelica();
    assert.ok(model.car.length < stock*1.05, 'Keep vertex growth below 5%');
    const snapshot = event => {
      model.pose(2.4,.05,0,event);
      const {vertices,length} = model.car;
      assert.ok(vertices.subarray(0,length).every(Number.isFinite));
      return Buffer.from(vertices.slice(0,length).buffer);
    };
    const clean = snapshot();
    assert.ok(!snapshot({kind:'rain',gain:1}).equals(clean), 'Wipers move');
    assert.ok(snapshot().equals(clean), 'Wipers park');
    const fuse = Service.state.records[1];
    fuse.active = true; fuse.wear = 1;
    assert.ok(!snapshot().equals(clean), 'Voltage fault dims lights');
    fuse.active = false;
    assert.ok(snapshot().equals(clean), 'Headlights recover');
  }
});
