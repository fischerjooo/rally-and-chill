'use strict';
// Deterministic balance probes, not predictions of player skill or retention.
// Simulate actual saves and drive time. Never inject credits, advance a
// milestone by hand or edit player state. The browser suite tests gestures.
const assert = require('node:assert/strict');
const {game} = require('../tests/fixtures/game.cjs');

const hour = 3600;
// One-second steps trade frame-level fidelity for a short CI run. A second
// run with PLAYTEST_HZ=10 checks sensitivity to scene and photo timing.
const hz = Number(process.env.PLAYTEST_HZ || 1);
assert(Number.isInteger(hz) && hz > 0 && hz <= 60);
// Optional laps after the campaign, for regression checks on endless play.
const seasonsToPlay = Number(process.env.PLAYTEST_SEASONS || 3);
assert(Number.isInteger(seasonsToPlay) && seasonsToPlay >= 3 && seasonsToPlay <= 8);
const clock = seconds => [Math.floor(seconds / hour), Math.floor(seconds / 60) % 60, seconds % 60]
  .map(n => String(n).padStart(2, '0')).join(':');

// Each decision permits ONE successful action. Favor a dispatch relay and
// automatic postcards. Spend only spare bolts after reserving the next cup.
const automation = [2, 5, 8, 11, 1, 4, 7, 0, 3, 6, 9, 10];
const power = [0, 3, 6, 9, 2, 5, 1, 4]; // no repeat trips or station changes

// Check the player can actually reach the high-stakes choices. One decision
// includes opening the relevant page. Confirmation takes its own slot.
function roadbook(tab,...labels) {
  tab.placeButtons();
  for (const label of ['Open quests',...labels]) tab.button(label).click();
}

function decide(tab, player, elapsed) {
  const {Trip:t, Service:s} = tab;
  const d = t.data;
  if (player.pit === null && t.fuelFactor()<1 && t.refuel()) return 'refuel';
  if (player.pit !== null) {
    if (s.task()) {
      assert(s.act(s.targets()[0]));
      return 'socket';
    }
    assert(s.test(false)); // complete, without the perfect timing bonus
    player.pit = null;
    return 'repair';
  }
  if (player.ascend && t.canPrestige()) {
    // Budget one decision for the reset preview, another for confirmation.
    if (!player.review) {
      roadbook(tab,'New Game+','Review New Game+');
      player.review = true;
      return 'review';
    }
    player.review = false;
    tab.button('Start New Game+').click();
    return 'reset';
  }
  if (t.career.stages() && t.stages.ready()) {
    const bolts = d.bolts, kits = s.state.kits;
    assert(t.stages.claim());
    assert.equal(d.bolts-bolts,d.season>=3?6:3,'Long Road stage reward');
    assert.equal(s.state.kits-kits,1);
    return 'stage';
  }
  if (t.career.has('tune') && d.medals) {
    for (const i of player.active ? [0,2,1] : [1,2,0]) {
      if (t.legacy.train(i)) return 'perk';
    }
  }
  if (t.eligible()) {
    const before = d.cup, finished = t.career.done();
    // Both routes must take a driver to the same finish screen.
    const goal = t.career.goal();
    if (player.passive && goal.id==='cup') roadbook(tab,goal.action);
    else roadbook(tab,'Milestones','Buy cup');
    assert.equal(d.cup,before+1);
    if(!finished&&t.career.done())tab.button('View seasons');
    tab.button('Back to drive').click();
    return 'cup';
  }
  if (t.collect()) return 'collect';
  // The lightest schedule leaves the Alpine crew completely unsupervised.
  if ((!player.passive || d.season<2) && t.send(0)) return 'dispatch';
  if (player.active && elapsed >= player.nextPit && s.pending()) {
    player.pit = s.recommend();
    s.select(player.pit);
    player.nextPit = elapsed + 120;
    return 'pit';
  }
  if (player.active && elapsed >= player.nextPhoto && t.snap()) {
    player.nextPhoto = elapsed + 15;
    return 'photo';
  }
  if (t.boost()) return 'boost';
  for (let i=0; i<3; i++) if (t.claim(i)) return 'job';
  if (player.cameraFirst && !t.autoPeriod() && t.can(2) && t.buy(2)) return 'dashCam';
  if (t.spare() && t.career.tab(1)) {
    const skills = player.passive ? power : automation;
    for (const i of skills) if (!d.tree[i] && t.train(i)) return 'train';
    for (const i of skills) if (t.train(i)) return 'train';
  }
  const reserve = d.cup < t.series.length ? t.targets()[3][2] : 0;
  if (t.career.has('shop') && d.bolts >= reserve + t.shopCost(0) && t.invest(0)) return 'invest';
  const kit = t.career.has('pit') ? s.suggested() : -1;
  if (kit >= 0 && s.fit(kit)) return 'kit';
  const choices = t.upgrades.map((_, i) => i).filter(t.can).sort((a,b) => t.cost(a) - t.cost(b));
  if (choices.length && t.buy(choices[0])) return 'buy';
}

// The default drive and station count from the start. Extra choices need
// both their price and the same career milestone as in the menus.
const routeCount = t => t.routeAt.filter((_,i) => t.career.scene(i)).length;
const stationCount = t => t.musicAt.filter((_,i) => t.career.station(i)).length;

function snapshot({Trip:t,Service:s}) {
  const d = t.data;
  assert(Number.isFinite(d.wallet) && d.wallet >= 0 && d.wallet <= d.earned);
  assert(t.spare() >= 0 && t.rate() > 0 && s.loss() <= 40);
  return {
    earned:Math.floor(d.earned), wallet:Math.floor(d.wallet),
    km:+d.km.toFixed(1), cups:d.cup, prints:t.gallery(), trips:d.trips,
    fuel:+d.fuel.toFixed(2), cruise:t.cruiseSpeed(), wearLoss:s.loss(), model:d.model, resets:d.season,
    stages:t.stages.count(), medals:d.medals, bolts:d.bolts,
    perks:[...d.perks], auto:t.autoPeriod(), shortcutProgress:d.cut,
    routes:routeCount(t),
    stations:stationCount(t)
  };
}

// Two three-minute sessions a day for three days. Leave the app for the
// rest of each 12-hour window. Use the same regular check-in policy, with
// no manual shots or pit work. Rebuild the game from storage each visit.
function commute(cameraFirst) {
  let tab = game();
  const visits = [], player = {active:false, pit:null, cameraFirst};
  for (let visit=1; visit<=6; visit++) {
    if (visit > 1) tab = tab.reload(12*hour-180);
    const arrival = snapshot(tab);
    for (let sec=1; sec<=180; sec++) {
      tab.play(1,hz);
      if (sec%3 === 0 && sec<=45) decide(tab, player, sec);
    }
    tab.Trip.save();
    visits.push({visit, arrival, departure:snapshot(tab)});
  }
  return visits;
}

function away(tab, hours) {
  tab.Trip.save();
  const next = tab.reload(hours * hour);
  const gain = Math.floor(next.Trip.data.wallet - tab.Trip.data.wallet);
  const restored = next.reload();
  assert.equal(restored.Trip.data.wallet, next.Trip.data.wallet, 'Duplicate return payout');
  return {gain, ...snapshot(next)};
}

function simulate(profile, limit=hour) {
  const player = {active:profile === 'active',
    pit:null, nextPit:15, nextPhoto:15};
  const tab = game(), t = tab.Trip;
  const milestones = {}, checkpoints = {}, actions = {}, unlocks = {};
  const lessons = ['garage',...t.career.roads.map(([key]) => key),'ascend'];
  let visits = 0, lastProgress = 0, longestGap = 0;
  for (let sec=1; sec<=limit; sec++) {
    tab.play(1, hz);
    // Occasional players visit in the final 45s of each 5min drive.
    if (sec%3 === 0 && (player.active || profile === 'checkIn' && sec%300 >= 255)) {
      visits++;
      const action = decide(tab, player, sec);
      if (action) {
        actions[action] = (actions[action] || 0) + 1;
        milestones[action] ??= clock(sec);
        // Progress gap counts completed milestones, not input frequency.
        if (['buy','kit','repair','cup','train','job','collect','invest','stage'].includes(action)) {
          longestGap = Math.max(longestGap,sec-lastProgress);
          lastProgress = sec;
        }
        if (action === 'cup') milestones['cup'+t.data.cup] ??= clock(sec);
      }
    }
    for (const key of lessons) {
      if (!unlocks[key] && t.career.has(key)) unlocks[key] = clock(sec);
    }
    if (!milestones.allStations && stationCount(t) === t.stations.length) milestones.allStations = clock(sec);
    if (!milestones.allRoutes && routeCount(t) === t.routeAt.length) milestones.allRoutes = clock(sec);
    if ([10,30,60,300,600,900,1800].includes(sec) || sec%hour === 0) checkpoints[clock(sec)] = snapshot(tab);
  }
  return {decisionSlots:visits,actions,milestones,unlocks,checkpoints,
    longestProgressGap:clock(Math.max(longestGap,limit-lastProgress)),afterEightHoursAway:away(tab,8)};
}

// Hours relative to the first morning drive. Visits can be separated by a
// full night. Only actual foreground seconds use the simulation tick loop.
// Closing and reopening the game exercises the real away cap and income.
function career({hours,duration,interval,active=false,passive=false}, resets=3) {
  const player = {active,passive,pit:null,nextPit:15,nextPhoto:15,cameraFirst:true};
  const visits = [], cups = [], seasons = [], actions = {};
  let tab = game(), elapsed = 0, screen = 0, finish = null;
  const report = () => ({hours,duration,interval,actions,visits,cups,seasons,finish});
  const dayLimit = 5+2*(resets-3);
  for (let day=0; day<dayLimit; day++) {
    for (const h of hours) {
      const arrival = (day*24+h)*hour;
      if (arrival) {
        player.review = false;
        tab = tab.reload(arrival-elapsed);
        const returned = snapshot(tab);
        tab = tab.reload();
        assert.deepEqual(snapshot(tab), returned, 'Double payment on return');
      }
      elapsed = arrival;
      const visit = {arrival:clock(elapsed),actions:0};
      visits.push(visit);
      for (let second=1; second<=duration; second++) {
        tab.play(1,hz);
        elapsed++;
        screen++;
        if (second%interval) continue;
        const t = tab.Trip, d = t.data;
        // First complete the campaign. Extra laps require the optional flag.
        player.ascend = d.season < 3 || (finish && d.season < resets);
        const action = decide(tab, player, elapsed);
        if (!action) continue;
        visit.actions++;
        actions[action] = (actions[action]||0)+1;
        if (action === 'reset') {
          assert.equal(d.season,seasons.length+1);
          assert.equal(d.model,Math.min(4,d.season));
          assert(!t.canPrestige(),'Repeated retirement');
          assert(d.level.every(x=>x===0) && d.tree.every(x=>x===0) && d.wallet===0);
          assert.equal(d.trips+d.crate+d.cup+d.bolts,0,'Season resources carried over');
          assert.equal(t.autoPeriod(),0,'Career camera unlocked before postcards');assert.equal(t.gallery(),0);assert(!t.career.has('crew'));
          const progress = snapshot(tab);
          tab = tab.reload();
          assert.deepEqual(snapshot(tab),progress,'Career changed on restart');
          seasons.push({at:clock(elapsed),screen:clock(screen),...progress});
        }
        if (action === 'cup') {
          if(d.newRun&&d.cup===2)assert.equal(t.autoPeriod(),d.level[2]?28-4*d.level[2]:28,'Missing career camera after postcards');
          cups.push({at:clock(elapsed),season:d.season+1,cup:d.cup,km:+d.km.toFixed(1),prints:t.gallery()});
          if (passive && d.season>=2 && d.cup>=2) {
            assert.equal(d.run,-1);
            assert(d.trips>0,'Automatic recon failed to qualify a cup');
          }
          if (!finish && t.career.done()) {
            assert.equal(d.season,3);
            assert.equal(d.cup,8);
            assert.equal(cups.length,3+4+5+8,'Unexpected path to Legend');
            assert(d.finishTime>0 && d.finishTime<=elapsed+1,'Invalid credited finish time');
            finish = {at:clock(elapsed),seconds:elapsed,screen:clock(screen),visits:visits.length,
              credited:clock(Math.floor(d.finishTime)),...snapshot(tab)};
            tab = tab.reload();
            assert(tab.Trip.career.done(),'Missing finish on reload');
            assert.equal(tab.Trip.data.finishTime,d.finishTime,'Changed time on reload');
            if (resets===3) return report();
          }
        }
        if (finish && action==='reset' && d.season===resets) {
          assert(tab.Trip.career.done(),'Missing finish in endless play');
          return report();
        }
      }
      tab.Trip.save();
      visit.departure = snapshot(tab);
    }
  }
  return report();
}

// Other probes can reuse these policies without running the entire suite.
if(require.main !== module){module.exports={decide,snapshot};return}

const report = {hz, seasonsToPlay, active:simulate('active'), checkIn:simulate('checkIn',75*60),
  unattended:simulate('unattended'), coldStartAway:away(game(),8),
  commute:commute(false), commuteCameraFirst:commute(true),
  careers:{
    active:career({hours:[0,4,8,12,16],duration:420,interval:3,active:true},seasonsToPlay),
    relaxed:career({hours:[0,6,12],duration:300,interval:5}),
    passive:career({hours:[0,7,15],duration:240,interval:6,passive:true}),
    twiceDaily:career({hours:[0,12],duration:240,interval:6,passive:true})
  }};
assert.equal(report.unattended.decisionSlots,0);
// Leaving a new save on the road must not skip the first engine lesson.
assert.deepEqual(Object.keys(report.unattended.unlocks),['garage']);
for (const state of [report.coldStartAway,report.unattended.afterEightHoursAway]) {
  assert.equal(state.routes,1);
  assert.equal(state.stations,1);
  assert.equal(state.wearLoss,0);
}
for (const run of [report.active,report.checkIn]) {
  const {unlocks:u,milestones:m} = run;
  assert(u.jobs >= m.buy && u.camera >= m.job);
  assert(u.photo >= m.cup1 && u.pit > u.crew);
  assert(u.rally >= m.cup2 && u.stages > u.rally);
  assert(m.allStations > u.radio && m.allRoutes > u.map);
}
assert(report.active.unlocks.rally >= '00:12:00');
assert(report.active.milestones.allRoutes >= '00:48:00');
assert(report.checkIn.milestones.allRoutes < '01:15:00');
assert(report.unattended.afterEightHoursAway.gain>0);
assert(report.coldStartAway.km>0 && report.coldStartAway.prints===0);
assert(report.active.checkpoints['01:00:00'].cups>=3);
assert(report.checkIn.checkpoints['01:00:00'].cups>=3);
assert(report.commuteCameraFirst.at(-1).departure.cups>=1);
for (const [name,run] of Object.entries(report.careers)) {
  assert(run.finish,name+' stalled at '+JSON.stringify(run.visits.at(-1)));
  assert.equal(run.seasons.length,name==='active'?seasonsToPlay:3);
  assert(run.actions.train && run.actions.perk,'Missing skill or permanent upgrade in '+name);
  if (name!=='active') assert(!run.actions.photo && !run.actions.repair);
  // Twice daily is the stress case. It must still be completable, even
  // though the long gaps can exceed the overnight income cap.
  if (name!=='twiceDaily') {
    const {seconds,at} = run.finish;
    assert(seconds>=24*hour && seconds<=72*hour,name+' outside 24–72 h window at '+at);
  }
}
console.log(JSON.stringify(report,null,2));
