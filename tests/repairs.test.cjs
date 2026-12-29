'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {game} = require('./fixtures/game.cjs');

// Model a player's tool movement against the live HUD layout. Each attempt
// resolves the current control again, since releasing a tool can replace it.
function tool(tab) {
  const {Service, Pit, button} = tab;
  const task = Service.task();
  const index = Service.targets()[0];
  const tray = task.mode === 'fit' || task.mode === 'pour';
  const label = task.mode === 'fit' ? 'Drag new ' + task.part
    : task.mode === 'pour' ? 'Fill coolant' : task.title + ' ' + (index + 1);
  return {control: button(label), path: Pit.path(index), tray};
}

function pointer(tab, control) {
  return (event, x, y) => control.emit(event, {
    pointerId: 7, button: 0, isPrimary: true,
    clientX: x * tab.scale, clientY: y * tab.scale
  });
}

function drag(tab, trial = 'complete') {
  const {control, path: p} = tool(tab);
  const emit = pointer(tab, control);
  const missed = trial === 'miss';
  const x = missed ? p.x - (p.ex - p.x) : p.ex;
  const y = missed ? p.y - (p.ey - p.y) : p.ey;
  emit('pointerdown', p.x, p.y);
  if (trial === 'tap') {
    emit('pointerup', p.x, p.y);
    control.emit('click');
    return;
  }
  if (trial === 'jitter') {
    emit('pointermove', p.x + 2, p.y - 2);
    emit('pointerup', p.x + 2, p.y - 2);
    return;
  }
  if (p.dir) {
    // Trace a quarter circle around the fastener, including the midpoint.
    for (let step = 1; step <= 6; step++) {
      const angle = p.dir * step * Math.PI / 12 * (missed ? -1 : 1);
      emit('pointermove', p.cx + p.r * Math.sin(angle), p.cy - p.r * Math.cos(angle));
    }
  } else {
    emit('pointermove', x, y);
  }
  if (tab.Service.task().mode === 'pour') tab.wait(trial === 'short' ? .3 : 1.5);
  emit(trial === 'cancel' ? 'pointercancel' : 'pointerup', x, y);
}

function keyboardMove(tab) {
  const {control, path: p, tray} = tool(tab);
  control.emit('keydown', {key: ' '});
  const move = (count, positive, negative) => {
    for (let i = 0; i < Math.round(Math.abs(count)); i++) {
      control.emit('keydown', {key: 'Arrow' + (count > 0 ? positive : negative)});
    }
  };
  if (p.dir) {
    move(6 * p.dir, 'Right', 'Left');
  } else {
    const stride = (tray ? 12 : 6) / tab.scale;
    move((p.ex - p.x) / stride, 'Right', 'Left');
    move((p.ey - p.y) / stride, 'Down', 'Up');
  }
  if (tab.Service.task().mode === 'pour') tab.wait(1.5);
  control.emit('keyup', {key: ' '});
}

function rev(tab, seconds, keyboard) {
  const control = tab.button('Start engine');
  if (keyboard) control.emit('keydown', {key: 'Enter'});
  else control.emit('pointerdown', {pointerId: 1, button: 0});
  tab.wait(seconds);
  if (keyboard) control.emit('keyup', {key: 'Enter'});
  else control.emit('pointerup', {pointerId: 1});
}

const work = [
  ['spark plugs', 12], ['battery', 6], ['air filter', 6], ['coolant', 4], ['rally wheel', 12]
];

for (const [id, [name, moves]] of work.entries()) {
  test(name + ': reject taps, verify every gesture, time the starter and pay once', () => {
    const tab = game({unlocked:true});
    const {Service, Pit, Trip} = tab;
    Service.tick(1200);
    Pit.open(id);
    assert.equal(Service.job().name, name);
    assert.equal(Service.loss(), 40);

    for (let i = 0; i < moves; i++) {
      const task = Service.task();
      const checkpoint = JSON.stringify(Service.record());
      const trials = ['tap', 'jitter', 'miss', 'cancel'];
      if (task.mode === 'pour') trials.push('short');
      tool(tab).control.emit('click');
      for (const trial of trials) {
        drag(tab, trial);
        assert.equal(JSON.stringify(Service.record()), checkpoint, task.title + ' accepted ' + trial);
      }
      drag(tab);
      assert.notEqual(JSON.stringify(Service.record()), checkpoint, task.title + ' failed');
    }
    assert.equal(Service.task(), undefined);
    for (const seconds of [0, .35, 2]) {
      rev(tab, seconds);
      assert.equal(Service.record().paid, false);
      assert.equal(Trip.data.bolts, 0);
    }
    const prize = Service.pay();
    rev(tab, .87);
    assert.equal(Trip.data.wallet, prize);
    assert.equal(Trip.data.bolts, 2);
    assert.equal(Service.state.kits, 1);
    assert.equal(Service.loss(), 32);
    assert.equal(Service.health(id), 1);
    const restored = tab.reload();
    assert.equal(restored.Service.test(true), false);
    assert.equal(restored.Trip.data.wallet, prize);
  });
}

// On some touch screens a flick only reports one position after the start.
// Check every tool with both a small swipe and one that travels well past
// the guide. Lifting a finger anywhere after the snap must still work.
for (const [width, height] of [[320, 568], [844, 390], [1280, 720]]) {
  test(width + 'x' + height + ': short swipes and fast overshoots latch until release', () => {
    const tab = game({unlocked:true,width, height});
    const {Service, Pit, scale} = tab;
    for (const short of [true, false]) {
      Service.tick(1200);
      for (const [id, [, moves]] of work.entries()) {
        Pit.open(id);
        for (let i = 0; i < moves; i++) {
          const task = Service.task();
          const {control, path: p, tray} = tool(tab);
          const emit = pointer(tab, control);
          const dx = p.ex - p.x, dy = p.ey - p.y;
          const length = Math.hypot(dx, dy);
          let x, y;
          if (tray) {
            // End just shy of the socket or cross it in one fast move.
            const extra = (short ? -10 : 84) / scale;
            x = p.ex + dx / length * extra;
            y = p.ey + dy / length * extra;
          } else if (short) {
            x = p.x + (dx ? Math.sign(dx) * 17 : 10) / scale;
            y = p.y + (dx ? 9 : Math.sign(dy) * 17) / scale;
          } else {
            x = p.x + dx * 2.6 + (dx ? 0 : 23 / scale);
            y = p.y + dy * 2.6 + (dy ? 0 : 16 / scale);
          }
          const before = JSON.stringify(Service.record());
          emit('pointerdown', p.x, p.y);
          emit('pointermove', x, y);
          if (short) emit('pointermove', p.x, p.y);
          if (task.mode === 'pour') tab.wait(1.5);
          assert.equal(JSON.stringify(Service.record()), before, 'committed before release');
          emit('pointerup', short ? p.x : x, short ? p.y : y);
          assert.notEqual(JSON.stringify(Service.record()), before,
            task.title + (short ? ' missed a short swipe' : ' rejected overshoot'));
        }
        assert.equal(Service.task(), undefined);
        rev(tab, Pit.rpmTime() / 1000 + .32);
        assert.equal(Service.record().paid, true);
        assert.equal(Service.record().perfect, false);
      }
    }
  });
}

test('a spare locks to one available socket and cannot transfer on overshoot', () => {
  const tab = game({unlocked:true});
  const {Service, Pit} = tab;
  Service.tick(1200);
  Pit.open(0);
  for (let n = 0; n < 4; n++) drag(tab);
  const {control, path: p} = tool(tab);
  const emit = pointer(tab, control);
  const other = Pit.path(3);
  emit('pointerdown', p.x, p.y);
  emit('pointermove', p.ex, p.ey);
  emit('pointermove', other.ex, other.ey);
  emit('pointerup', other.ex, other.ey);
  assert.equal(Service.record().bits, 1);
  const second = pointer(tab, tool(tab).control);
  second('pointerdown', p.x, p.y);
  second('pointermove', p.ex, p.ey);
  second('pointerup', p.ex, p.ey);
  assert.equal(Service.record().bits, 1, 'reused an occupied socket');
});

test('a side tray lets a slow drag reach the indicated plug past nearer sockets', () => {
  const tab = game({unlocked:true,width: 844, height: 390});
  const {Service, Pit} = tab;
  Service.tick(1200);
  Pit.open(0);
  for (let n = 0; n < 4; n++) drag(tab);
  const {control, path: p} = tool(tab);
  const emit = pointer(tab, control);
  emit('pointerdown', p.x, p.y);
  for (let step = 1; step <= 20; step++) {
    emit('pointermove', p.x + (p.ex - p.x) * step / 20, p.y + (p.ey - p.y) * step / 20);
  }
  emit('pointerup', p.ex, p.ey);
  assert.equal(Service.record().bits, 1);
});

test('every job has a keyboard path in short landscape, including starter and refill', () => {
  const tab = game({unlocked:true,width: 568, height: 320});
  const {Service, Pit} = tab;
  Service.tick(1200);
  for (const [id, [, moves]] of work.entries()) {
    Pit.open(id);
    for (let i = 0; i < moves; i++) keyboardMove(tab);
    assert.equal(Service.task(), undefined);
    rev(tab, .87, true);
    assert.equal(Service.record().perfect, true);
  }
  assert.equal(Service.pending(), 0);
  assert.equal(Service.crew(), 1);
  assert.equal(Service.state.kits, 5);
  Service.tick(Service.period());
  assert.equal(Service.state.kits, 6);
  assert.ok(Service.fit(0));
  assert.equal(Service.state.kits, 5);
  assert.equal(tab.Trip.data.level[0], 1);
});

test('partial work persists when another fault arrives and through a long offline interval', () => {
  const tab = game({unlocked:true});
  tab.play(16);
  tab.Pit.open(0);
  drag(tab);
  const saved = tab.saved().repairs.records[0];
  assert.equal(saved.bits, 1);
  const next = tab.reload(86400);
  assert.equal(next.Service.pending(), 5);
  assert.equal(next.Service.record().ticket, saved.ticket);
  assert.deepEqual([...next.Service.targets()], [1, 2, 3]);
  assert.equal(next.Service.act(0), false);
  assert.equal(next.Service.test(), false);
});

test('repeated repairs rotate socket order, clip direction and star pattern', () => {
  const tab = game({unlocked:true,width: 1280, height: 720});
  const {Service, Pit} = tab;
  const cylinders = [null, [0, 2, 3, 1], [3, 0, 2, 1], [1, 3, 0, 2]];
  const reasons = new Set();

  for (let cycle = 0; cycle < 4; cycle++) {
    Service.tick(1200);
    for (const [id, [, moves]] of work.entries()) {
      Pit.open(id);
      reasons.add(Service.reason());
      for (let i = 0; i < moves; i++) {
        const {mode, part} = Service.task();
        let order;
        if (mode === 'star') order = [0, 2, 4, 1, 3].map(n => (n + cycle) % 5);
        if (cycle && part === 'plug') {
          order = mode === 'pull' ? cylinders[cycle].slice().reverse() : cylinders[cycle];
        }
        if (cycle && (mode === 'open' || mode === 'close')) {
          const first = cycle % 2;
          order = mode === 'open' ? [first, 1 - first] : [1 - first, first];
        }
        if (order) {
          const expected = order[Service.count()];
          assert.deepEqual([...Service.targets()], [expected]);
          assert.equal(Service.act((expected + 1) % order.length), false);
        }
        drag(tab);
      }
      rev(tab, [.87, 1.13, .99, 1.22][cycle]);
      assert.equal(Service.record().perfect, true);
    }
  }
  assert.equal(reasons.size, 20);
  assert.equal(Service.crew(), 4);
});

test('fresh saves earn one plug lesson, then individual systems and road events', () => {
  const tab = game();
  const {Trip, Pit, Service: S} = tab;
  const d = Trip.data;
  const first = JSON.stringify(S.state);
  assert.equal(S.tick(8 * 3600, true), 8 * 3600);
  Pit.open(2);
  assert.equal(JSON.stringify(S.state), first);
  assert.equal(S.openCount(), 0);
  Object.assign(d, {km: 11, explored: 11, passExplore: 0, cup: 1});
  assert.equal(S.openCount(), 1);
  S.tick(14);
  assert.equal(S.available(), false);
  S.tick(1);
  assert.equal(S.event(), null);
  assert.equal(S.state.event, null);
  Pit.open(0);
  assert.equal(S.record().lesson, true);
  Pit.change(1);
  Pit.open(3);
  assert.equal(S.state.selected, 0);
  for (const mode of ['pull', 'fit', 'push']) {
    assert.equal(S.task().mode, mode);
    assert.deepEqual([...S.targets()], [0]);
    drag(tab);
  }
  rev(tab, Pit.rpmTime() / 1000);
  assert.equal(S.state.kits, 1);
  assert.equal(S.state.levels[0], 1);
  d.cup = 2;
  for (const [i, km] of [20, 36, 58, 86].entries()) {
    d.km = d.explored = km;
    assert.equal(S.openCount(), i + 2);
    S.tick(S.state.next);
    assert.equal(S.available(S.roadOrder[i + 1]), true);
    assert.ok(S.event());
    Pit.open(S.roadOrder[i]);
    Pit.change(1);
    assert.equal(S.state.selected, S.roadOrder[i + 1]);
  }
});

const specials = [
  ['gauge', 8, 0, 2], ['pump', 12, 3, 2], ['seal', 19, 4, 1],
  ['wire', 28, 1, 2], ['brush', 43, 2, 3], ['belt', 60, 0, 3]
];

function benchOrder(id, seconds = 4000, completed = true, width = 320, height = 568) {
  const levels = completed ? [id === 5 ? 3 : 1, 1, 1, 1, 1] : [];
  const tab = game({width, height, data: {season: 1, full: true, explored: 86, tourTime: seconds, paused: true,
    repairs: {format: 2, levels, records: []}}});
  tab.Service.tick(900);
  tab.Pit.open(specials[id][2]);
  return tab;
}

test('special orders need drive time and previous work on the same part', () => {
  for (const [id, [mode, minutes]] of specials.entries()) {
    for (const [time, cleared] of [[minutes * 60 - 1, true], [7200, false]]) {
      const t = benchOrder(id, time, cleared);
      assert.notEqual(t.Service.task().mode, mode);
      // Reaching a milestone cannot replace an outstanding repair.
      t.Trip.data.tourTime += 7200;
      t.Service.tick(400);
      assert.notEqual(t.Service.task().mode, mode);
    }
    const t = benchOrder(id, minutes * 60);
    assert.equal(t.Service.task().mode, mode);
  }
});

function stroke(tab, input) {
  const {control, path: p} = tool(tab);
  const mode = tab.Service.task().mode;
  const dx = p.ex - p.x, dy = p.ey - p.y;
  if (input === 'touch') {
    // Deliberately pass the end of each tool track in one long swipe.
    const emit = pointer(tab, control);
    const x = p.x + 1.5 * dx, y = p.y + 1.5 * dy;
    emit('pointerdown', p.x, p.y);
    emit('pointermove', x, y);
    if (mode === 'pump') emit('pointermove', x, p.y);
    if (mode === 'seal') tab.wait(.6);
    emit('pointerup', x, mode === 'pump' ? p.y : y);
    return;
  }
  const pad = input === 'pad' && control.padGrab;
  const move = (dist, pos, neg) => {
    const key = dist > 0 ? pos : neg;
    const steps = Math.round(Math.abs(dist) / (16 * tab.Pit.layout().z));
    for (let i = 0; i < steps; i++) {
      if (pad) pad.move(key);
      else control.emit('keydown', {key: 'Arrow' + key});
    }
  };
  if (pad) assert.equal(pad.begin(), true);
  else control.emit('keydown', {key: ' '});
  move(dx, 'Right', 'Left');
  move(dy, 'Down', 'Up');
  if (mode === 'pump') move(-dy, 'Down', 'Up');
  if (mode === 'seal') tab.wait(.6);
  if (pad) pad.end(true);
  else control.emit('keyup', {key: ' '});
}

for (const [id, [mode, , slot, steps]] of specials.entries()) {
  test(mode + ' validates motion, restores mid-repair and pays double kits on each input', () => {
    for (const [input, width, height] of [['touch', 320, 568], ['pad', 1280, 720], ['keys', 568, 320]]) {
      let tab = benchOrder(id, 4000, true, width, height);
      const kits = tab.Service.state.kits;
      for (let i = 0; i < steps; i++) {
        const S = tab.Service;
        assert.equal(S.task().mode, mode);
        assert.deepEqual([...S.targets()], [i]);
        const before = JSON.stringify(S.record());
        for (const trial of ['tap', 'jitter', 'miss', 'cancel']) {
          drag(tab, trial);
          assert.equal(JSON.stringify(S.record()), before, trial);
        }
        // Pump needs a return stroke, patch needs sustained pressure.
        if (mode === 'pump' || mode === 'seal') {
          drag(tab);
          assert.equal(JSON.stringify(S.record()), before);
        }
        stroke(tab, input);
        assert.notEqual(JSON.stringify(S.record()), before, input);
        tab = tab.reload();
        tab.Pit.open(slot);
        assert.equal(tab.Service.record().bench, id + 1);
      }
      const {Service: S, Pit} = tab;
      assert.equal(S.task(), undefined);
      assert.equal(S.state.kits, kits);
      rev(tab, Pit.rpmTime() / 1000, input === 'keys');
      assert.equal(S.record().paid, true);
      assert.equal(S.test(true), false);
      assert.equal(S.state.kits, kits + 2);
      assert.equal(tab.reload().Service.state.kits, kits + 2);
    }
  });
}

test('older unfinished repairs keep progress without hidden damage before pit access', () => {
  const tab = game({data: {repairs: {format: 2, selected: 4, records: [
    null, {active: true, step: 2, wear: .9}
  ]}}});
  const {Service: S, Trip, Pit} = tab;
  assert.equal(S.tick(600), 600);
  assert.equal(S.pending(), 0);
  assert.equal(S.openCount(), 0);
  assert.equal(S.loss(), 0);
  assert.equal(S.recommend(), -1);
  assert.equal(S.health(1), 1);
  assert.equal(S.state.records[1].wear, .9);
  assert.equal(S.state.selected, 0);
  Object.assign(Trip.data, {km: 11, explored: 11, passExplore: 0, cup: 1});
  Pit.open(1);
  assert.equal(S.record().step, 2);
  assert.equal(S.pending(), 1);
  assert.equal(S.loss(), 7);
  assert.equal(S.openCount(), 2);
});

test('a first tour reaches all eleven orders through ordinary fault assignment', () => {
  // A 90 km/h cruise with an enthusiastic mechanic. Time spent repairing
  // is omitted here so this bounds the first possible appearances.
  const {Trip, Service: S} = game({data: {cup: 1, km: 11, explored: 11, passExplore: 0, tourTime: 440}});
  const seen = new Set();
  while (Trip.data.tourTime < 2 * 3600 && seen.size < 11) {
    if (Trip.data.km >= 20) Trip.data.cup = 2;
    const dt = S.state.next + .02;
    Trip.tick(dt, dt / 40);
    const slot = S.recommend();
    assert.ok(slot >= 0);
    S.select(slot);
    const job = S.job();
    if (S.record().bench) {
      assert.ok(seen.has(S.jobs[slot].name), job.name);
      assert.ok(Trip.data.tourTime >= job.minutes * 60, job.name);
    }
    seen.add(job.name);
    let moves = 0;
    while (S.task()) {
      assert.ok(++moves <= 12, job.name);
      assert.ok(S.act(S.targets()[0]), job.name);
    }
    assert.ok(S.test(), job.name);
  }
  assert.equal(seen.size, 11);
  assert.ok(S.crew() > 0);
});

test('one repair restores only its own wear and remaining training bonus at the current fuel and boost',()=>{
  for(const fuel of [0,7.2,48])for(const boost of [0,5])for(const total of [0,59,60,81]){
    const g=game({unlocked:true}),{Trip:t,Service:s}=g;
    s.tick(1200);s.state.legacy=total;
    Object.assign(t.data,{fuel,boost});
    const j=s.recommend();s.select(j);
    while(s.task())assert(s.act(s.targets()[0]));
    const before=t.rate(),quoted=s.gain(j);
    assert(quoted>0);assert(s.test());
    assert(Math.abs(t.rate()-before-quoted)<1e-7);
    assert.equal(s.gain(j),0);
    assert.equal(s.loss(),32);
    assert.equal(s.state.kits,1)
  }
});

test('blocked repair and kit spending preserve the order and payout through retry and reload',()=>{
  const g=game({unlocked:true}),{Trip:t,Service:s}=g,store=g.window.localStorage,write=store.setItem;
  s.tick(1200);s.select(0);
  while(s.task())assert(s.act(s.targets()[0]));
  const balances=()=>[t.rate(),s.gain(0),s.state.kits,t.data.wallet,t.data.bolts,s.record().paid];
  const before=balances(),block=()=>{throw Error('quota')};
  store.setItem=block;
  assert.equal(s.test(),false);assert.deepEqual(balances(),before);
  store.setItem=write;
  assert(s.test());assert(!s.test());assert.equal(s.state.kits,1);
  const part=s.suggested(),level=t.data.level[part];
  store.setItem=block;
  assert(!s.fit(part));assert.equal(s.state.kits,1);assert.equal(t.data.level[part],level);
  store.setItem=write;assert(s.fit(part));
  const back=g.reload();
  assert.equal(back.Service.state.kits,0);assert.equal(back.Trip.data.level[part],level+1);
  assert(!back.Service.test())
});

test('maintenance quote survives Boost expiry at every fuel level and agrees with the repaired car',()=>{
  for(const fuel of [0,7,48])for(const j of [0,1,2,3,4]){
    const g=game({unlocked:true}),{Trip:t,Service:s}=g;
    s.tick(1200);s.select(j);t.data.fuel=fuel;
    while(s.task())assert(s.act(s.targets()[0]));
    const before=t.rate(),normal=s.quote(j);
    assert(normal>0);
    t.data.boost=8;
    assert(Math.abs(s.quote(j)-normal)<1e-7);
    assert(s.test());t.data.boost=0;
    assert(Math.abs(t.rate()-before-normal)<1e-7)
  }
});
