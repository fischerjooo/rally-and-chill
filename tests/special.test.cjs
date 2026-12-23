'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../dist/special.js'), 'utf8');
const {tracks, create, line, slope, step} = vm.runInNewContext(source + '\nSpecial');

// A test driver can only look down the road and tap the steering buttons.
// Sample a point just over half a second ahead and estimate where the car
// will be when it gets there. Delay commands to approximate reaction time.
function attempt(i, {interval = 18, lag = 0, mode = 'cruise', grip = 0} = {}) {
  const s = create(i), track = tracks[i];
  s.grip = grip;
  let next, keys = [0, false, false];
  for (let frame = 0; frame < (track.limit+1)*60; frame++) {
    const d = s.distance;
    if (frame % interval === 0) {
      const ahead = s.speed * .55;
      const error = line(i, d+ahead) - line(i, d) - slope(i, d)*ahead - s.x - s.heading*ahead;
      const side = Math.abs(error) > .55 ? Math.sign(error) : 0;
      const bend = Math.abs(slope(i, d+22) - slope(i, d+4));
      if (mode === 'coast') next = [0, false, false];
      if (mode === 'gasOnly') next = [0, false, true];
      if (mode === 'lock') next = [1, false, true];
      if (mode === 'cruise') next = [side, false, false];
      if (mode === 'push') next = [side, false, true];
      if (mode === 'pace') next = [side, bend > .22 && s.speed > 26, bend < .17];
    }
    if (frame % interval === lag) keys = next;
    step(s, 1/60, ...keys);
    assert.ok(Math.abs(s.x) <= 2.45);
    if (s.distance === track.length || s.time === track.limit) return s;
  }
  assert.fail('stage did not terminate');
}

test('the drawn line and the tangent used by tyres agree at every bend and both approaches', () => {
  for (const [i, track] of tracks.entries()) {
    assert.equal(line(i, -150), line(i, 0));
    assert.equal(line(i, track.length), line(i, track.length+150));
    for (let d = 0; d <= track.length; d++) {
      const derivative = (line(i,d+.001)-line(i,d-.001))/.002;
      assert.ok(Math.abs(derivative-slope(i,d)) < 1e-8);
      assert.ok(Math.abs(derivative) < .45);
    }
  }
});

test('each rally requires steering, even with full tyres and the accelerator pinned', () => {
  for (const [i, track] of tracks.entries()) {
    for (const mode of ['coast', 'gasOnly', 'lock']) {
      const s = attempt(i, {mode, grip:1});
      assert.equal(s.time, track.limit);
      assert.ok(s.distance < track.length && s.hits > 0);
      const stopped = {...s};
      step(s, .1, -1, false, true);
      assert.deepEqual({...s}, stopped);
    }
  }
});

test('all three courses can be finished cleanly using taps and default throttle', () => {
  for (const [i, track] of tracks.entries()) {
    const s = attempt(i);
    assert.equal(s.distance, track.length);
    assert.equal(s.hits, 0);
    assert.ok(s.time > 45 && s.time < track.limit);
    const stopped = {...s};
    step(s, .1, -1, false, true);
    assert.deepEqual({...s}, stopped);
  }
});

test('lifting and braking before the ice bends beat flat out steering with delayed inputs', () => {
  // Decisions every 400 ms take 250 ms to reach the car.
  const delayed = {interval:24, lag:15};
  const beginner = attempt(0, {...delayed, mode:'push'});
  assert.equal(beginner.distance, tracks[0].length);
  assert.ok(beginner.hits > 0 && beginner.time < tracks[0].limit);
  const push = attempt(2, {...delayed, mode:'push'});
  const pace = attempt(2, {...delayed, mode:'pace'});
  assert.ok(pace.hits < push.hits);
  assert.equal(pace.distance, tracks[2].length);
  assert.ok(pace.time < push.time);
});

test('an excursion costs one second once, with less speed loss on upgraded tyres', () => {
  const stock = create(0), tuned = create(0);
  tuned.grip = 1;
  for (const s of [stock, tuned]) {
    step(s, .12, 1);
    assert.ok(s.input > 0 && s.input < 1 && s.x > 0);
    for (let k=0; k<20; k++) step(s, .1, 1);
    assert.equal(s.hits, 1);
    assert.equal(s.penalty, 1);
    assert.ok(Math.abs(s.time-3.12) < 1e-8);
    assert.equal(s.off, true);
  }
  assert.ok(tuned.speed > stock.speed);
  for (let k=0; k<30 && stock.off; k++) step(stock, .1, -1);
  assert.equal(stock.off, false);
  assert.ok(Math.abs(stock.x) < 1.96);
});

test('a slower display yields the same steering response and released offset', () => {
  for (const hz of [10, 20, 30, 60]) {
    const slow = create(0), fast = create(0);
    for (const [s, rate] of [[slow,hz],[fast,120]]) {
      for (let j=0; j<rate; j++) step(s, 1/rate, j < rate*.2 ? .72 : 0);
    }
    for (const key of ['distance', 'x', 'speed', 'heading', 'input']) {
      assert.ok(Math.abs(slow[key]-fast[key]) < 1e-8);
    }
    assert.ok(slow.x > .25 && slow.input < .001);
  }
});
