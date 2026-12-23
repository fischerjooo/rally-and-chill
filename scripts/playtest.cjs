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
// PLAYTEST_SEASONS=8 also exercises the eight-cup endgame repeatedly.
const seasonsToPlay = Number(process.env.PLAYTEST_SEASONS || 3);
assert(Number.isInteger(seasonsToPlay) && seasonsToPlay >= 3 && seasonsToPlay <= 8);
const clock = seconds => [Math.floor(seconds / hour), Math.floor(seconds / 60) % 60, seconds % 60]
  .map(n => String(n).padStart(2, '0')).join(':');

// Each decision permits ONE successful action. Favor a dispatch relay and
// automatic postcards. Spend only spare bolts after reserving the next cup.
const skills = [2, 5, 8, 11, 1, 4, 7, 0, 3, 6, 9, 10];
function decide(tab, player, elapsed) {
  const {Trip:t, Service:s} = tab;
  const d = t.data;
  if (player.pit !== null) {
    if (s.task()) {
      assert(s.act(s.targets()[0]));
      return 'socket';
    }
    assert(s.test(false)); // complete, without the perfect timing bonus
    player.pit = null;
    return 'repair';
  }
  if (t.stages.ready() && t.stages.claim()) return 'stage';
  if (player.reset && t.canPrestige()) {
    assert(t.prestige());
    return 'reset';
  }
  if (d.season && t.legacy.train(0)) return 'perk';
  if (t.promote()) return 'cup';
  if (t.collect()) return 'collect';
  if (t.send(0)) return 'dispatch';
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
  if (player.cameraFirst && !d.level[2] && t.can(2) && t.buy(2)) return 'dashCam';
  if (t.spare()) {
    for (const i of skills) if (!d.tree[i] && t.train(i)) return 'train';
    for (const i of skills) if (t.train(i)) return 'train';
  }
  const reserve = d.cup < t.series.length ? t.targets()[3][2] : 0;
  if (d.bolts >= reserve + t.shopCost(0) && t.invest(0)) return 'invest';
  const kit = s.suggested();
  if (kit >= 0 && s.fit(kit)) return 'kit';
  const choices = t.upgrades.map((_, i) => i).filter(t.can).sort((a,b) => t.cost(a) - t.cost(b));
  if (choices.length && t.buy(choices[0])) return 'buy';
}

function snapshot({Trip:t,Service:s}) {
  const d = t.data;
  assert(Number.isFinite(d.wallet) && d.wallet >= 0 && d.wallet <= d.earned);
  assert(t.spare() >= 0 && t.rate() > 0 && s.loss() <= 40);
  return {
    earned:Math.floor(d.earned), wallet:Math.floor(d.wallet),
    km:+d.km.toFixed(1), cups:d.cup, prints:t.gallery(), trips:d.trips,
    wearLoss:s.loss(), model:d.model, resets:d.season,
    stages:t.stages.count(), medals:d.medals,
    routes:t.routeAt.filter(n => n <= d.earned).length,
    stations:t.musicAt.filter(n => n <= d.earned).length
  };
}

// Two three-minute sessions a day for three days. Leave the app for the
// rest of each 12-hour window. Use the same regular check-in policy, with
// no manual shots or pit work. Rebuild the game from storage each visit.
function commute(cameraFirst) {
  let tab = game();
  const visits = [], player = {active:false, reset:false, pit:null, cameraFirst};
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
  const player = {active:profile === 'active' || profile === 'legacy', reset:profile === 'legacy',
    pit:null, nextPit:15, nextPhoto:15};
  let tab = game(), t = tab.Trip;
  const milestones = {}, checkpoints = {}, actions = {}, seasons = [];
  let visits = 0, since = 0, lastProgress = 0, longestGap = 0;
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
        if (['buy','kit','repair','cup','train','job','collect','invest','stage','reset','perk'].includes(action)) {
          longestGap = Math.max(longestGap,sec-lastProgress);
          lastProgress = sec;
        }
        if (action === 'cup') milestones['cup'+t.data.cup] ??= clock(sec);
        if (action === 'reset') {
          const progress = snapshot(tab);
          tab = tab.reload();
          t = tab.Trip;
          assert.deepEqual(snapshot(tab), progress, 'New season changed on restart');
          assert.equal(t.data.season, seasons.length+1);
          assert.equal(t.data.model, Math.min(3, t.data.season));
          assert(!t.canPrestige(), 'Repeated prestige from the same cups');
          seasons.push({elapsed:clock(sec), duration:clock(sec-since), ...progress});
          since = sec;
        }
      }
    }
    if (!milestones.allStations && t.data.earned >= Math.max(...t.musicAt)) milestones.allStations = clock(sec);
    if (!milestones.allRoutes && t.data.earned >= Math.max(...t.routeAt)) milestones.allRoutes = clock(sec);
    if ([60,300,600,900,1800].includes(sec) || sec%hour === 0) checkpoints[clock(sec)] = snapshot(tab);
    if (seasons.length === seasonsToPlay) break;
  }
  const result = {decisionSlots:visits,actions,milestones,checkpoints};
  if (visits) result.longestProgressGap = clock(Math.max(longestGap, (player.reset ? since : limit) - lastProgress));
  if (player.reset) {
    assert.equal(seasons.length, seasonsToPlay, 'New Game+ progression stalled');
    result.seasons = seasons;
  } else result.afterEightHoursAway = away(tab, 8);
  return result;
}

const report = {hz, seasonsToPlay, active:simulate('active'), checkIn:simulate('checkIn'),
  unattended:simulate('unattended'), coldStartAway:away(game(),8),
  commute:commute(false), commuteCameraFirst:commute(true), legacy:simulate('legacy',2*hour*seasonsToPlay)};
assert.equal(report.unattended.decisionSlots, 0);
assert(report.unattended.afterEightHoursAway.gain > 0);
assert(report.coldStartAway.km > 0 && report.coldStartAway.prints === 0);
assert(report.active.checkpoints['01:00:00'].cups >= 3);
assert(report.checkIn.checkpoints['01:00:00'].cups >= 3);
assert(report.commuteCameraFirst.at(-1).departure.cups >= 1);
console.log(JSON.stringify(report, null, 2));
