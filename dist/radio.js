/* Rally Rama • 16 stations with two original arrangements each. */
(() => {
  'use strict';
  const stations = [
    { bpm: 76, play: score, send: .25, feedback: .31, warmth: 1650 },
    { bpm: 62, play: pine, send: .30, feedback: .42, warmth: 880 },
    { bpm: 80, play: dune, send: .21, feedback: .27, warmth: 1220 },
    { bpm: 86, play: violet, send: .29, feedback: .37, warmth: 1850 },
    { bpm: 72, play: skyline, send: .14, feedback: .20, warmth: 1250 },
    { bpm: 84, play: blueJazz, send: .11, feedback: .18, warmth: 1200 },
    { bpm: 82, play: seaGlass, send: .18, feedback: .26, warmth: 970 },
    { bpm: 66, play: snowTape, send: .24, feedback: .31, warmth: 740 },
    { bpm: 90, play: afterglow, send: .18, feedback: .29, warmth: 2100 },
    { bpm: 60, play: moonGarden, send: .33, feedback: .44, warmth: 710 }
  ];
  let selected = 0, active = -1, beat, tick, mix, channels;
  let house = true, currentHouse = false, program, downbeat = 0;
  const retiring = [];
  const notes = {
    G: [43, 54, 57, 59, 62], F: [42, 52, 57, 61, 64],
    B: [35, 54, 57, 61, 62], A: [45, 52, 57, 59, 61],
    E: [40, 55, 59, 62, 66], S: [45, 55, 59, 62, 64],
    D: [38, 54, 57, 61, 64], H: [42, 57, 61, 62, 64]
  };
  const progression = 'GFBAEFGS' + 'HBESDEGS' + 'GFBSEFGS' + 'BEHGBESD';
  // Short call-and-response lines, indexed in swung sixteenths.
  const phrases = {
    G: [[[2,71,4],[8,69,2],[11,66,6]], [[6,74,3],[10,76,2],[12,78,5]]],
    F: [[[6,64,3],[10,69,5]], [[4,76,4],[9,73,3],[12,69,3]]],
    B: [[[0,66,5],[6,69,1],[8,71,7]], [[3,73,2],[6,74,2],[10,69,5]]],
    A: [[[3,73,2],[6,71,2],[9,69,4]], [[2,76,7],[12,73,2],[14,71,4]]],
    E: [[[2,67,2],[5,71,3],[10,74,5]], [[0,76,6],[9,74,2],[12,71,3]]],
    S: [[[0,71,5],[6,69,6]], [[4,64,4],[10,69,4]]],
    D: [[[2,69,3],[6,76,6]], [[0,78,3],[5,76,2],[8,73,2],[10,69,6]]],
    H: [[[2,69,2],[5,73,2],[8,76,6]], [[0,74,5],[10,69,5]]]
  };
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
  function score(i, time) {
    const bar = Math.floor(i / 16), sub = i % 16;
    const key = progression[bar % progression.length], chord = notes[key];
    const section = Math.floor(bar / 8) % 8;
    const breakdown = section === 3 || section === 6;
    const timeS = time + (sub % 2 ? .019 : 0) + jitter(.004);
    const root = chord[0];
    if (sub === 0) {
      // Chords open gradually in stereo, with just enough detuning for a tape-like shimmer.
      for (let k = 1; k < 5; k++) {
        const p = k % 2 ? -.58 : .58;
        voice('pad', chord[k], time + k * .019, beat * 3.8, .024, p, -5);
        voice('pad', chord[k], time + k * .028, beat * 3.8, .021, -p, 5);
        voice('keys', chord[k], time + k * .013, beat * 2.28, .043, p * .55, jitter(3));
      }
      voice('bass', root, time + .009, beat * (breakdown ? 3.25 : 1.64), .108);
    }
    if (!breakdown && sub === 8) voice('bass', root, timeS, beat * 1.15, .091);
    if (!breakdown && sub === 14 && bar % 2 === 0) {
      voice('bass', root + (bar % 4 === 0 ? 12 : 7), timeS, tick * 1.47, .061);
    }
    if (sub === 10 && bar % 4 !== 3) {
      for (let k = 2; k <= 4; k++)
        voice('keys', chord[k], timeS + (4 - k) * .014, beat * .89, .026, .26);
    }
    if ((section === 2 || section === 5 || section === 7) && (sub === 3 || sub === 7 || sub === 12)) {
      voice('keys', chord[sub === 3 ? 2 : sub === 7 ? 3 : 1] + 12, timeS, beat * .6, .024, -.4);
    }
    const take = (Math.floor(bar / 4) + Math.floor(bar / 32)) % 2;
    if (bar % 4 !== 3 && (section !== 6 || bar % 2 === 0)) {
      for (const [at, n, len] of phrases[key][take]) {
        if (at === sub) voice('lead', n, timeS + .017, tick * len, .059 + jitter(.005), -.10, jitter(4));
      }
    }
    const drumGain = breakdown ? .45 : 1;
    if (sub === 0 || (sub === 8 && !breakdown) || (sub === 11 && bar % 2 === 1 && !breakdown))
      drum('kick', timeS, (sub === 11 ? .135 : .211) * drumGain);
    if (sub === 4 || sub === 12)
      drum('snare', timeS + .023, .133 * drumGain, .89 + jitter(.035), -.09);
    if (sub % 2 === 0 && (!breakdown || sub % 4 === 2))
      drum('hat', timeS + .01, (sub % 4 ? .031 : .018) * drumGain, .78 + jitter(.07), .28);
    if (!breakdown && sub === 15 && bar % 4 === 2)
      drum('hat', timeS, .021, .66, -.36);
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

  // Violet FM • interlocking neon synth arpeggios over a half-time pulse.
  const violetChords = [
    [41,53,56,60,63,67], [37,53,56,60,63,68],
    [44,51,55,60,63,68], [39,51,55,58,63,65], [34,53,56,61,65,68]
  ];
  const paths = ['13243542','15432432','12435432','24352431'];
  function violet(i, time) {
    const bar = Math.floor(i / 16), sub = i % 16;
    const c = violetChords['0123014340214301'[bar % 16]];
    const light = bar % 16 >= 12;
    if (!sub) {
      for (let j = 1; j < 5; j++) {
        voice('pad', c[j], time, beat * 3.77, .026, -.65, -7);
        voice('pad', c[j], time, beat * 3.77, .024, .65, 7);
      }
      voice('lead', c[bar % 2 ? 3 : 4] + 12, time, beat * 2.3, .044, -.08);
    }
    if (sub % 2 === 0 && (!light || sub % 4 === 0)) {
      const path = paths[(Math.floor(bar / 2) + bar % 2 + Math.floor(bar / 16)) % paths.length];
      const n = c[path[sub / 2]] + (sub % 6 === 2 ? 12 : 0);
      voice('glass', n, time, beat * .61, .061, sub % 4 ? .42 : -.42);
    }
    if (sub % 4 === 0 && (!light || sub === 0))
      voice('bass', c[0] + (sub === 12 ? 12 : 0), time, beat * (light ? 3.2 : .83), .113);
    if (!sub || (!light && (sub === 6 || sub === 11))) drum('kick', time, .198, .98);
    if (sub === 8) {
      drum('snare', time + .014, .147, .8);
      drum('brush', time + .065, .133, .84, .35);
    }
    if (sub % 4 === 2 || (!light && sub % 4 === 0))
      drum('hat', time, sub % 4 ? .033 : .017, .86, -.24);
  }

  // Skyline FM • swung electric piano, walking bass, brushes and mellow reeds.
  const cityChords = [
    [43,53,58,62,69], [36,52,58,62,69], [41,52,57,60,67], [38,54,60,63,69],
    [40,55,58,62,65], [33,55,58,61,64], [38,53,57,60,64], [34,53,57,62,67]
  ];
  const cityLines = [
    [[0,69,5],[6,67,2],[8,65,4],[14,62,2]],
    [[2,64,2],[4,67,4],[10,70,2],[12,69,4]],
    [[0,67,3],[4,65,6]], [[6,63,2],[8,66,2],[10,69,4]],
    [[2,67,4],[8,65,2],[12,62,4]], [[0,64,4],[6,67,2],[8,70,4],[14,69,2]],
    [[0,65,6],[8,64,2],[10,62,5]], [[4,62,2],[6,65,2],[8,69,5]]
  ];
  function skyline(i, time) {
    const bar = Math.floor(i / 16), sub = i % 16;
    const chart = '0123456701237102';
    const key = chart[bar % chart.length], c = cityChords[key];
    const next = cityChords[chart[(bar + 1) % chart.length]][0];
    const t = time + (sub % 4 === 2 ? .099 : 0) + jitter(.007);
    if (sub % 4 === 0) {
      const line = [c[0], c[0] + (key === '4' ? 6 : 7), c[0] + 12, next + (bar % 2 ? -1 : 1)];
      voice('upright', line[sub / 4], t, beat * .86, sub % 8 ? .095 : .135, -.07);
    }
    if ((bar % 2 ? [2,8,14] : [0,6,12]).includes(sub)) {
      for (let j = 1; j <= 4; j++)
        voice('rhodes', c[j], t + j * .012, (sub === 0 ? 1.7 : .79) * beat,
          (sub < 4 ? .052 : .036) + jitter(.005), -.42 + j * .13);
    }
    if ((bar + Math.floor(bar / 16)) % 4 < 3)
      for (const [at,n,len] of cityLines[key])
        if (sub === at) voice('reed', n, t + .032, len * tick * .85, .061, .19);
    if (sub === 0 || sub === 8) drum('kick', t, .109, .94);
    if (sub === 4 || sub === 12) {
      drum('brush', t + .024, .29, .79, -.29);
      drum('snare', t + .021, .055, 1.08, -.18);
    }
    if (sub % 4 === 0 || sub % 8 === 6) drum('hat', t, sub % 8 === 4 ? .032 : .019, .56, .34);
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

  // Snow Tape • a slow, slightly worn cassette. Low-register cello enters
  // in the second phrase. The beat drops away on the last four bars.
  const tapeChart = [
    [38,53,57,60,64], [34,53,57,60,62], [41,52,57,60,67], [36,52,55,58,62],
    [43,53,58,62,69], [33,52,55,60,62], [36,53,55,58,62]
  ];
  function snowTape(i, time) {
    const bar = Math.floor(i / 16), n = i % 16, c = tapeChart['0123045601234516'[bar % 16]];
    const t = time + (n % 2 ? .047 : 0) + jitter(.005);
    const rest = bar % 16 >= 12, loop = Math.floor(bar / 16);
    if (!n) {
      voice('bass', c[0], t, beat * (rest ? 3 : 1.69), .116);
      for (let j = 1; j <= 4; j++)
        voice('tape', c[j], t + .026 * j, beat * 2.98, .064, (j - 2) * .24);
      if (bar % 8 >= 4) voice('velvet', c[2] - 12, t + .13, beat * 3.56, .046, -.31);
    }
    const run = ['4---3----2---1--','--3-2---4-------','---3--2-----4-3-','--1----2--------'];
    const key = run[(bar + loop) % 4][n];
    if (key !== '-' && (!rest || n < 7)) {
      voice('piano', c[key] + 12, t + .023, .94, .062, -.25);
      voice('tape', c[key] + 12, t + .041, .63, .028, .29, -4);
    }
    if (rest) return;
    if (n === 10) voice('bass', c[0] + 7, t, .79, .09);
    if (n === 0 || n === 10 || (n === 7 && bar % 4 === 2)) drum('kick', t, .201, .89);
    if (n === 4 || n === 12) {
      drum('snare', t + .037, .159, .68);
      drum('brush', t + .04, .23, .59, -.19);
    }
    if (n % 2 === 0 || n === 15) drum('hat', t, n % 4 ? .034 : .017, .51 + jitter(.048), .27);
  }

  // Afterglow • bright city pop with clipped guitar, bass pickups, and a
  // stereo string bridge. The bass alternates between two offbeat figures.
  const glowChart = [
    [38,54,57,61,64], [40,55,59,62,66], [42,57,61,64,68], [35,54,57,62,66],
    [43,54,59,62,69], [33,55,59,61,64], [36,55,59,64,67]
  ];
  function afterglow(i, time) {
    const bar = Math.floor(i / 16), n = i % 16;
    const c = glowChart['0123415042316450'[bar % 16]];
    const t = time + jitter(.004), bridge = bar % 16 >= 12;
    if (!n) for (let j = 1; j < 5; j++) {
      voice('pad', c[j], t, beat * 3.7, bridge ? .039 : .026, -.52, -5);
      voice('pad', c[j], t + .014, beat * 3.8, bridge ? .036 : .024, .52, 5);
    }
    const notes = bar % 2 ? [0,5,7,10,14] : [0,3,6,8,12];
    const b = notes.indexOf(n);
    if (b >= 0 && (!bridge || b % 2 === 0)) {
      voice('bass', c[0] + [0,12,7,0,12][b], t, tick * (bridge ? 3.8 : 2.16), .118);
      if (!b || b === 3) drum('kick', t, .189);
    }
    if ([2,6,9,11,14].includes(n) && !bridge)
      for (let j = 1; j < 4; j++)
        voice('muted', c[j], t + .007 * j, .157, .046, -.36);
    const hooks = ['4--3-2--4-----3-','--2-3--4--2-----','3--2--1---3--2--','4---------3-----'];
    const note = hooks[(bar + Math.floor(bar / 16)) % 4][n];
    if (note !== '-' && (!bridge || n < 8)) {
      voice('polysynth', c[note] + 12, t, beat * .93, .058, .29, -4);
      voice('polysynth', c[note] + 12, t, beat * .86, .032, -.12, 4);
    }
    if (n === 4 || n === 12) drum('snare', t + .009, bridge ? .063 : .15, .95);
    if (n % 2 === 0) drum('hat', t, n % 4 ? .032 : .016, .86, .43);
  }

  // Moon Garden • a quiet 5/4 soundscape, with two interlocking harp parts,
  // soft wind and bells whose answering phrase spans three bars.
  const moonChart = [
    [38,45,54,57,62,66,69], [35,42,50,54,59,62,66], [43,50,54,59,62,66,71],
    [45,52,57,59,64,69,71], [40,47,55,59,62,67,71]
  ];
  function moonGarden(i, time) {
    const bar = Math.floor(i / 20), n = i % 20;
    const c = moonChart['0123042310243023'[bar % 16]];
    const t = time + jitter(.011);
    if (!n) {
      for (let j = 0; j < 5; j++) {
        const x = j % 2 ? -.6 : .6;
        voice('pad', c[j], t + .08 * j, 4.7, j ? .035 : .06, x, x * 7);
        voice('pad', c[j], t + .04 * j, 4.6, j ? .031 : .051, -x, -x * 7);
      }
      drum('surf', t, .181, .61, bar % 2 ? .38 : -.38);
    }
    const path = bar % 2 ? [1,3,2,4,5,3] : [1,2,4,3,5,6];
    const a = [0,3,5,9,12,16].indexOf(n);
    if (a >= 0 && (bar % 4 !== 3 || a < 3))
      voice('harp', c[path[a]], t + .044, 1.52, .081 - .005 * a, a % 2 ? .39 : -.39);
    const motif = [[[0,4],[7,5]], [[4,6],[12,5]], [[2,4]]][bar % 3];
    for (const [at,k] of motif)
      if (at === n) voice('chime', c[k] + 12, t + .11, 1.91, .044, -.24);
    if (bar % 8 >= 3 && (n === 6 || n === 13))
      voice('flute', c[n === 6 ? 5 : 4], t + .08, 1.59, .044, .24);
  }

  // The ten rally mixes have their own harmonic charts, syncopations and
  // soloists. A row is bass, then the four notes of a close chord voicing.
  const summit = [
    [42,57,61,64,68],[38,54,57,61,64],[33,56,59,61,64],[40,56,59,64,66],
    [35,57,61,62,66],[37,56,59,61,64],[40,57,61,62,66],[37,56,59,61,65]
  ];
  const needles = [
    [41,56,60,63,67],[37,56,60,63,65],[44,55,60,63,70],[39,55,58,63,65],
    [34,56,60,61,65],[36,55,58,60,63],[41,56,60,65,68],[39,56,58,61,65]
  ];
  const dusk = [
    [40,55,59,62,66],[36,55,59,62,64],[38,54,57,62,66],[35,54,57,59,62],
    [45,55,59,60,64],[43,55,59,62,69],[40,55,59,64,67],[38,55,57,60,64]
  ];
  const coast = [
    [43,54,57,59,62],[38,54,57,61,64],[40,55,59,62,66],[35,54,57,61,62],
    [45,55,59,62,64],[42,52,57,61,64],[45,55,57,61,64],[36,55,59,62,64]
  ];
  const clouds = [
    [38,53,57,60,64],[34,53,57,60,62],[36,52,55,60,62],[33,52,55,60,64],
    [41,52,57,60,67],[43,53,57,58,62],[36,53,55,58,62],[33,52,55,58,61]
  ];
  // Chord rhythms use sixteenths. The first number of each solo tuple
  // is a subdivision, the second is a chord tone, the last is a gate.
  const mixes = [
    { bpm: 110, chart:summit, changes:'01234516012345171403251461234513', swing:.008,
      keys:'ivory', solo:'prism', bass:'sub', send:.125, feedback:.31, warmth:2960,
      stabs:[[0,3,6,10,14],[0,6,9,12],[0,3,7,10],[0,6,10,14]],
      groove:[[2,5,7,10,14],[2,6,9,11,14]] },
    { bpm: 108, chart:needles, changes:'04132517105243170123012345206712', swing:.014,
      keys:'ivory', solo:'organ', bass:'round', send:.13, feedback:.20, warmth:1950,
      stabs:[[2,5,8,11,14],[2,6,8,14],[0,5,8,11,14],[2,5,11]],
      groove:[[0,3,6,10,14],[0,3,6,11,13,15]],
      soloist:[[[0,3,3],[5,4,4],[12,3,3]],[[2,2,2],[5,3,2],[8,4,6]],[[3,3,2],[6,2,5]],[[0,1,7],[11,2,2],[14,1,2]]] },
    { bpm: 106, chart:sandChords, changes:'00100421001004230402102312401023', swing:.016,
      keys:'organ', solo:'tine', bass:'sub', send:.155, feedback:.28, warmth:1400,
      stabs:[[2,8,11],[3,6,12],[2,6,10],[3,9]],
      groove:[[0,3,6,10,12,15],[0,3,6,9,11,14]],
      soloist:[[[0,1,1],[3,2,2],[6,3,4],[12,4,3]],[[2,4,1],[6,3,2],[9,2,3]],[[2,1,1],[3,3,1],[6,4,2],[9,2,3]],[[2,2,5],[11,1,3]]] },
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
    { bpm: 104, chart:blueChart, changes:'01234567012365170364152301464723', swing:.021,
      keys:'tine', solo:'ivory', bass:'round', send:.115, feedback:.22, warmth:1720,
      stabs:[[0,6,10,13],[2,5,8,14],[2,6,10],[3,6,9,15]],
      groove:[[0,2,5,8,10,13],[0,3,6,8,11,14]],
      soloist:[[[0,1,1],[2,2,2],[5,3,3],[10,4,4]],[[0,4,2],[3,3,1],[5,2,4],[14,1,2]],[[4,2,2],[6,3,2],[8,4,1],[10,3,3]],[[0,4,2],[2,1,5]]] },
    { bpm: 102, chart:coast, changes:'01532046201542060234205645137016', swing:.011,
      keys:'ivory', solo:'tine', bass:'round', send:.184, feedback:.25, warmth:2420,
      stabs:[[0,6,9],[3,8,14],[2,5,10,14],[2,10]],
      groove:[[0,3,6,10,14],[2,6,9,12,15]],
      soloist:[[[2,3,4],[7,4,7]],[[2,4,3],[5,3,2],[10,2,4]],[[3,2,2],[6,3,7],[14,1,3]],[[3,4,3],[8,2,5]]] },
    { bpm: 100, chart:summit, changes:'00450116004542161043124604251453', swing:.017,
      keys:'tine', solo:'organ', bass:'round', send:.185, feedback:.29, warmth:1040,
      stabs:[[2,10],[3,7,14],[6,11],[0,6,14]],
      groove:[[2,6,10,13],[2,5,7,10,14]],
      soloist:[[[0,4,5],[10,3,2],[14,2,4]],[[6,2,4]],[[3,2,3],[10,1,5]],[[2,3,3],[6,4,3]]] },
    { bpm: 110, chart:cityChords, changes:'01230162567401724123076201425672', swing:.020,
      keys:'organ', solo:'ivory', bass:'growl', send:.104, feedback:.21, warmth:1720,
      stabs:[[0,3,6,11],[2,6,11,14],[0,3,8,11],[2,6,10]],
      groove:[[0,3,6,9,11,14],[2,6,8,10,13,15]],
      soloist:[[[1,1,2],[3,2,3],[6,3,5]],[[1,3,3],[6,2,3],[10,4,3]],[[0,2,3],[6,1,2],[9,3,3],[13,4,2]],[[2,3,6],[12,2,2]]] },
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

  // The six expansion cartridges share harmonic changes across sides,
  // but use different scores, instrumentation, groove and tape speeds.
  const [newDrive, newChill] = (() => {
    const chart = [
      [[38,53,57,60,64],[34,53,57,62,65],[41,52,57,60,65],[36,52,55,60,62]],
      [[33,52,57,60,64],[41,53,57,60,65],[36,52,55,60,64],[43,55,59,62,67]],
      [[40,55,59,62,66],[33,55,59,60,64],[38,54,57,60,64],[43,54,59,62,67]],
      [[36,52,55,60,64],[43,50,55,59,62],[33,52,57,60,64],[41,53,57,60,65]],
      [[35,54,59,62,66],[43,55,59,62,67],[38,54,57,62,66],[33,52,57,61,64]],
      [[42,52,57,61,66],[40,52,56,59,64],[38,54,57,61,62],[37,52,56,59,61]]
    ];
    // Bake new instrument ROMs only when needed. A few milliseconds of
    // pick noise, string stretch or detune give each one its own attack.
    function patch(name) {
      if (samples[name]) return;
      const {sin, tanh, exp, min, round} = Math;
      const freq = pitch(60)*tau;
      samples[name]=sample(1.7,t=>{
        const wing=min(1,t*245,(1.7-t)*40), p=freq*t;
        if(name==='arcSaw'){
          const saw=x=>sin(x)+sin(2*x)*.48+sin(3*x)*.32+sin(4*x)*.21+sin(5*x)*.11+sin(6*x)*.05;
          const v=p-.89*(1-exp(-86*t))+.09*sin(t*34);
          return wing*tanh((saw(v)+saw(v*.993)+saw(v*1.006))*.49)*exp(-1.28*t);
        }
        if(name==='arcBit'){
          const pulse=sin(p)+.68*sin(2*p)+.33*sin(3*p)-.15*sin(5*p)-.22*sin(6*p)-.13*sin(7*p);
          return round(12*tanh(pulse*1.22))*wing*exp(-2.2*t)/12;
        }
        if(name==='arcBell'){
          return wing*(.6*sin(p)*exp(-3*t)+.26*sin(p*2.013)*exp(-5*t)+.23*sin(p*3.94)*exp(-7*t)+.1*sin(p*6.37)*exp(-12*t));
        }
        const q=p+.72*(1-exp(-62*t));
        const pick=jitter(.31)*exp(-134*t);
        const wire=pick+.52*sin(q)+.29*sin(2.001*q)+.17*sin(3.008*q)+(.52*sin(4.01*q)+.43*sin(5.02*q)+.18*sin(6.036*q))*exp(-19*t);
        if(name==='arcAmp')return wing*tanh(2.53*(wire+.31*sin(.994*q)+.15*sin(q*2.98)))*exp(-1.8*t);
        if(name==='arcClav')return wing*tanh(1.55*(wire+sin(3*q)*.46*exp(-12*t)))*exp(-7*t);
        return wing*tanh(1.22*wire)*exp(-2.5*t)*(.86+.14*sin(t*31));
      });
    }
    function cartridge(id, fast, bpm, send, feedback, warmth, swing) {
      function play(i, time) {
        const bar=i>>4, n=i&15, m=bar&3, line=bar&7, section=(bar>>3)&7;
        const reentry=!(bar%8)&&!n;
        const fold=section===3||section===6&&line>=4;
        const fill=line===7&&n>=12;
        const answer=!!((bar>>2)&1), alt=!!((section+(bar>>6))&1);
        const c=chart[id][m], root=c[0], fifth=root+7;
        const t=time+(n%2?swing:0);
        const at=(...slots)=>slots.includes(n);
        const hit=(p,g,r=1,x=0,late=0)=>drum(p,t+late,g,r,x);
        const v=(p,k,len,g,x=0,late=0,cents=0)=>voice(p,k,t+late,tick*len,g,x,cents);
        const k=(p,key,len,g,x=0,late=0,cents=0)=>{
          patch(p);keyHit(p,key,t+late,tick*len,g,x,cents);
        };
        function stab(p,len,g,span=.006,shift=0){
          for(let j=1;j<=4;j++) k(p,c[j]+shift,len,g,(j-2.5)*.24,(j-1)*span,j*1.7-4);
        }
        function bed(p='strings',g=.026){
          for(let j=1;j<=4;j++)v(p,c[j],14.6,g,j%2?-.53:.53,.014*j,j%2?-4:4);
        }
        function bass(p,score,g){
          for(const [a,offset,d] of score)if(a===n)v(p,root+offset,d,g*(offset>7?.82:1));
        }
        // Let the rhythm section breathe between the two lead phrases.
        const space=line===4||line===5||bar%32>=20&&bar%32<24;
        function top(p,lines,g,x=.18){
          if(space||fill)return;
          const row=lines[m];
          for(let j=0;j<row.length;j+=3)if(row[j]===n){
            const key=row[j+1],len=row[j+2];
            if(p.startsWith('arc')||p==='prism'||p==='tine')k(p,key,len,g,x,.004);
            else v(p,key,len,g,x,.004);
            if(alt&&len>2)k('tine',key-12,len*.8,g*.37,-x,.019);
          }
        }
        if(reentry && fast)hit('crash',fold?.042:.103,id===0?1.13:.94,.22);
        if(!n&&line===7&&fast)hit('takeoff',.069,1.8/(4*beat),-.17);
        if(!n&&(!fast||fold||id===0||!(bar%2)))bed(fast?'strings':'pad',fast?.022:.03);
        if(fast&&fold&&!n)stab('tine',9,.063,.029);
        if(fast&&fold&&line<4){
          if(!n)v('round',root,13,.131);
          if(n===8)hit('brush',.25,1.15,.22);
          if(n%2===0)k(id===3?'arcBell':'prism',c[1+((n/2+m)%4)]+(n%4?12:0),2.1,.089,n%4?.4:-.4);
          if(n===14&&m===3)hit('snare',.15,.74);
          return;
        }
        if(id===0&&fast){
          // Liquid jungle. A broken ride, backbeat ghosts and clipped
          // pitched snares make the fourth bar tumble into the next.
          const chops=[[0,10],[0,7,10],[0,6,9],[0,3,10,14]][m];
          if(chops.includes(n)&&!fill)hit('kick',.348,1.14);
          if(at(4,12)||fill)hit('snare',fill?.139+(n-12)*.031:.319,1.14+(fill?(n-12)*.093:0),-.07);
          if(at(7,15)&&!fill)hit('snare',.062,1.24,.2);
          if(!(n%2))hit(n===6||n===14?'sizzle':'hat',n%4?.083:.044,1.21,.31);
          if(n%8===3&&alt)hit('shaker',.054,1.1,-.34);
          if(n===11||m===2&&n===2)hit('rim',.051,1.48,-.41);
          if(at(0,6,11))stab('tine',!n?4.7:1.75,!n?.087:.052);
          bass('sub',m%2?[[0,0,6.6],[7,7,1.58],[10,0,4.7]]:[[0,0,9],[10,12,1.6],[13,7,2.4]],.178);
          if(alt&&!n)v('growl',root,8,.066,.12,.02,-8);
          top('prism',[[2,69,3,6,72,2,9,76,6],[1,74,6,10,69,5],[2,72,3,6,69,5,13,67,2],[0,64,5,7,67,2,10,74,5]],.144);
        }else if(id===0){
          // Trip-hop half time, with vinyl air and a trailing reed.
          if(at(0,7,10)||m===3&&n===14)hit('kick',n?.199:.304,.92);
          if(at(4,12))hit('snare',.265,.72,-.16,.031);
          if(at(2,6,11,14))hit('hat',.044,.63,.36);
          if(!(bar%2)&&!n)hit('surf',.19,.73,-.37);
          if(n===3||n===10)hit('brush',.26,.84);
          if(n===0||n===10&&m%2===0)stab('tine',n?2.7:7,n?.052:.082,.018);
          bass('round',[[0,0,5.3],[7,7,1.6],[10,12,2.6],[14,7,1.2]],.13);
          top(alt?'glass':'reed',[[3,64,5,10,69,4],[1,65,6,11,62,3],[0,60,6,8,64,2,11,65,3],[6,67,8]],.079,-.26);
          if(fold&&n%4===2)v('harp',c[n>>2||4]+12,3,.038,.29);
        }else if(id===1&&fast){
          // Eurobeat. Galloping octaves, doubled horn pickups and a
          // stereo saw chorus, with a drum roll before each hook.
          if(n%4===0&&!fill)hit('floor',.286,1.14);
          if(at(4,12)||fill)hit('snare',.235,1.01+(fill?.14*(n-12):0),-.13);
          if(at(4,12)&&!fill)hit('hand',.211,.97,.15,.009);
          if(n%4===2)hit('sizzle',.108,1.18,.34);
          if(n%8===3)hit('hat',.036,1.14,-.27);
          if(at(2,3,6,10,11,14)&&!fill)v('growl',root+(n%4===2?12:0),at(6,14)?1.4:.82,n%4===2?.145:.11);
          if(at(2,6,10,14))stab('brass',1.33,.047);
          if(alt&&n%2===0)k('ivory',c[1+(n/2%4)]+12,1.6,.062,-.35);
          top('arcSaw',[[0,76,2,3,76,1,5,74,1,6,72,3,10,69,2,13,72,2],[0,77,5,6,76,2,9,72,3,12,69,3],[0,67,2,3,72,3,6,76,2,10,79,5],[0,79,2,2,77,2,5,74,4,10,71,2,13,74,2]],.135);
          if(at(13,15)&&m===3)k('brass',n===13?62:67,1,.087,-.3);
        }else if(id===1){
          // Italo disco. Glass bells answer the warm octave bass.
          if(!(n%4))hit('kick',.23,.99);
          if(at(4,12))hit('hand',.277,.88,.13,.01);
          if(n%4===2)hit('hat',.05,.75,-.3);
          if(n===15&&m===3)hit('clay',.094,1.34,.33);
          if(!(n%2))v('round',n%4?root+12:root,1.53,n%4?.101:.135);
          if(!n||at(7,11)&&!fold)stab('prism',n?1.7:4.7,n?.045:.073);
          if((n%4===3||m===3&&n%4===1)&&!fold)k('arcBell',c[[2,3,4,2,1,2,3,1][n>>1]]+12,1.92,.066,n%4===1?.4:-.41);
          top('polysynth',[[0,69,5,8,72,6],[2,69,2,5,65,7],[0,64,7,10,67,3],[1,71,5,9,74,6]],.094);
        }else if(id===2&&fast){
          // French touch. Re-cut a clavinet chord into upstrokes. Muted
          // gaps before the downbeats keep the kick out in front.
          if(!(n%4)&&!fill)hit('floor',.311,.97);
          if(at(4,12))hit('hand',.315,1.16,.06,.008);
          if(n%4===2)hit('sizzle',.112,1.032,.3);
          if(n%8===3||alt&&n===13)hit('shaker',.084,.89,-.29);
          if(fill)hit('clay',.118,1.63-(n-12)*.19,n%2?.28:-.24);
          const chop=(m%2?[2,5,7,10,14]:[1,3,6,9,11,14]).indexOf(n);
          if(chop>=0&&!fill){
            stab('arcClav',n%4===2?1.76:.71,n%4===2?.099:.075,.004);
            k('organ',c[3]+12,1.4,.046,-.42,.009);
          }
          bass('growl',m%2?[[0,0,1.5],[3,12,1.1],[6,7,2.6],[10,0,2.4],[14,12,1.71]]:[[0,0,2.5],[5,7,2.1],[8,12,.9],[10,0,4.3]],.158);
          top('prism',[[2,71,3,6,74,2,10,76,4],[3,72,3,7,71,2,11,69,4],[2,66,2,5,69,2,9,72,2,13,74,2],[1,71,5,9,67,5]],.144);
        }else if(id===2){
          // Neo soul. Backbeat laid behind the grid, bass answering the
          // Rhodes and a dry upper melody just ahead of the snare.
          if(at(0,3,10)||n===13&&alt)hit('kick',n?.192:.262,.95);
          if(at(4,12))hit('snare',.201,.838,-.13,.027);
          if(n%2===0)hit('hat',n%4?.039:.022,.86,.27);
          if(at(7,15))hit('rim',.062,.83,-.3);
          if(at(0,7,11)){
            for(let j=1;j<5;j++)v('rhodes',c[j],n?2.7:6,n?.041:.071,(j-2.5)*.24,.015*j);
          }
          bass('upright',[[0,0,5.5],[6,12,1.33],[8,7,2.7],[13,0,2]],.181);
          top('tine',[[1,67,2,4,71,4,9,74,3],[3,72,3,8,64,4,13,67,2],[5,69,4,11,66,4],[0,62,2,4,66,2,7,67,6]],.134);
          if(fold&&!n)v('reed',c[3]+12,10,.052,.25);
        }else if(id===3&&fast){
          // Chip sprint. Alternate pulse duty, triangle octave runs,
          // quantised arpeggios and bit-crushed bursts of noise.
          if(at(0,6,8)||alt&&n===11)hit('kick',.257,1.39);
          if(at(4,12)||fill)hit('snare',fill?.127:.21,1.51);
          if(!(n%2))hit('hat',.032,1.37,.28);
          if(!(n%4))v('round',root,2.4,.142);
          if(n%4===2)k('arcBit',root+12+(n===10?7:0),1.05,.075,-.12);
          const seq=alt?[1,2,3,4,3,2,1,2]:[2,3,4,3,1,3,2,3];
          if(!fill&&(!(n%2)||(m===3&&n===15))){
            k('arcBit',c[seq[n>>1]]+(n===15?12:0),.88,.036,n%4?.38:-.38);
          }
          top('arcBit',[[0,72,2,3,76,2,6,79,3,10,76,2,12,74,1,14,72,2],[0,71,3,4,74,2,7,79,2,10,83,4],[0,81,3,4,76,2,6,72,2,9,69,2,12,72,3],[0,77,4,6,76,2,8,72,3,12,69,3]],.084);
        }else if(id===3){
          // Music box. Brass combs, clockwork and a brushed wooden lid.
          // Unequal gaps in the ostinato stretch the bars over the pulse.
          if(!n)v('piano',root+12,12,.083,-.18);
          if(n===8)v('harp',fifth+12,6,.053,.31);
          if(at(0,6,9,14)){
            const idx=[0,6,9,14].indexOf(n);
            k('arcBell',c[(alt?[1,3,4,2]:[2,4,3,1])[idx]],6,.123,idx%2?.42:-.42);
          }
          if(n%4===2)hit('rim',.016,n%8===2?1.71:1.04,-.36);
          if(!n&&line===0)hit('surf',.17,.54,.24);
          top('arcBell',[[0,79,6,8,76,3,12,72,4],[1,74,6,10,71,4],[0,72,3,4,76,6,12,69,4],[0,65,8,10,69,5]],.144);
          if(alt&&n===12)v('chime',c[4]+12,6,.03,.35);
        }else if(id===4&&fast){
          // Two independently detuned electric guitars play a palm-muted
          // pattern into an open power chord at the end of each phrase.
          if(at(0,3,8,10)||m===3&&n===6)hit('kick',.325,1.15);
          if(at(4,12))hit('snare',.352,.9,.09);
          if(at(4,12))hit('hand',.119,.78,-.18,.013);
          if(n%2===0)hit(n===14?'sizzle':'hat',n%4?.067:.046,.91,-.28);
          if(fill)hit('clay',.19,1.24-.13*(n-12),.47-.27*(n-12));
          const riff=alt?[0,2,3,6,8,11,14]:[0,3,6,8,10,12,14];
          if(riff.includes(n)&&!fill){
            const open=n===0||n===6||n===11;
            const len=open?2.45:.73;
            v('growl',n===14?fifth:root,len+.19,.121);
            for(const x of [-.61,.61]){
              k('arcAmp',root+12,len,open?.063:.047,x,x<0?0:.012,x*9);
              k('arcAmp',root+19,len,.043,x,x<0?.008:.017,-x*7);
            }
          }
          top('arcAmp',[[0,66,2,3,69,2,6,71,4,12,74,3],[0,71,6,8,67,3,12,66,3],[0,62,3,4,66,4,10,69,4],[1,73,4,7,69,3,11,64,5]],.136,-.03);
        }else if(id===4){
          // Surf ballad. Picked low strings against a single tremolo
          // guitar, with a second, slightly flat neck in the distance.
          if(at(0,10))hit('kick',.234,.91);
          if(at(4,12))hit('brush',.37,.99,.14);
          if(at(2,6,10,14))hit('shaker',.066,.79,-.23);
          if(!line&&!n)hit('surf',.212,.64);
          bass('bass',[[0,0,6.6],[8,7,6]],.118);
          if(!n||n===7||n===12)stab('arcTwang',n?2.14:5.7,n?.047:.069,.016);
          if(at(2,6,10,14))v('nylon',c[(alt?4-(n>>2):1+(n>>2))],2.7,.055,-.43);
          top('arcTwang',[[0,59,3,4,62,3,8,66,7],[1,67,5,8,62,3,12,59,4],[0,57,4,6,62,4,12,66,4],[1,64,7,10,61,4]],.178,.32);
          if(alt&&n===0)k('arcTwang',c[4]+12,6,.06,-.48,.027,-12);
        }else if(fast){
          // Dub breaks. Half-bar bass drops, pitched clay fills and
          // off-beat drawbar stabs that ricochet from speaker to speaker.
          if(at(0,3,8,10)||n===14&&alt)hit('floor',.286,.88);
          if(at(4,12))hit('snare',.301,.88,-.09,.009);
          if(at(7,11,15))hit('rim',.066+.009*m,1.14,.36);
          if(n%2===0)hit(n===6?'sizzle':'hat',.062,.83,-.27);
          if(fill)hit('clay',.13,1.37-(n-12)*.165,(n-13.5)*.24);
          if(at(2,6,10,14)&&!(answer&&n===6))stab('organ',1.18,.071);
          bass('sub',m%2?[[0,0,2.4],[5,7,1.6],[8,0,5.6],[14,12,1.5]]:[[0,0,5.8],[7,12,1.6],[10,7,1.65],[13,0,2.5]],.197);
          if(n===2||n===10&&alt)k('arcClav',c[3],1.7,.107,n===2?-.49:.49);
          top('reed',[[3,69,4,8,68,2,11,66,4],[2,64,5,9,59,6],[1,62,3,5,66,3,10,69,5],[1,68,8,12,64,3]],.109);
        }else{
          // Roots dub. One-drop rhythm. Echoed rim and guitar upstrokes
          // hang in the empty first beat instead of a four-on-the-floor.
          if(n===8){hit('kick',.334,.87);hit('rim',.128,.72,.16,.012)}
          if(at(2,6,10,14))hit('hat',.039,.77,.24);
          if(at(5,11,15)&&alt)hit('shaker',.088,.88,-.32);
          if(n===12&&m%2)hit('clay',.113,.87,-.36);
          if(at(2,6,10,14)&&(!fold||n===6||n===14)){
            stab('arcTwang',.85,.069,.004);
            if(alt)k('organ',c[3]+12,1.16,.058,-.32,.014);
          }
          bass('round',m%2?[[0,0,3.8],[6,7,1.34],[9,0,4.8]]:[[1,0,3.4],[5,12,2.4],[9,7,2.5],[13,0,2.61]],.159);
          top('flute',[[0,61,6,9,66,4],[4,64,3,10,68,5],[3,69,7,12,66,4],[0,64,8,11,61,3]],.084);
          if(n===14&&m===3)k('prism',c[4]+12,2.76,.083,.46);
        }
      }
      return {bpm,play,send,feedback,warmth};
    }
    return [[
      cartridge(0,true,120,.17,.34,1680,.006),
      cartridge(1,true,118,.104,.23,2830,0),
      cartridge(2,true,108,.091,.18,1880,.014),
      cartridge(3,true,112,.108,.19,1930,0),
      cartridge(4,true,116,.076,.24,2100,.003),
      cartridge(5,true,100,.216,.36,1420,.019)
    ],[
      cartridge(0,false,78,.21,.33,1080,.029),
      cartridge(1,false,92,.158,.29,1660,.008),
      cartridge(2,false,76,.143,.24,1190,.039),
      cartridge(3,false,68,.284,.39,818,.012),
      cartridge(4,false,84,.238,.34,1220,.012),
      cartridge(5,false,70,.307,.437,941,.022)
    ]];
  })();

  mixes.push(...newDrive);stations.push(...newChill);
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
  // Old echoes finish at their original pitch when the tempo changes.
  let sends, previous;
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
  function changeBeat(next) {
    // All scheduled notes keep their timestamps. Start the new grid on
    // the next unscheduled quarter note without resetting the song.
    previous = {beat,downbeat,until:when};
    retiring.push({end:when + beat*4, channels:sends});
    beat = next;
    tick = beat/4;
    downbeat = when;
    echoes();
  }

  // Each station has its own delay lines. Fade the entire outgoing signal,
  // including pending notes and tails, while the car and road remain audible.
  function tune(now) {
    if (channels) {
      bus.gain.setTargetAtTime(0, now, .052);
      retiring.push({ end: now + .45, channels:channels.concat(sends) });
    }
    previous = null;
    active = selected;
    currentHouse = house;
    const station = program = currentHouse ? mixes[active] : stations[active];
    beat = 60 / tempo(active,currentHouse);
    tick = beat / 4;
    step = 0;
    downbeat = when = now + .045;
    bus = gain(channels ? 0 : 1, mix);
    bus.gain.setTargetAtTime(active===13?(currentHouse?1.19:1.39):1, now, .061);
    padBus = lowpass(station.warmth, bus);
    channels = [bus,padBus];
    echoes();
  }
  function schedule() {
    const now = ctx.currentTime;
    for (let i=retiring.length-1;i>=0;i--) {
      if (retiring[i].end>now) continue;
      for (const node of retiring[i].channels) node.disconnect();
      retiring.splice(i,1);
    }
    if (selected !== active || currentHouse !== house) tune(now);
    if (when < now) {
      // Preserve the grid if a busy render frame holds up the scheduler.
      const missed = Math.ceil((now + .018 - when) / tick);
      step += missed; when += missed * tick;
    }
    const next = 60 / tempo(active,currentHouse);
    while (when < now + .39) {
      if (beat!==next && step%4===0) changeBeat(next);
      (currentHouse && active<10 ? houseStep : program.play)(step++, when);
      when += tick;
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
    filter = lowpass(8700, limiter);
    mix = gain(.88, filter);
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
    filter.frequency.setTargetAtTime(8700 - tunnel * 5500, lastDrive, .22);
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
    get bpm() { return tempo(selected); },
    get phase() {
      if (!enabled || paused || !ctx || !program) return 0;
      const now = ctx.currentTime;
      const elapsed = previous && now<previous.until
        ? Math.max(0,now-previous.downbeat)/previous.beat
        : Math.max(0,now-downbeat)/beat;
      return elapsed - Math.floor(elapsed);
    },
    restorePlayback(on, hold) {
      enabled = on;
      paused = hold;
      autoplay();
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
