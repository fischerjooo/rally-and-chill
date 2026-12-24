'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {game} = require('./fixtures/game.cjs');

// Compare the vertex streams passed to the renderer at exactly the same
// pose. Copy the active range because the meshes reuse their buffers.
function snapshot(model, weather = null) {
  model.pose(4.5, .1, 0, weather);
  return Buffer.concat([model.car, model.glass, model.lights].map(mesh => {
    const active = mesh.vertices.subarray(0, mesh.length);
    assert.ok(active.length > 0 && active.every(Number.isFinite));
    return Buffer.from(active.buffer, active.byteOffset, active.byteLength);
  }));
}

for (const upgraded of [false, true]) {
  const name = upgraded ? 'upgraded car on boost' : 'stock car';
  test(name + ': all five faults change with wear and repairs restore the mesh', () => {
    const {Trip, Service, buildCelica} = game({unlocked:true});
    if (upgraded) {
      Trip.data.level.fill(6);
      Trip.data.boost = 1;
    }
    const model = buildCelica();
    const clean = snapshot(model);
    for (const [j, record] of Service.state.records.entries()) {
      record.active = true;
      record.wear = .2;
      const mild = snapshot(model);
      record.wear = 1;
      const worn = snapshot(model);
      assert.ok(!mild.equals(clean), 'missing initial fault on ' + Service.jobs[j].name);
      assert.ok(!worn.equals(mild), 'no wear progression on ' + Service.jobs[j].name);
      Service.select(j);
      for (let i = 0; i < 12 && Service.task(); i++) assert.ok(Service.act(Service.targets()[0]));
      assert.ok(Service.test());
      assert.ok(snapshot(model).equals(clean), 'residual damage on ' + Service.jobs[j].name);
    }
    assert.ok(!snapshot(model, {kind: 'rain', gain: 1}).equals(clean));
    assert.ok(snapshot(model).equals(clean), 'wipers did not return to rest');
  });
}
