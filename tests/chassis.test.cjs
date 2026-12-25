'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {game} = require('./fixtures/game.cjs');

// Inspect chassis-space vertices, excluding the four spinning wheel joints.
function envelope({car,glass}) {
  const result = {arch:0, wing:0, roof:0, fins:0};
  for (let i=0; i<car.length; i+=10) {
    const v = car.vertices;
    if (v[i+9] >= 32) continue;
    const x = Math.abs(v[i]), y = v[i+1], z = v[i+2];
    if (z < -1 && z > -1.5 && y > .48) result.arch = Math.max(x, result.arch);
    if (z > 1.8 && x < .70) result.wing = Math.max(y, result.wing);
    if (z>1.8 && x>.72 && y>1.17) result.fins |= v[i]>0?1:2;
    if (y > 1.25 && z < 1.65) result.roof = Math.max(z, result.roof);
  }

  // Measure the actual back window independently of the roof accessories.
  result.top = result.base = 0;
  for (let i=0; i<glass.length; i+=10) {
    const v=glass.vertices;
    const edge = v[i+1]>1.2?'top':'base';
    result[edge] = Math.max(result[edge],v[i+2]);
  }
  return result;
}

test('New Game+ silhouettes differ in 3D with the same paint and equipment', () => {
  const {Trip,buildCelica} = game({data:{season:4,won:true,level:[0,0,0,0,0,0,0,0,0,1],paint:1}});
  const stock = envelope(buildCelica());
  const [club,alpine,evolution,proto] = [1,2,3,4].map(id => {
    assert.ok(Trip.legacy.select(id));
    assert.equal(Trip.data.paint, 1);
    const body = buildCelica();
    assert.equal(body.lift > 0, id===2);
    return envelope(body);
  });
  assert.ok(club.arch > stock.arch + .04, 'Club box arches');
  assert.ok(club.top > stock.top + .67 && club.base - club.top < .26, 'Club hatch');
  assert.ok(alpine.base < stock.base - .4 && alpine.roof > 1, 'Alpine pickup and roll hoops');
  assert.ok(evolution.base - evolution.top > .87, 'Evolution fastback');
  assert.ok(evolution.arch > club.arch + .02, 'Evolution widebody');
  assert.ok(evolution.wing > stock.wing + .22, 'Evolution high rear wing');
  assert.ok(proto.arch > evolution.arch + .02 && proto.fins===3, 'Proto fenders and twin fins');
  assert.ok(Trip.legacy.select(0));
  assert.deepEqual(envelope(buildCelica()),stock);
});

test('engine, lighting, wing and cargo grow at all six garage grades on every shell', () => {
  const {Trip,buildCelica}=game({data:{season:4,won:true}});
  for(const [id,name] of Trip.legacy.models.entries()){
    if(id)assert.ok(Trip.legacy.select(id));
    let previous;
    for(let grade=-1;grade<Trip.tints.length;grade++){
      for(const slot of [0,3,6,7])Trip.data.level[slot]=Trip.grades(slot)[grade]??0;
      const {car}=buildCelica(), v=car.vertices;
      const shape={scoop:0,lamps:0,blade:0,cargo:0};
      for(let i=0;i<car.length;i+=10){
        if(v[i+9]>=32)continue;
        const x=Math.abs(v[i]),y=v[i+1],z=v[i+2];
        if(x<.35&&z< -1.395&&z> -1.43)shape.scoop=Math.max(shape.scoop,y);
        if(z< -2.18&&v[i+9]===24)shape.lamps++;
        if(x<.7&&z>1.91)shape.blade=Math.max(shape.blade,y);
        if(x<.58&&z>.25&&z<.77)shape.cargo=Math.max(shape.cargo,y)
      }
      if(previous)for(const part of Object.keys(shape)){
        assert.ok(shape[part]>previous[part],name+' '+part+' grade '+grade)
      }
      previous=shape;
    }
  }
});

test('upgraded chassis keep working lights and rain rig at full equipment', () => {
  const {Trip,Service,buildCelica} = game({data:{season:4,cup:8,won:true,paint:4}});
  Trip.data.level.splice(0,Trip.limit.length,...Trip.limit);
  const stock = buildCelica().car.length;
  for (const id of [1,2,3,4]) {
    assert.ok(Trip.legacy.select(id));
    const model = buildCelica();
    assert.ok(model.car.length < stock*1.05, 'Keep vertex growth below 5%');
    assert.ok(model.car.length < 64000*10, 'Equipped mesh fits its initial buffer');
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

test('reloading between wing milestones keeps the mounted wing at the same height', () => {
  const {Trip,buildCelica}=game({data:{season:4,won:true}});
  for(const id of [1,3,4]){
    assert.ok(Trip.legacy.select(id));
    const height=level=>{
      Trip.data.level[6]=level;
      return envelope(buildCelica()).wing;
    };
    assert.equal(height(3),height(4));
    assert.equal(height(5),height(7));
    assert.equal(height(8),height(11));
  }
});
