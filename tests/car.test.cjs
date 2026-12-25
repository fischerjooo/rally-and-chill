'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {game} = require('./fixtures/game.cjs');

// Compare XYZ only. A change to UVs or vertex colours alone doesn't
// count as another model. Keep the rest of the car exactly stock.
test('all ten parts change shape and carry the garage hue at each grade', () => {
  const {Trip,buildCelica}=game({unlocked:true});
  const stock=buildCelica().car;
  for(const [part,name] of Trip.upgrades.entries()){
    let before=stock;
    for(const [grade,level] of Trip.grades(part).entries()){
      Trip.data.level[part]=level;
      const {car}=buildCelica();
      const v=car.vertices;
      const rgb=Trip.tints[grade].slice(1).match(/../g).map(c=>parseInt(c,16)/255);
      let shape=car.length!==before.length,paint=false;
      for(let j=0;j<car.length&&(!shape||!paint);j+=10){
        if(!shape)shape=v[j]!==before.vertices[j]||v[j+1]!==before.vertices[j+1]||v[j+2]!==before.vertices[j+2];
        // Shading may vary. Check the RGB proportions on lit panels.
        const gain=v[j+5]/rgb[0];
        if(gain>.65&&Math.abs(v[j+6]-gain*rgb[1])<.006&&Math.abs(v[j+7]-gain*rgb[2])<.006)paint=true;
      }
      assert.ok(shape,name+' at level '+level+' needs a physical change');
      assert.ok(paint,name+' at level '+level+' missing grade colour');
      before=car;
    }
    Trip.data.level[part]=0;
  }
});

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
