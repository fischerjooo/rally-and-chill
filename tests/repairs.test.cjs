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
    const tab = game();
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
    const tab = game({width, height});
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
  const tab = game();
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
  const tab = game({width: 844, height: 390});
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
  const tab = game({width: 568, height: 320});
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
  const tab = game();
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
  const tab = game({width: 1280, height: 720});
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
