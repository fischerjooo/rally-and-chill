/* Rally Rama • ten recordings interleaved with eight original station tracks. */
(() => {
  'use strict';
  const stations = [
    { bpm: 76 },
    { bpm: 62, play: pine, send: .30, feedback: .42, warmth: 880 },
    { bpm: 80, play: dune, send: .21, feedback: .27, warmth: 1220 },
    { bpm: 86 },
    { bpm: 72 },
    { bpm: 84, play: blueJazz, send: .11, feedback: .18, warmth: 1200 },
    { bpm: 82, play: seaGlass, send: .18, feedback: .26, warmth: 970 },
    { bpm: 66 },
    { bpm: 90 },
    { bpm: 60 }
  ];
  let selected = 0, active = -1, beat, tick, mix;
  let house = true, program;
  const retiring = [];
  let ctx, output, bus, echo, padBus, road, motor, rumble, filter, samples, waves;
  // Keep the listener's choice separate from the browser's playback state.
  // Wait for the saved station, mix and pause state before starting audio.
  let enabled = true, paused = true, suspendTimer, scheduler;
  let speed = 92, tunnel = 0, lastDrive = -1, step = 0, when = 0;
  const tau = Math.PI * 2;
  const pitch = midi => 440 * 2 ** ((midi - 69) / 12);
  const jitter = amount => (Math.random() * 2 - 1) * amount;
  function gain(level, to) {
    const n = ctx.createGain();
    n.gain.value = level;
    if (to) n.connect(to);
    return n;
  }
  function lowpass(hz, to) {
    const n = ctx.createBiquadFilter();
    n.type = 'lowpass';
    n.frequency.value = hz;
    n.Q.value = -0.5;
    n.connect(to);
    return n;
  }
  function pan(x, to) {
    if (!ctx.createStereoPanner) return to;
    const n = ctx.createStereoPanner();
    n.pan.value = x;
    n.connect(to);
    return n;
  }
  function sample(length, fn) {
    const sr = 24000;
    const b = ctx.createBuffer(1, Math.ceil(length * sr), sr);
    const data = b.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = fn(i / sr);
    return b;
  }
  function drumKit() {
    let last = 0, lo = 0;
    const kick = sample(.55, t => Math.sin(tau * (48 * t + 2.45 * (1 - Math.exp(-45 * t)))) *
      Math.min(1, t * 280) * Math.exp(-10.6 * t));
    const snare = sample(.35, t => {
      const noise = jitter(1);
      lo += .55 * (noise - lo);
      const hiss = lo - last;
      last += .13 * hiss;
      return Math.min(t * 500, 1) * (hiss * Math.exp(-18 * t) + .27 *
        Math.sin(tau * (174 * t + .26 * (1 - Math.exp(-50 * t)))) * Math.exp(-31 * t));
    });
    const hat = sample(.21, t => {
      const noise = jitter(1);
      const high = noise - last;
      last = noise;
      return high * Math.min(1, t * 300) * Math.exp(-39 * t);
    });
    const clay = sample(.4, t => {
      const phase = tau * (146 * t + .8 * (1 - Math.exp(-63 * t)));
      return Math.min(t * 420, 1) * (Math.sin(phase) * Math.exp(-17 * t)
        + .38 * Math.sin(phase * 2.71) * Math.exp(-38 * t) + jitter(.17) * Math.exp(-55 * t));
    });
    const brush = sample(.44, t => {
      const n = jitter(1);
      lo += .44 * (n - lo);
      last += .22 * (lo - last);
      return (lo - last) * Math.min(1, t * 42) * Math.exp(-11 * t);
    });
    const rim = sample(.14, t =>
      (Math.sin(tau * 530 * t) + .36 * Math.sin(tau * 934 * t) + jitter(.41)) *
      Math.min(1, t * 850) * Math.exp(-65 * t));
    const surf = sample(3.2, t => {
      lo += .063 * (jitter(1) - lo);
      last += .011 * (lo - last);
      return (lo - last) * Math.sin(Math.PI * t / 3.2) ** 2;
    });
    return {kick, snare, hat, clay, brush, rim, surf};
  }
  // Short, transposed one-shots like the sample banks on a 1990s sequencer.
  // Bake the envelopes, pitch sweeps and overtones once at 24 kHz. No files
  // are streamed and switching songs does not make another bank.
  function rallyKit() {
    const { exp, sin, tanh, min, max, abs, round } = Math;
    const bank = {};
    let noise = 2037, previous = 0, dark = 0;
    const random = () => {
      noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0;
      return noise / 2147483648 - 1;
    };
    const filtered = (low, high) => {
      previous += low * (random() - previous);
      dark += high * (previous - dark);
      return previous - dark;
    };
    // Two-pitch kick, with a tiny noisy beater and a 50 Hz tail.
    bank.floor = sample(.50, t => {
      const ph = tau * (49.5*t + 1.94*(1-exp(-42*t)) + .29*(1-exp(-280*t)));
      const sub = sin(ph) * exp(-9*t) + .21*sin(2*ph)*exp(-17*t);
      return min(1,t*1200) * tanh(1.71*sub + .46*random()*exp(-365*t)) * min(1, (.5-t)*23);
    });
    bank.hand = sample(.36, t => {
      const on = t < .032 ? .84 * exp(-272 * (t % .0107)) : 0;
      const ring = .19 * sin(tau * (193*t + .39*(1-exp(-95*t)))) * exp(-22*t);
      return min(1,t*1500) * (ring + filtered(.71,.27) * (on+.78*exp(-19*max(0,t-.031))));
    });
    bank.sizzle = sample(.4, t => {
      const metal = [3266,4519,4974,5231,6226,7718].reduce((n,f) => n+(sin(t*tau*f)>0?1:-1),0);
      return (.069*metal+.89*filtered(.95,.57)) * min(1,t*1260)*exp(-13*t) * min(1,(.4-t)*26);
    });
    bank.shaker = sample(.117, t => filtered(.94,.48) * min(1,t*92) * exp(-38*t));
    bank.takeoff = sample(1.8, t => filtered(.86,.43) * sin(Math.PI*t/1.8)**3);
    bank.crash = sample(1.7,t => filtered(.98,.44) * min(1,t*300) * exp(-3.75*t));
    // Bright attack on two slightly mistuned piano strings. The higher
    // partials decay first, leaving the mellow note below the transients.
    const C = pitch(60);
    bank.ivory = sample(1.7, t => {
      const p = tau*C*t;
      const hammer = .13*filtered(.97,.3)*exp(-116*t);
      const body = (.5*sin(p)+.33*sin(p*.9974)+.43*sin(p*2.002)+.22*sin(p*3.007))*exp(-2.78*t);
      const air = (.42*sin(p*4.006)+.18*sin(p*5.012)+.23*sin(p*6.02)+.095*sin(p*8.026))*exp(-10*t);
      return round(4096*min(1,t*280,(1.7-t)*30) * tanh(body + air + hammer))/4096;
    });
    bank.tine = sample(1.9, t => {
      const p = tau*C*t;
      return min(1,t*140,(1.9-t)*26)*exp(-2.14*t) *
        (.65*sin(p + sin(3*p)*.68*exp(-9*t)) + .33*sin(1.003*p) + .17*sin(2*p)*exp(-7*t));
    });
    bank.organ = sample(1.27,t => {
      const p = tau*C*t;
      return min(1,t*330,(1.27-t)*23) * exp(-1.26*t) *
        tanh(.86*sin(p)+.26*sin(2*p)+.47*sin(3*p)+.28*sin(4*p)+.13*sin(6*p)*exp(-17*t));
    });
    bank.brass = sample(1.6,t => {
      const p = tau*C*(t-.0007*(1-exp(-82*t)));
      const edge = .22+.66*exp(-11*t);
      return min(1,t*83,(1.6-t)*28)*exp(-1.95*t)*tanh(
        .5*(sin(.995*p)+sin(1.005*p))+(sin(2*p)*.68+sin(3*p)*.38+sin(4.012*p)*.22+sin(5*p)*.14)*edge);
    });
    bank.prism = sample(2,t => {
      const p = tau*C*t;
      const shimmer = .52*sin(p*2.003)*exp(-5*t);
      return min(1,t*128,(2-t)*15)*exp(-1.61*t) *
        (.65*sin(p+shimmer)+.29*sin(1.004*p)+.16*sin(p*2)+.18*sin(p*3.005)*exp(-7*t));
    });
    return bank;
  }

  function keyHit(patch, note, at, duration, level, x = 0, cents = 0) {
    const src = ctx.createBufferSource();
    src.buffer = samples[patch];
    src.playbackRate.value = 2 ** ((note - 60 + cents/100) / 12);
    const gate = gain(0, x ? pan(x, bus) : bus);
    gate.gain.setValueAtTime(level, at);
    gate.gain.setValueAtTime(level, at + duration);
    const tail = patch === 'prism' || patch === 'tine' ? .19 : .072;
    gate.gain.exponentialRampToValueAtTime(.00001, at + duration + tail);
    gate.connect(echo);
    src.connect(gate);
    src.start(at);
    src.stop(at + duration + tail + .01);
  }

  function drum(name, time, level, rate = 1, position = 0) {
    const s = ctx.createBufferSource();
    s.buffer = samples[name];
    s.playbackRate.value = rate;
    s.connect(gain(level, position ? pan(position, bus) : bus));
    s.start(time);
  }
  // Attack, release and sustain level for the extra solo instruments.
  const shape = {
    sub: [.006, .054, .69], round: [.009, .069, .66], growl: [.007, .071, .7],
    air: [.021, .137, .57], strings: [.154, .46, .71],
    piano: [.012, 1.24, .085], lute: [.007, .38, .11],
    flute: [.126, .62, .68], glass: [.025, .49, .15],
    upright: [.015, .18, .24], rhodes: [.012, .48, .23], reed: [.093, .32, .61],
    vibes: [.006, .85, .26], nylon: [.01, .35, .1], marimba: [.01, .31, .06],
    tape: [.042, .85, .29], velvet: [.25, .66, .6], muted: [.007, .112, .09],
    polysynth: [.038, .27, .33], harp: [.012, 1.1, .14], chime: [.035, 1.8, .21]
  };
  function voice(kind, note, time, length, volume, x = 0, detune = 0) {
    const pad = kind === 'pad' || kind === 'strings';
    const bass = kind === 'bass' || kind === 'sub' || kind === 'round' || kind === 'growl';
    const att = shape[kind]?.[0] ?? (pad ? .41 : bass ? .019 : kind === 'lead' ? .054 : .009);
    const rel = shape[kind]?.[1] ?? (pad ? 1.17 : bass ? .095 : .59);
    const sustain = shape[kind]?.[2] ?? (pad || bass ? .68 : .19);
    const dest = pad ? padBus : bus;
    const env = gain(0, x ? pan(x, dest) : dest);
    if (!bass && !pad && kind !== 'upright') env.connect(echo);
    const a = env.gain;
    a.setValueAtTime(0, time);
    a.linearRampToValueAtTime(volume, time + att);
    a.exponentialRampToValueAtTime(volume * sustain, time + length);
    a.exponentialRampToValueAtTime(.00001, time + length + rel);
    const osc = ctx.createOscillator();
    osc.setPeriodicWave(waves[kind]);
    osc.frequency.value = pitch(note);
    osc.detune.value = detune;
    if (kind === 'tape' || kind === 'velvet') {
      // Drift of the same capstan for all voices in the chord.
      for (let k = 0; k < length + rel; k += .175) {
        const t = time + k;
        const cents = detune + 6 * Math.sin(2.6 * t) + 2.4 * Math.sin(6.9 * t);
        if (!k) osc.detune.setValueAtTime(cents, time);
        else osc.detune.linearRampToValueAtTime(cents, t);
      }
    } else if (kind === 'reed' || kind === 'flute') {
      osc.detune.setValueAtTime(detune - 14, time);
      osc.detune.linearRampToValueAtTime(detune, time + att);
      for (let k = 1; att + k * .11 < length; k++)
        osc.detune.linearRampToValueAtTime(detune + (k % 2 ? 5 : -5), time + att + k * .11);
    }
    osc.connect(env);
    osc.start(time);
    osc.stop(time + length + rel + .01);
  }
  // Pine Echo • slow 6/8 felt piano. A low open fifth and a distant upper line.
  const forestChords = [
    [41,48,57,60,64,67], [48,55,59,62,64,67], [45,52,55,60,64,69],
    [43,50,57,59,62,67], [38,45,53,57,60,64], [40,47,55,59,62,67]
  ];
  function pine(i, time) {
    const bar = Math.floor(i / 12), sub = i % 12;
    const c = forestChords['0123043125104301'[bar % 16]];
    const rest = bar % 8 === 7;
    if (!sub) {
      voice('piano', c[0], time, beat * 3.2, .099, -.25);
      for (let k = 1; k < 5; k++) {
        const x = k % 2 ? .56 : -.56;
        voice('pad', c[k], time + .055 * k, beat * 2.7, .028, x, x * 7);
        voice('pad', c[k], time + .03 * k, beat * 2.9, .022, -x, -x * 7);
      }
    }
    const pattern = ['-1-2--4-3---','--1-3-5--4--','-1--2--4--3-','--1---3-----'];
    const key = pattern[(bar + Math.floor(bar / 8)) % 4][sub];
    if (key !== '-' && (!rest || sub < 5))
      voice('piano', c[key], time + jitter(.013), beat * 2.2, .078 + jitter(.011), key * .13 - .34);
    if ((sub === 0 || (sub === 7 && bar % 3 === 0)) && !rest) {
      const tone = c[sub === 7 ? 3 : 4 - (bar % 3)] + 12;
      voice('piano', tone, time + .025, beat * 2.25, .048, .33, -1.5);
      voice('piano', tone, time + .033, beat * 1.88, .024, -.36, 2.5);
    }
    if (bar % 4 === 1 && (sub === 4 || sub === 9))
      voice('flute', c[sub === 4 ? 4 : 3] + 12, time, beat * .97, .024, -.52);
  }

  // Dune Wave • hand percussion, doubled plucked strings and a modal flute.
  const sandChords = [
    [38,50,57,62,65,69], [36,48,55,60,64,67], [34,46,53,58,62,65],
    [33,45,52,57,61,64], [43,50,55,58,62,65]
  ];
  const duneLines = [
    [[0,69,5],[6,70,2],[9,69,3],[12,65,4]],
    [[2,67,4],[8,64,6]], [[3,62,4],[8,65,3],[11,64,2],[13,62,3]],
    [[0,61,6],[9,64,4]], [[1,67,5],[8,70,3],[11,69,4]]
  ];
  function dune(i, time) {
    const bar = Math.floor(i / 16), sub = i % 16;
    const key = '0104202301214033'[bar % 16], c = sandChords[key];
    const t = time + (sub % 2 ? .013 : 0) + jitter(.004);
    const spare = bar % 16 > 12;
    if (!sub) {
      for (let j = 1; j <= 4; j++)
        voice('pad', c[j], t, beat * 3.6, .025, j % 2 ? .52 : -.52, jitter(5));
      voice('bass', c[0], t, 1.26 * beat, .117);
    }
    if (sub === 6 || sub === 10)
      voice('bass', c[0] + (sub === 6 ? 7 : 12), t, beat * .77, .078);
    const keyIndex = (bar % 2 ? '2--3-4--3-2---4-' : '2-4--3-4--5--3--')[sub];
    if (keyIndex !== '-' && (!spare || sub < 7)) {
      const n = c[keyIndex];
      voice('lute', n, t, beat * .9, .063, -.32, -4);
      voice('lute', n, t + .012, beat * .66, .037, .28, 4);
    }
    if ((bar + 1 + Math.floor(bar / 16)) % 4 < 2)
      for (const [at, n, len] of duneLines[key])
        if (at === sub) voice('flute', n, t + .014, tick * len, .059, .16);
    if (!sub || (sub === 10 && !spare)) drum('kick', t, .16, 1.12);
    if ([0, 3, 6, 8, 11, 14].includes(sub) && (!spare || sub % 2 === 0))
      drum('clay', t + .012, sub % 3 === 0 ? .093 : .055, sub % 2 ? 1.64 : .84, sub % 2 ? -.33 : .21);
    if (sub % 2 === 0 || sub === 7 || sub === 15)
      drum('hat', t + .018, sub % 4 === 2 ? .034 : .017, .52 + jitter(.04), .41);
  }

  // Blue Jazz • a three-beat club waltz. Trade the head between a soft
  // vibraphone and a piano, with a different turnaround on each chorus.
  const blueChart = [
    [39,55,58,62,65], [36,51,55,58,62], [41,51,56,60,67], [34,50,56,60,67],
    [43,53,58,62,69], [36,52,58,63,67], [44,55,58,60,63], [46,53,56,62,65]
  ];
  const blueTheme = [
    [[0,70,3],[4,72,2],[6,74,5]], [[2,67,3],[6,70,2],[8,72,4]],
    [[0,68,6],[8,67,2],[10,65,2]], [[0,62,7],[10,65,2]],
    [[2,70,3],[6,69,2],[8,65,3]], [[0,67,4],[6,63,2],[8,64,3]],
    [[0,72,3],[4,75,5],[10,74,2]], [[0,65,4],[6,62,4]]
  ];
  function blueJazz(i, time) {
    const bar = Math.floor(i / 12), n = i % 12, section = Math.floor(bar / 8) % 4;
    const chart = '01234523016247236454152301236700';
    const key = chart[bar % chart.length], c = blueChart[key];
    const t = time + (n % 4 === 2 ? .069 : 0) + jitter(.006);
    const answer = (section + Math.floor(bar / 32)) % 2;
    if (!n) voice('upright', c[0], t, beat * 1.53, .163, -.06);
    if (n === 8) {
      const next = blueChart[chart[(bar + 1) % chart.length]][0];
      voice('upright', bar % 2 ? next - 1 : c[0] + 7, t, beat * .82, .099, -.11);
    }
    if (n === (bar % 3 ? 4 : 0) || (n === 10 && bar % 2 === 0)) {
      for (let j = 1; j < 5; j++) voice(answer ? 'vibes' : 'piano', c[j],
        t + .008 * j, n === 10 ? .26 : .93, n === 10 ? .031 : .05, -.4 + j * .09);
    }
    if (bar % 8 !== 7 || n < 4) {
      for (const [at,note,len] of blueTheme[key]) if (at === n) {
        if (section === 2 && n === 0) voice('piano', note - 1, t, .068, .031, .25);
        voice(answer ? 'piano' : 'vibes', note, t + (section === 2 ? .067 : .016),
          tick * len, .086, .24, jitter(3));
      }
    }
    if (!n) drum('kick', t, .115, .92);
    if (n === 4 || n === 8) drum('brush', t + .021, n === 4 ? .35 : .23, .63, -.38);
    if (!n || n === 6 || n === 8) drum('hat', t, n === 8 ? .029 : .02, .58, .38);
  }

  // Sea Glass • a shore at dawn. The flute yields to a marimba in the
  // middle eight. A thumbed guitar anticipates the downbeat.
  const seaChart = [
    [40,51,56,59,66], [37,52,56,59,63], [42,52,57,61,68], [35,51,57,61,68],
    [45,52,56,61,71], [44,54,59,63,66], [37,53,59,62,68], [35,52,57,61,64]
  ];
  const seaLine = [
    [[0,71,5],[6,68,4],[12,66,2]], [[3,68,4],[10,63,6]],
    [[0,66,4],[6,69,2],[9,73,6]], [[2,68,2],[5,66,3],[10,63,6]],
    [[0,73,6],[7,71,2],[10,68,5]], [[5,66,3],[9,63,3],[12,59,3]],
    [[2,65,4],[8,68,6]], [[0,64,6],[9,66,7]]
  ];
  function seaGlass(i, time) {
    const bar = Math.floor(i / 16), n = i % 16;
    const cId = '01234523456142730123452347230073'[bar % 32], c = seaChart[cId];
    const t = time + jitter(.006), solo = (Math.floor(bar / 8) + Math.floor(bar / 32)) % 3 === 1;
    if (!n && bar % 4 === 0) drum('surf', t, .16, .64, bar % 8 ? .44 : -.44);
    if (n === 0 || n === 8 || n === 14) {
      voice('upright', c[0] + (n === 8 ? 7 : 0), t, n === 14 ? .23 : .95, n === 14 ? .074 : .136);
      if (n !== 14) drum('kick', t, .11, 1.21);
    }
    if ((bar % 2 ? [2,6,9,13] : [0,3,7,10,14]).includes(n)) {
      for (let j = 1; j < 5; j++)
        voice('nylon', c[j], t + .013 * j, tick * (n % 2 ? 2 : 3.2), .045 + jitter(.004), -.4);
    }
    if (bar % 4 !== 3 || n < 5)
      for (const [at,note,len] of seaLine[cId]) if (at === n)
        voice(solo ? 'marimba' : 'flute', note, t + .02, len * tick, solo ? .109 : .071, .19);
    if (bar % 4 === 3 && [6,9,12,14].includes(n))
      voice('marimba', c[[1,2,4,3][[6,9,12,14].indexOf(n)]], t, .38, .085, .34);
    if ([0,3,6,10,12].includes(n)) drum('rim', t, n % 2 ? .052 : .041, 1.09, -.12);
    if (n % 2 === 0) drum('hat', t, n % 4 ? .038 : .019, .43, .48);
  }

  // The ten rally mixes have their own harmonic charts, syncopations and
  // soloists. A row is bass, then the four notes of a close chord voicing.
  const summit = [
    [42,57,61,64,68],[38,54,57,61,64],[33,56,59,61,64],[40,56,59,64,66],
    [35,57,61,62,66],[37,56,59,61,64],[40,57,61,62,66],[37,56,59,61,65]
  ];
  const dusk = [
    [40,55,59,62,66],[36,55,59,62,64],[38,54,57,62,66],[35,54,57,59,62],
    [45,55,59,60,64],[43,55,59,62,69],[40,55,59,64,67],[38,55,57,60,64]
  ];
  const clouds = [
    [38,53,57,60,64],[34,53,57,60,62],[36,52,55,60,62],[33,52,55,60,64],
    [41,52,57,60,67],[43,53,57,58,62],[36,53,55,58,62],[33,52,55,58,61]
  ];
  // Chord rhythms use sixteenths. The first number of each solo tuple
  // is a subdivision, the second is a chord tone, the last is a gate.
  const needles = [
    [41,56,60,63,67],[37,56,60,63,65],[44,55,60,63,70],[39,55,58,63,65],
    [34,56,60,61,65],[36,55,58,60,63],[41,56,60,65,68],[39,56,58,61,65]
  ];
  const mixes = [
    { bpm: 110, chart:summit, changes:'01234516012345171403251461234513', swing:.008,
      keys:'ivory', solo:'prism', bass:'sub', send:.125, feedback:.31, warmth:2960,
      stabs:[[0,3,6,10,14],[0,6,9,12],[0,3,7,10],[0,6,10,14]],
      groove:[[2,5,7,10,14],[2,6,9,11,14]] },
    { bpm: 108 },
    { bpm: 106 },
    { bpm: 114, chart:dusk, changes:'01236412610251234152530164537210', swing:0,
      keys:'brass', solo:'brass', bass:'sub', send:.185, feedback:.31, warmth:3660,
      stabs:[[0,6,10],[2,10,14],[2,6,14],[0,6]],
      groove:[[2,6,10,14],[2,6,10,13,14]],
      soloist:[[[0,2,7],[10,4,3],[14,3,3]],[[2,4,3],[6,3,6]],[[0,4,7],[10,3,3],[14,2,4]],[[6,1,7]]] },
    { bpm: 112, chart:clouds, changes:'00230012002300521234526703150172', swing:.024,
      keys:'organ', solo:'prism', bass:'growl', send:.096, feedback:.26, warmth:1490,
      stabs:[[3,6,11,15],[3,7,10],[3,6,11,14],[3,10,13]],
      groove:[[0,3,7,10,13],[0,3,6,10,11,14]],
      soloist:[[[2,3,2],[6,3,2],[11,4,3]],[[2,4,1],[5,3,1],[7,2,4]],[[1,4,1],[3,3,2],[6,4,3]],[[1,2,4],[10,1,4]]] },
    { bpm: 104 },
    { bpm: 102 },
    { bpm: 100, chart:summit, changes:'00450116004542161043124604251453', swing:.017,
      keys:'tine', solo:'organ', bass:'round', send:.185, feedback:.29, warmth:1040,
      stabs:[[2,10],[3,7,14],[6,11],[0,6,14]],
      groove:[[2,6,10,13],[2,5,7,10,14]],
      soloist:[[[0,4,5],[10,3,2],[14,2,4]],[[6,2,4]],[[3,2,3],[10,1,5]],[[2,3,3],[6,4,3]]] },
    { bpm: 110 },
    { bpm: 106, chart:needles, changes:'01236127012345674315617023104273', swing:.004,
      keys:'ivory', solo:'prism', bass:'sub', send:.19, feedback:.39, warmth:2330,
      stabs:[[0,8],[2,10],[0,6,12],[0,10]],
      groove:[[2,6,10,14],[2,6,10,14]],
      soloist:[[[0,3,3],[3,4,6],[10,1,7]],[[3,2,4],[8,4,6]],[[0,4,4],[6,3,2],[8,4,8]],[[3,3,2],[6,2,6]]] }
  ];
  // Night Ride FM • F-sharp minor. A syncopated lead answers the piano.
  const ridgeTheme = [
    [[3,73,3],[6,76,2],[10,78,6]],[[1,76,2],[4,73,3],[9,69,5]],
    [[2,71,2],[5,73,5],[12,76,2]],[[2,71,6],[10,68,2],[14,69,2]],
    [[2,71,3],[6,74,2],[9,73,2],[11,71,4]],[[2,68,3],[6,71,5],[13,73,2]],
    [[2,69,5],[9,66,2],[11,69,3]],[[2,71,5],[11,76,3]],
    [[0,78,5],[6,80,2],[10,81,4]],[[2,78,5],[10,76,3]],
    [[2,73,3],[6,76,2],[10,71,4]],[[3,68,2],[6,71,3],[10,76,2],[14,80,2]],
    [[2,78,3],[6,74,3],[11,73,2]],[[2,71,3],[7,68,3],[11,71,3]],
    [[0,69,5],[6,73,3],[10,76,2],[13,73,2]],[[2,68,5],[10,65,2],[13,68,2]]
  ];
  // Retune the drum machine for each arrangement. UK garage gets a
  // pitched-up snare, while the two slower mixes favour softer claps.
  const kits = [
    // Kick pitch, handclap level and pitch, snare level and pitch, hat pitch
    [1,   .344,1,   .152,.95, .91],
    [1.06,.37, 1.07,.126,.98,1.04],
    [.95, .23, .95, .198,.91, .86],
    [1.09,.29, 1.04,.201,1,   .98],
    [.93, .165,1.12,.315,1.23,1.1],
    [1.01,.184,1.21,.222,1.02,.92],
    [.97, .264,.97, .137,.95, .78],
    [.9,  .203,.84, .149,.86, .83],
    [1.03,.284,.89, .208,1.14,1.06],
    [1.08,.287,1.07,.165,.98, .93]
  ];
  function houseStep(i, time) {
    const s = program, id = active;
    const bar = Math.floor(i/16), n = i%16, beat4 = n%4;
    const phrase = bar%8, section = Math.floor(bar/8)%8;
    const part = bar%4, lap = Math.floor(bar/64);
    const key = s.changes[bar%32], c = s.chart[key];
    const next = s.chart[s.changes[(bar+1)%32]][0];
    const breakBar = section===3 && phrase<5 || section===6 && phrase>=4;
    const answer = (section + lap)%2;
    const fill = phrase===7 && n>=12;
    const t = time + (n%2 ? s.swing : 0);
    // Dry, clipped low end and two independently swung hat lanes.
    const [kick, hand, hp, snare, sp, hat] = kits[id];
    const twoStep=id===4||id===8&&section%2===1;
    const skip=twoStep&&(n===4||n===12||n===8&&part%2);
    if(!breakBar&&twoStep&&(n===10||part%2&&n===7))drum('floor',time,.245,kick);
    if(!breakBar&&id===7&&bar%8>=4&&n===14)drum('kick',time,.14,.81,-.12);
    if (!breakBar && !skip && !beat4 && !(fill && bar%16===15))
      drum('floor', time, id===7 ? .273 : .321, kick);
    if (n===4 || n===12) {
      const gain = breakBar ? .31 : 1;
      drum('hand', time+.008, hand*gain, hp, -.08);
      drum('snare', time+.004, snare*gain, sp, .15);
    }
    if (beat4===2 && !fill)
      drum('sizzle', time+.005, (breakBar?.046:id===7?.093:.13)+jitter(.006), hat+jitter(.042), .29);
    if (n%8===3 || (n===15 && part%2) || (n===5 && (id===2||id===5)))
      drum('shaker', t, (beat4===3?.089:.055)*(breakBar?.46:1), 1.03+jitter(.12), -.32);
    if (id===2 || id===6 || id===5 || section===2 || section===5) {
      const pulse = (id===2 ? [0,3,6,9,11,14,15] : [3,7,10,15]).indexOf(n);
      if (pulse>=0) drum(id===5 ? 'rim' : 'clay',t,(id===2?.126:id===6?.082:.05)*(pulse%2?1:.73),
        [1.32,.82,1.22,1.63][pulse%4],pulse%2?-.32:.26);
    }
    if (id===4 && (n===7 || n===13 && part%2)) drum('snare',t,.076,1.32,-.28);
    if (id===5 && (n===3 || n===11)) drum('brush',t,.164,1.09,-.34);
    if (id===6 && part===0 && !n) drum('surf',time,.14,.67,-.27);
    if (id===8 && [1,11,13].includes(n)) drum('rim',t,.079,.76,-.15);
    if (part===3 && (n===11 || n===15) && !breakBar)
      drum('snare',t,.066,1.15,.22);
    if (fill) drum(n===14 ? 'clay' : 'snare',t,.06+.028*(n-12),.9+.105*(n-12),.18*(n-13.5));
    if (phrase===7 && !n) drum('takeoff',time,.076,1.8/(4*beat),-.12);
    if (!phrase && !n) drum('crash',time,.124,1+jitter(.028),.18);

    // Bass anticipates the next chord on the last sixteenth of odd bars.
    const groove = s.groove[(bar+lap)%2], b = groove.indexOf(n);
    if (b>=0 && !breakBar && !fill) {
      let note = c[0];
      if (n===15) note=next-1;
      else if ((b===2 && groove.length>4) || n===14 && part===3) note+=12;
      else if (n===10 && part%2===1 && id!==8) note+=7;
      const gate = Math.min(beat4===2 ? 1.67 : 2.26, (groove[b+1]??16)-n-.15);
      voice(s.bass,note,t+.009,tick*gate,(beat4===0?.146:.189)*(note>c[0]? .76 : 1));
      if ((id===0||id===1||id===8) && beat4===2)
        keyHit('organ',note+12,t+.013,tick*gate*.83,.043,.045,-3);
      if (id===4 && (n===3||n===10)) voice('growl',note,t+.018,tick*gate,.051,-.2,9);
    }
    if (breakBar && !n) voice('round',c[0],time,beat*3.35,.122);
    // Soft string bed. The delayed offbeat entrances leave space for the kick.
    if (!n && (section!==1 || id===7 || id===9 || part%2===0)) {
      for (let j=1;j<=4;j++) {
        const x = j%2 ? -.67 : .67;
        voice('strings', c[j],time+j*.011,beat*3.52,breakBar||id===9?.037:.022,x,x*9);
        if (breakBar || id===9 || section===4)
          voice('strings', c[j],time+.041+j*.009,beat*3.62,.023,-x,-x*9);
      }
    }
    // Chord stabs are transposed multisamples. The long version in the
    // middle eight lets the softer digital piano ring out.
    const stab = s.stabs[(bar+lap)%4].indexOf(n);
    if ((breakBar ? !n : stab>=0 && !fill)) {
      const length = tick*(breakBar?8.2:!n?2.36:beat4===3?1.26:1.75);
      const volume = (stab===0?.094:.073) * (s.keys==='organ'?.74:1);
      for (let j=1;j<=4;j++) {
        const p = (j-2.5)*.24;
        keyHit(breakBar?'tine':s.keys,c[j],t+.004*j,length,volume,p,jitter(2));
        if (id===1 || id===0&&section===4 || id===6&&section===2)
          keyHit('tine',c[j]+12,t+.007*j,length,.022,-p);
      }
    }
    // Melodies enter as four-bar calls and answers, alternate with a
    // broken-chord counterline, then return an octave apart in the last lap.
    const solo = id===0 && bar%32<16 ? ridgeTheme[bar%16] : (s.soloist || mixes[9].soloist)[part];
    // Rest the soloist between phrases so the chords can ring out.
    const leadBreak=phrase===4||bar%32===6||bar%32===21;
    if(!breakBar&&!leadBreak){
      if(id===1&&[2,7,11,14].includes(n))keyHit('ivory',c[1+((bar+n)%4)]+12,t+.009,tick*1.35,.052,-.32);
      if(id===2&&[1,5,9,14].includes(n))voice('lute',c[n===9?1:3],t,tick*1.9,.072,.44,-5);
      if(id===5&&[3,6,11,15].includes(n))voice('upright',c[0]+12,t+.009,tick*1.2,.067,-.22);
      if(id===6&&[3,7,14].includes(n))voice('marimba',c[n===7?4:2]+12,t,tick*1.1,.048,.3);
      if(id===7&&[0,6,10].includes(n))voice('rhodes',c[2]+12,t,tick*3.1,.06,-.45);
      if(id===8&&[3,11].includes(n))keyHit('brass',c[3],t,tick*1.4,.064,.24);
      if(id===9&&!(n%4))voice('chime',c[n/4+1]+12,t,tick*2,.027,n%8?.51:-.51)
    }
    if (!leadBreak && section!==2 && section!==6 && !(phrase===7 && n>10)) {
      for (const [at,k,span] of solo) if (at===n) {
        const note = k>4?k:c[k]+12;
        const timbre = breakBar?'tine':lap%2 && section===0?'prism':s.solo;
        const gate = tick*span*.97;
        keyHit(timbre,note,t+.012,gate,timbre==='organ'?.143:.161,.16);
        if (id===0||id===3||id===9||section===4)
          voice('air',note,t+.019,gate,.063,-.32,-6);
        if (id===2 && span>=2) voice('flute',note,t+.007,gate,.078,-.23,-4);
        if (id===5 && span>=2) voice('reed',note-12,t+.009,gate,.098,-.28,5);
        if (id===6) voice('nylon',note-12,t+.005,gate,.116,-.27,-4);
        if (id===7 && part%2) voice('tape',note-12,t+.022,gate,.081,-.32);
        if ((id===0||id===3) && section===1 && span>2)
          keyHit('brass',note-12,t+.006,gate,.065,.37,4);
        if (answer && part===2) keyHit('tine',note-12,t+.031,gate,.061,-.34);
      }
    }
    if (section===2 || section===6 || id===3 || id===9 || (id===6 && part===3)) {
      const order = ['13241324','24132341','13424312','42313241'][(bar+lap)%4];
      if (!(n%2) && !fill) {
        const note = c[order[n/2]] + (beat4===2?12:0);
        const patch = id===3?'prism':id===6?'organ':'tine';
        keyHit(patch,note,t+.008,tick*1.48,section===2||section===6?.084:.046,beat4===2?.54:-.54);
      }
    }
  }

  // Keep the 16 legacy dial positions and saved tempo slots stable.
  const legacy=values=>values.map(bpm=>({bpm}));
  mixes.push(...legacy([120,118,108,112,116,100]));
  stations.push(...legacy([78,92,76,68,84,70]));
  // Each station remembers its two mixes separately. A zero entry
  // follows the composed tempo, including when restoring an older save.
  const bpms = Array(2*stations.length).fill(0);
  const slot = (i,rally) => i + (rally ? 0 : stations.length);
  const preset = (i,rally) => (rally ? mixes : stations)[i].bpm;
  const tempo = (i,rally=house) => bpms[slot(i,rally)] || preset(i,rally);
  function setTempo(i,rally,value) {
    if (!Number.isInteger(i) || !stations[i]) return;
    const base = preset(i,rally);
    const bpm = Number.isFinite(value) && value>0
      ? Math.min(base+24,Math.max(48,base-24,Math.round(value))) : base;
    bpms[slot(i,rally)] = bpm===base ? 0 : bpm;
    return bpm;
  }
  let sends;
  function echoes() {
    echo = gain(program.send + .09 * tunnel);
    sends = [echo];
    for (const [delay, position] of [[.75, -.64], [1, .64]]) {
      const d = ctx.createDelay(2);
      d.delayTime.value = beat * delay;
      echo.connect(d);
      const tape = lowpass(2050, pan(position, bus));
      d.connect(tape);
      const feedback = gain(program.feedback, d);
      tape.connect(feedback);
      sends.push(d, tape, feedback);
    }
  }
  // Song rotation and the FM dial are separate. A route/station pair is
  // a postcard destination, so Auto DJ must not restart a song every 44 s.
  const recording = (title, file, bpm, frames) =>
    ({title,file,bpm,seconds:frames/48000,plays:frames<48000*170?3:2});
  const synth = (title, id, fast, steps) => ({title,id,fast,steps,file:null,plays:2});
  const tracks = [
    recording('Velocity Drift','music/velocity-drift.mp3',87,10593103),
    recording('Speed Trial','music/speed-trial.mp3',110,11729455),
    synth('Pine Echo',1,false,192),
    recording('Midnight Ridge','music/midnight-ridge.mp3',120,8832000),
    synth('Night Ride FM',0,true,1024),
    recording('Street Arcade','music/street-arcade.mp3',96,9480000),
    synth('Dune Wave',2,false,256),
    recording('Midnight Drift','music/midnight-drift.mp3',88,8378182),
    synth('Skyline FM',4,true,1024),
    recording('Ridge Racer','music/ridge-racer.mp3',120,8448000),
    synth('Blue Jazz',5,false,384),
    recording('Blue Bird Flight','music/blue-bird-flight.mp3',120,9600000),
    synth('Violet FM',3,true,1024),
    recording('Street Deck','music/street-deck.mp3',120,5760000),
    synth('Sea Glass',6,false,512),
    recording('Apex Shift','music/apex-shift.mp3',135,5461333),
    synth('Snow Tape',7,true,1024),
    recording('Speed Rally','music/speed-rally.mp3',85,8673882)
  ];
  const featured = station => [0,2,6,3,7,10,11,16,5,14,15,1,13,12,9,17][station];
  const wrap = i => (i%tracks.length+tracks.length)%tracks.length;
  const valid = i => Number.isInteger(i) && !!tracks[i];
  const trackBpm = t => t.bpm || tempo(t.id,t.fast);
  const length = i => tracks[i].seconds || tracks[i].steps*15/trackBpm(tracks[i]);
  let music, volume=.84, live, pending, decoder, banner=null, serial=0;
  let request={index:0,offset:0};
  const intent = () => request?.index ?? live.index;
  const elapsed = () => live ? Math.max(0,ctx.currentTime-live.origin) : 0;
  const cursor = () => request ? request.offset : elapsed();
  const duration = () => request ? length(request.index) : live.duration;
  const lap = () => Math.min(tracks[intent()].plays,1+Math.floor(cursor()/duration()));
  const position = () => cursor()%duration();
  const snapshot = () => ({index:intent(),seconds:cursor(),volume});
  function setVolume(value) {
    if(Number.isFinite(value))volume=Math.max(.05,Math.min(1,value));
    if(music)music.gain.setTargetAtTime(volume,ctx.currentTime,.025);
    return volume
  }

  // On a first install, let the worker take control so the initial song
  // can be replayed offline. Music never delays the first driving frame.
  async function controlled(signal) {
    const sw=window.navigator?.serviceWorker;
    if(!sw || sw.controller || document.documentElement?.hasAttribute('data-development'))return;
    await new Promise(resolve=>{
      const done=()=>{
        clearTimeout(timer);
        sw.removeEventListener('controllerchange',done);
        signal.removeEventListener('abort',done);
        resolve()
      };
      const timer=setTimeout(done,1500);
      sw.addEventListener('controllerchange',done);
      signal.addEventListener('abort',done)
    })
  }
  function cancelLoad() {
    pending?.abort?.abort();
    pending=null
  }
  // Serialize decodes. Android holds at most the audible recording plus
  // its crossfade partner, even when the listener skips several times.
  let decoding=Promise.resolve();
  async function load(job) {
    const t=tracks[job.index],signal=job.abort.signal;
    if(window.location?.protocol==='file:')throw Error('Local edition');
    await controlled(signal);
    if(pending!==job)return;
    // Fail fast if the server never answers. On cellular a healthy 4 MB
    // response can take considerably longer than ten seconds to transfer.
    const expire=()=>job.abort.abort();
    let timeout=setTimeout(expire,10000);
    let bytes;
    try{
      const response=await fetch(t.file,{signal,mode:'same-origin',cache:window.navigator?.onLine===false?'only-if-cached':'default'});
      if(!response.ok)throw Error('Song unavailable');
      clearTimeout(timeout);
      timeout=setTimeout(expire,60000);
      bytes=await response.arrayBuffer()
    }finally{clearTimeout(timeout)}
    if(pending!==job)return;
    const decode=async()=>{
      if(pending!==job)return;
      const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
      const compact=window.navigator?.deviceMemory<=4||window.matchMedia?.('(pointer:coarse)').matches;
      if(!decoder)decoder=compact&&Offline?new Offline(2,1,32000):ctx;
      const buffer=await decoder.decodeAudioData(bytes);
      if(pending!==job)return;
      if(Math.abs(buffer.duration-t.seconds)>.1)throw Error('Incomplete song');
      // Some MP3 decoders leave a nonzero sample at the boundary. A
      // sub-millisecond window removes that click without shifting time.
      const edge=Math.ceil(buffer.sampleRate*.0007);
      for(let c=0;c<buffer.numberOfChannels;c++){
        const samples=buffer.getChannelData(c);
        for(let i=0;i<edge;i++){
          const level=.5-.5*Math.cos(Math.PI*i/edge);
          samples[i]*=level;
          samples[samples.length-i-1]*=level
        }
      }
      job.buffer=buffer;job.ready=true
    };
    const result=decoding.then(decode);
    decoding=result.catch(()=>{});
    await result
  }
  function fallback(job) {
    if(pending!==job)return;
    job.abort?.abort();
    do{job.index=wrap(job.index+1)}while(tracks[job.index].file);
    job.offset=0;job.ready=true;job.fallback=true
  }
  function prepare(index,offset) {
    const job=pending={index,offset,ready:!tracks[index].file};
    if(job.ready)return;
    if(live?.index===index&&live.buffer){
      job.buffer=live.buffer;job.ready=true;return
    }
    job.abort=new AbortController();
    load(job).catch(()=>fallback(job))
  }
  function choose(index,offset=0,seek=false) {
    if(!valid(index))return false;
    const t=tracks[index],span=length(index);
    offset=Number.isFinite(offset)&&offset>=0&&offset<span*t.plays?offset:0;
    request={index,offset,seek};
    if(pending?.index===index)pending.offset=offset;
    else cancelLoad();
    if(ctx?.state==='running'&&enabled&&!paused)schedule();
    return true
  }
  function seek(fraction) {
    if(!Number.isFinite(fraction))return false;
    const index=intent(),point=Math.min(.9999,Math.max(0,fraction));
    return choose(index,(lap()-1+point)*length(index),true)
  }
  function restoreSong(save) {
    setVolume(save?.volume??.84);
    choose(valid(save?.index)?save.index:0,save?.seconds)
  }

  function retire(now,fade) {
    if(!live)return;
    const node=live.gain.gain;
    const start=node.value;
    node.cancelScheduledValues(now);
    node.setValueAtTime(start,now);
    node.linearRampToValueAtTime(0,now+fade);
    if(live.source)live.source.stop(now+fade);
    retiring.push({end:now+fade+.02,channels:live.channels})
  }
  function begin(job,now,fade) {
    const {index,offset,buffer}=job,t=tracks[index];
    const start=now+.025;
    retire(now,fade);
    bus=gain(0,music);
    const span=buffer?.duration||length(index);
    live={index,duration:span,origin:start-offset,buffer,gain:bus,channels:[bus]};
    echo=null;
    let level=1;
    if(buffer){
      const source=live.source=ctx.createBufferSource();
      source.buffer=buffer;
      source.loop=true;
      source.loopEnd=span;
      source.connect(bus);
      source.start(start,offset%span);
      live.channels.push(source)
    }else{
      active=t.id;
      program=t.fast?mixes[active]:stations[active];
      beat=60/trackBpm(t);
      tick=beat/4;
      step=Math.ceil(offset/tick);
      when=live.origin+step*tick;
      padBus=lowpass(program.warmth,bus);
      echoes();
      live.channels.push(padBus,...sends);
      level=t.fast?.84:1
    }
    bus.gain.setValueAtTime(0,start);
    bus.gain.linearRampToValueAtTime(level,start+fade);
    if(!request?.seek||job.fallback){
      banner={index,fallback:!!job.fallback,serial:++serial};
      const status=document.getElementById('now-playing');
      if(status)status.textContent='Now playing '+t.title
    }
    request=pending=null
  }
  function schedule() {
    if(!enabled||paused||!ctx||ctx.state!=='running')return;
    const now=ctx.currentTime;
    for(let i=retiring.length-1;i>=0;i--){
      if(retiring[i].end>now)continue;
      for(const node of retiring[i].channels)node.disconnect();
      retiring.splice(i,1)
    }
    // A looping AudioBufferSource repeats on the sample clock, independent
    // of rendering, throttled timers and transient network delays.
    const left=live?live.duration*tracks[live.index].plays-elapsed():0;
    if(!pending){
      if(request)prepare(request.index,request.offset);
      else if(left<=12)prepare(wrap(live.index+1),0)
    }
    // If a seek leaves too little lead time, keep looping while the next file decodes.
    if(pending?.ready&&(request||left<=.9)){
      const fade=request?(request.seek||!live ? .065 : .32):Math.max(.06,left);
      begin(pending,now,fade)
    }
    if(!live||live.buffer)return;
    if(when<now){
      const missed=Math.ceil((now+.018-when)/tick);
      step+=missed;when+=missed*tick
    }
    const t=tracks[live.index];
    while(when<now+.39){
      (t.fast?houseStep:program.play)(step%t.steps,when);
      step++;when+=tick
    }
  }
  function setup() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    output = gain(0, ctx.destination);
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 8;
    limiter.ratio.value = 4;
    limiter.connect(output);
    filter = lowpass(17500, limiter);
    mix = gain(.88, filter);
    music = gain(volume, mix);
    const waveform = (...h) => ctx.createPeriodicWave(new Float32Array(h.length + 1), new Float32Array([0, ...h]));
    waves = {
      sub: waveform(1,.51,.34,.06,.12,.028,.026,.037),
      round: waveform(1,.34,.18,.031,.061),
      growl: waveform(1,.39,.61,.18,.37,.11,.21,.045,.089),
      air: waveform(1,.4,.34,.22,.11,.14,.08,.063,.071,.036,.052,.034),
      strings: waveform(1,.54,.39,.18,.19,.085,.12,.031,.085,.043,.039,.037,.026),
      keys: waveform(1, .28, .14, .015, .048, .014, .022),
      lead: waveform(1, .20, .068, .025, .014),
      bass: waveform(1, .28, .085, .047),
      piano: waveform(1, .43, .23, .097, .063, .032, .027, .011),
      flute: waveform(1, .084, .046, .016),
      lute: waveform(1, .44, .093, .25, .096, .033, .078, .036, .012),
      glass: waveform(1, .108, .22, .051, .094, .011, .04),
      upright: waveform(1, .61, .13, .097, .069, .023),
      rhodes: waveform(1, .18, .088, .04, .075, .011, .026),
      reed: waveform(1, .082, .36, .053, .091, .019, .024),
      vibes: waveform(1, .036, .018, .19, .01, 0, .011, .061),
      nylon: waveform(1, .54, .23, .052, .085, .011, .026, .012),
      marimba: waveform(1, .012, .073, .33, 0, 0, .051),
      tape: waveform(1, .49, .19, .027, .031),
      velvet: waveform(1, .54, .43, .23, .08, .045, .115),
      muted: waveform(1, .71, .052, .27, .14, .06, 0, .06),
      polysynth: waveform(1, .21, .22, .074, .089, .018, .04, .027),
      harp: waveform(1, .21, .34, .067, .071, .054, .05),
      chime: waveform(1, .016, .096, .022, .14, .007, 0, .022),
      pad: waveform(1, .38, .29, .16, .09, .07, .049, .045, .023, .016, .01, .01)
    };
    samples = Object.assign(drumKit(), rallyKit());
    road = gain(.026, lowpass(880, mix));
    const tire = ctx.createBufferSource();
    tire.buffer = sample(3.2, () => jitter(1));
    tire.loop = true;
    tire.connect(road);
    tire.start();
    rumble = gain(.014, mix);
    motor = ctx.createOscillator();
    motor.frequency.value = 24 + speed * .37;
    motor.setPeriodicWave(waveform(.8, 1, .43, .2, .15, .09));
    motor.connect(rumble);
    motor.start();
    updateDrive();
  }
  function updateDrive() {
    lastDrive = ctx.currentTime;
    const stage = typeof Rally !== 'undefined' && Rally.state;
    const racing = stage && !stage.paused;
    const throttle = racing && !Rally.control.brake ? Number(Rally.control.push) : 0;
    const gear = speed > 104 ? 3 : speed > 77 ? 2 : speed > 51 ? 1 : 0;
    const rev = racing ? 39 + speed * .91 - 14 * gear + 6 * throttle : 24 + speed * .37;
    motor.frequency.setTargetAtTime(rev, lastDrive, racing ? .066 : .33);
    road.gain.setTargetAtTime(.014 + speed * .00016 + tunnel * .014 +
      (racing ? (stage.off ? .11 : .012) + .1 * stage.slip : 0), lastDrive, .09);
    rumble.gain.setTargetAtTime(.009 + speed * .00006 + tunnel * .012 +
      (racing ? .022 + .023 * throttle : 0), lastDrive, .12);
    filter.frequency.setTargetAtTime((live?.buffer ? 17500 : 8700) * (1 - tunnel * .65), lastDrive, .22);
    if (echo) echo.gain.setTargetAtTime(program.send + .09 * tunnel, lastDrive, .33);
  }
  async function sync() {
    if (!ctx && enabled && !paused) setup();
    if (!ctx) return;
    clearTimeout(suspendTimer);
    if (enabled && !paused) {
      if (ctx.state !== 'running') await ctx.resume();
      if (!enabled || paused || ctx.state !== 'running') return;
      if (!scheduler) {
        schedule();
        scheduler = setInterval(schedule, 92);
      }
      output.gain.setTargetAtTime(.83, ctx.currentTime, .099);
    } else {
      cancelLoad();
      output.gain.setTargetAtTime(0, ctx.currentTime, .042);
      suspendTimer = setTimeout(() => {
        if (enabled && !paused) return;
        clearInterval(scheduler);
        scheduler = null;
        ctx.suspend().catch(() => {});
      }, 245);
    }
  }
  // Autoplay may reject or leave resume() pending until a user gesture.
  // Retry inside the gesture itself, without consuming the driving input.
  function autoplay() {
    if (ctx || window.AudioContext || window.webkitAudioContext)
      sync().catch(() => {});
  }
  function unlock(event) {
    if (!enabled || paused || document.hidden || (ctx?.state === 'running' && scheduler)) return;
    if (event.key?.toLowerCase() === 'm' || event.repeat) return;
    autoplay();
  }
  for (const name of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'])
    window.addEventListener(name, unlock, {capture:true, passive:true});

  window.Radio = {
    tracks, featured, choose, seek, setVolume, snapshot,
    skip(delta){return choose(wrap(intent()+delta))},
    get index(){return intent()},
    get current(){return live?.index??-1},
    get volume(){return volume},
    get duration(){return duration()},
    get position(){return position()},
    get lap(){return lap()},
    get loading(){return !!(request&&pending&&!pending.ready)},
    get banner(){return enabled&&!paused?banner:null},
    select(index) {
      const n = Number(index);
      if (Number.isInteger(n) && n >= 0 && n < stations.length) selected = n;
      return selected;
    },
    get station() { return selected; },
    tempo, preset, setTempo,
    get bpms(){return bpms.slice()},
    restoreTempos(saved){
      for (let i=0;i<bpms.length;i++)
        setTempo(i%stations.length,i<stations.length,saved?.[i]);
    },
    setHouse(on) { house = !!on; return house; },
    get house() { return house; },

    get bpm(){return live ? trackBpm(tracks[live.index]) : tempo(selected)},
    get phase(){
      if(!enabled||paused||!live||ctx.state!=='running')return 0;
      return (elapsed()*trackBpm(tracks[live.index])/60)%1
    },
    restorePlayback(on, hold, song) {
      enabled=on;
      paused=hold;
      restoreSong(song);
      autoplay()
    },
    toggle() {
      enabled = !enabled;
      return sync();
    },
    setPaused(value) {
      if (paused === !!value) return;
      paused = !!value;
      autoplay();
    },
    setDrive(kmh, fraction = 0) {
      speed = Math.max(0, Math.min(250, Number(kmh) || 0));
      tunnel = Math.max(0, Math.min(1, Number(fraction) || 0));
      if (ctx && enabled && !paused && ctx.currentTime - lastDrive > .12) updateDrive();
    },
    get playing() { return enabled; }
  };
})();
