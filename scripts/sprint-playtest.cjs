'use strict';
// Deterministic play policies against the production game. No injected CR,
// parts, unlocks, positions or event completions. No telemetry.
const assert = require('node:assert/strict');
const {game} = require('../tests/fixtures/game.cjs');

const hz = 20;
const trials = Number(process.env.SPRINT_TRIALS || 3);
assert(Number.isInteger(trials) && trials > 0 && trials <= 50);
const policies = {
  noSteering: {frames:8, lag:4, pedal:'gas', noise:0},
  learner:    {frames:10, lag:5, pedal:'gas', noise:.85},
  steady:     {frames:8, lag:4, pedal:'coast', noise:.6},
  precision:  {frames:6, lag:2, pedal:'pace', noise:.3},
  paced:      {frames:6, lag:2, pedal:'pace', noise:.3}
};

// The driver judges one visible point ahead, over- or underestimates its
// lateral position and sends a delayed left, right or release decision.
// Acceleration and steering are independent button holds.
function attempt(tab, i, paid, policy, seed=1) {
  const {Trip, Rally, Special, button} = tab;
  const {frames, lag, pedal, noise} = policies[policy];
  const click = label => button(label).emit('click');
  const bolts = Trip.data.bolts, fee = paid ? Rally.fee(i) : 0;
  tab.placeButtons();
  click('Rally');
  for (let j=0; j<i; j++) click('Next course');
  click(paid ? 'Enter Rally for '+fee+' bolt'+(fee===1?'':'s') : 'Free practice');
  const s = Rally.state;
  assert.equal(s.i, i);
  assert.equal(Trip.data.bolts, bolts-fee);
  if (paid) assert.equal(tab.saved().bolts, bolts-fee);
  const held = [null,null];
  function press(id, name) {
    if (held[id]===name) return;
    const event = {button:0, pointerId:id+1, clientX:0};
    if (held[id]) button(held[id]).emit('pointerup',event);
    if (name) button(name).emit('pointerdown',event);
    held[id]=name;
  }
  let frame=0, elapsed=0, wheel=null, foot=null;
  while (Rally.running()) {
    if (s.countdown<=0) {
      if (frame % frames === 0) {
        const d=s.distance, l=s.speed*.6;
        seed=(1664525*seed+1013904223)>>>0;
        const error=noise*(seed/2147483648-1);
        // On a precision run, aim for the painted half of the road.
        // Set up the approach 55 m out, then release after the split.
        const gate=s.gate+1,range=Rally.tracks[i].length*gate/3-d;
        const mark=policy==='precision' && gate<=2
          ? Special.side(i,gate)*1.02*Math.max(0,Math.min(1,(55-range)/24,(range+4)/13)) : 0;
        const aim=mark+Special.line(i,d+l)-Special.line(i,d)-Special.slope(i,d)*l-s.x-s.heading*l+error;
        wheel=policy==='noSteering'||Math.abs(aim)<.55 ? null : aim<0 ? 'Steer left' : 'Steer right';
        const curve=Math.abs(Special.slope(i,d+22)-Special.slope(i,d+4));
        foot=pedal==='gas'||pedal==='pace'&&curve<.17 ? 'Accelerate'
          : pedal==='pace'&&curve>.22&&s.speed>26 ? 'Brake' : null;
      }
      if (frame % frames === lag) {
        press(0,wheel);
        press(1,foot);
      }
      frame++;
    }
    tab.play(1/hz,hz);
    assert(++elapsed < 70*hz, 'Run failed to end');
  }
  const r = Rally.receipt;
  assert.equal(Trip.data.bolts, bolts-fee+r.bolts);
  assert.equal(tab.saved().bolts, Trip.data.bolts);
  assert.equal(r.time, Math.round(s.time*1000));
  return {course:Rally.tracks[i].name, policy, seconds:elapsed/hz, raceMs:r.time,
    win:r.win, stars:Rally.count(r.earned), marks:r.marks, hits:r.hits, remaining:r.remaining, fee, cr:r.cr, bolts:r.bolts, kits:r.kit};
}

// Unlock each track through a real practice finish. Additional practice
// runs must never create a second starter bolt or award official wins.
function driving() {
  let tab = game();
  const results = [];
  for (const [i,track] of tab.Rally.tracks.entries()) {
    assert(tab.Rally.unlocked(i));
    const first = attempt(tab,i,false,i>=3?'paced':'steady');
    assert(first.win && first.bolts===1);
    for (const policy of Object.keys(policies)) {
      const runs = [];
      for (let seed=1; seed<=(policy==='noSteering'?1:trials); seed++) {
        tab=tab.reload();
        const r=attempt(tab,i,false,policy,seed);
        assert.equal(r.cr+r.bolts+r.kits, 0);
        runs.push(r);
      }
      const wins=runs.filter(r=>r.win);
      if (policy==='noSteering'||policy==='steady'&&i>=3) assert.equal(wins.length, 0);
      if (policy==='paced'||policy==='precision') assert.equal(wins.length, trials);
      results.push({course:track.name, policy, attempts:runs.length, wins:wins.length,
        perfect:wins.filter(r=>r.stars===3).length,
        clean:wins.filter(r=>r.hits===0).length,
        meanHits:runs.reduce((n,r)=>n+r.hits,0)/runs.length,
        bestMs:wins.length ? Math.min(...wins.map(r=>r.raceMs)) : null});
    }
    tab=tab.reload();
    assert.equal(tab.Trip.data.rallyWins[i],0);
  }
  return results;
}

function totals({Trip:t,Service:s}) {
  const d=t.data;
  return {earned:Math.floor(d.earned),wallet:Math.floor(d.wallet),bolts:d.bolts,kits:s.state.kits,
    km:+d.km.toFixed(2),prints:t.gallery(),trips:d.trips,wearLoss:s.loss(),cups:d.cup,
    levels:[...d.level.slice(0,5)],rallyWins:[...d.rallyWins],stages:t.stages.count()};
}

// Run the same garage and service stops in two fresh saves. The check-in
// player lets the car drive whenever the active player enters Rally.
function career() {
  let driver=game(), idle=game(), elapsed=0;
  const log=[];
  function wait(seconds) {
    for (const tab of [driver,idle]) tab.play(seconds,hz);
    elapsed+=seconds;
  }
  function race(i,paid,policy) {
    const run=attempt(driver,i,paid,policy);
    idle.play(run.seconds,hz);
    elapsed+=run.seconds;
    log.push({...run,bank:driver.Trip.data.bolts});
    const result=totals(driver);
    driver=driver.reload();
    assert.deepEqual(totals(driver),result);
    return run;
  }
  function stop(action) {
    wait(3);
    for (const {Trip:t,Service:s} of [driver,idle]) action(t,s);
  }
  wait(45);
  stop(t=>assert(t.claim(0))); // pay for one attempt with a distance job
  assert.equal(driver.Trip.data.bolts,1);
  const loss=race(0,true,'noSteering');
  assert(!loss.win && !loss.cr && !loss.bolts);
  assert.equal(driver.Trip.data.bolts,0);
  stop(t=>t.buy(0));
  const retry=race(0,false,'steady');
  assert(retry.win && retry.bolts===1);
  stop(t=>t.buy(2));
  stop(t=>t.stages.choose(2)); // Pace Setter
  const pine=race(0,true,'steady');
  assert(pine.win && pine.cr && pine.kits===1);
  stop(t=>t.buy(4));
  assert.equal(driver.Trip.data.level[4],1);
  stop(t=>t.send(0));
  stop((t,s)=>s.select(s.recommend()));
  // About three seconds per tool movement. Accept an ordinary engine test.
  while (driver.Service.task() || idle.Service.task()) {
    stop((t,s)=>{if(s.task()) assert(s.act(s.targets()[0]))});
  }
  stop((t,s)=>assert(s.test(false)));
  stop((t,s)=>s.fit(0));
  const mesa=race(1,true,'paced');
  assert(mesa.win && mesa.cr);
  assert(driver.Trip.stages.ready());
  stop(t=>t.stages.claim());
  stop(t=>t.buy(1));
  assert.equal(driver.Trip.data.level[1],1);
  const frost=race(2,true,'paced');
  assert(frost.win && frost.cr);
  wait(90);
  stop(t=>t.collect());
  stop(t=>t.promote());
  const active=totals(driver), checkIn=totals(idle);
  assert.deepEqual(active.rallyWins,[1,1,1,0,0,0]);
  assert(active.earned>checkIn.earned && active.bolts>checkIn.bolts);
  return {seconds:+elapsed.toFixed(2),log,active,checkIn};
}
console.log(JSON.stringify({hz,trials,policies,driving:driving(),career:career()},null,2));
