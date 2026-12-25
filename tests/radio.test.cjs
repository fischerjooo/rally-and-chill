'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {setImmediate:flush}=require('node:timers/promises');
const {game,near}=require('./fixtures/game.cjs');

// Advance the audio clock independently of the game's frame rate. Empty
// buffers and inert nodes exercise scheduling without rendering any audio.
async function deck(index=0,hold=false){
  const drive=game({unlocked:true,data:{earned:3e6,wallet:3e6}});
  for(let i=18;i<26;i++)assert(drive.Trip.buySong(i));
  drive.Radio.choose(index);
  const {window:w,Radio:r}=drive,requests=[],starts=[],timers=new Map();
  const param={setTargetAtTime(v){this.value=v},cancelScheduledValues(){},setValueAtTime(){},
    linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
  const node=()=>({connect(){},disconnect(){},setPeriodicWave(){},
    frequency:{...param},gain:{...param},Q:{},
    threshold:{},knee:{},ratio:{},
    start(at,offset){if(this.buffer?.duration)starts.push(Object.assign(this,{at,offset}))},
    stop(at){this.end=at}
  });
  const motor=node(),filters=[];
  const ctx={
    state:'running',currentTime:0,
    async resume(){this.state='running'},async suspend(){this.state='suspended'},
    createBuffer:()=>({getChannelData:()=>[]}),createPeriodicWave(){},
    createGain:node,createOscillator:()=>motor,createBufferSource:node,
    createDynamicsCompressor:node,createBiquadFilter(){const f=node();filters.push(f);return f},
    async decodeAudioData(duration){return {duration,numberOfChannels:0,sampleRate:48000}}
  };
  let schedule;
  Object.assign(w,{
    AudioContext:class{constructor(){return ctx}},AbortController,
    setInterval(fn){return schedule=fn},clearInterval(){schedule=null},
    setTimeout(fn,ms){timers.set(fn,ms/1000);return fn},clearTimeout(fn){timers.delete(fn)},
    fetch:(file,{signal})=>new Promise((resolve,reject)=>{
      const {seconds}=r.tracks.find(t=>t.file===file);
      requests.push({file,signal,reject,finish(duration=seconds,body=async()=>duration){
        resolve({ok:duration>0,arrayBuffer:body})
      }})
    })
  });
  async function tick(seconds=0){
    await flush();
    if(ctx.state==='running')ctx.currentTime+=seconds;
    for(const [fn,left] of timers){
      if(left>seconds)timers.set(fn,left-seconds);
      else {timers.delete(fn);fn()}
    }
    schedule?.();await flush()
  }
  w.emit('pointerdown');await tick();
  if(!hold){requests[0].finish();await tick()}
  await tick(.1);
  return {ctx,drive,r,motor,filters,starts,requests,tick,to:s=>tick(s-r.snapshot().seconds)}
}

for(const [index,plays,next] of [[0,2,1],[7,3,8],[8,3,9],[9,2,10],[19,3,20],[25,3,0]])
  test('track '+index+' loops '+plays+' times before fading into '+next,async()=>{
    const {r,requests,starts,to,drive}=await deck(index);
    const span=r.duration,end=plays*span;
    assert.equal(r.current,index);
    assert.equal(starts[0].loop,true);near(starts[0].loopEnd,span);
    for(let i=1;i<plays;i++){
      await to(i*span+.3);
      assert.equal(r.lap,i+1);near(r.position,.3)
    }
    await to(end-13);
    assert.equal(starts.length,1);
    assert.deepEqual(requests.map(q=>q.file),[r.tracks[index].file]);
    await to(end-11);
    assert.equal(requests.length,2);
    assert.equal(requests[1].file,r.tracks[next].file);
    requests[1].finish();
    await to(end-1);
    assert.equal(r.current,index);assert.equal(r.banner.serial,1);
    await to(end-.8);
    assert.equal(r.current,next);assert.equal(r.banner.serial,2);
    near(starts[0].end-starts[0].at,end);
    assert.equal(drive.window.document.getElementById('now-playing').textContent,'Now playing '+r.tracks[next].title)
  });

test('skipping cancels a stale download even if its response arrives last',async()=>{
  const {r,requests,starts,tick}=await deck(0,true);
  assert(r.loading);
  r.skip(1);await tick();
  assert(requests[0].signal.aborted);
  requests[1].finish();await tick();
  requests[0].finish();await tick();
  assert.equal(r.current,1);assert(!r.loading);
  assert.equal(starts.length,1);assert.equal(r.banner.serial,1)
});

test('a stalled request times out after ten seconds and releases the player',async()=>{
  const {r,requests,tick}=await deck(0,true);
  const {signal,reject}=requests[0];
  signal.addEventListener('abort',()=>reject(signal.reason));
  await tick(9.8);
  assert(r.loading);assert(!signal.aborted);
  await tick(.2);await tick();
  assert(signal.aborted);assert(!r.loading);
  assert.equal(r.current,-1);assert(r.unavailable);assert.equal(r.banner,null)
});

test('a responsive server can stream the song over a slower connection',async()=>{
  const {r,requests,tick}=await deck(0,true);
  let release;
  const body=new Promise(resolve=>{release=resolve});
  requests[0].finish(undefined,()=>body);
  await tick(18);
  assert(!requests[0].signal.aborted);
  assert(r.loading);
  release(r.tracks[0].seconds);await tick();
  assert.equal(r.current,0);assert(!r.loading)
});

test('missing or incomplete MP3s skip to the next recording, even across a slow transfer',async()=>{
  const {r,requests,to,tick}=await deck(0,true);
  requests[0].finish(0);await tick();
  requests[1].finish(1);await tick();
  requests[2].finish();await tick();
  assert.equal(r.current,2);
  assert.equal(r.tracks[r.current].title,'Midnight Ridge');
  const end=r.duration*r.tracks[2].plays;
  await to(end-5);await to(end+.6);
  assert(!requests[3].signal.aborted);
  assert.equal(r.current,2);
  requests[3].finish();await tick();
  assert.equal(r.current,3)
});

test('if all MP3s fail, stop after one pass and recover on reconnect',async()=>{
  const {r,requests,tick,drive,starts}=await deck(0,true);
  for(let i=0;i<r.tracks.length;i++){
    requests[i].finish(0);await tick()
  }
  await tick(1800);
  assert.equal(requests.length,r.tracks.length);
  assert.equal(r.current,-1);
  assert(r.unavailable);
  assert.equal(starts.length,0);
  drive.window.emit('online');await tick();
  requests[r.tracks.length].finish();await tick();
  assert.equal(r.current,0);assert(!r.unavailable)
});

test('offline rotation uses only cached MP3s and loops the last one if isolated',async()=>{
  const {r,requests,tick,to,drive,starts}=await deck();
  const saved=new Set([3,5]);
  const checked=[];
  drive.window.navigator={onLine:false};
  drive.window.caches={async match(file){
    checked.push(file);
    const index=r.tracks.findIndex(t=>t.file===file);
    if(saved.has(index))return {arrayBuffer:async()=>r.tracks[index].seconds}
  }};
  r.skip(1);await tick();
  assert.equal(r.current,3);
  assert.deepEqual(checked,Array.from(r.tracks.slice(1,4),t=>t.file));
  await to(r.duration*2-8);await to(r.duration*2-.5);
  assert.equal(r.current,5);
  saved.delete(3);
  await to(r.duration*2-8);
  const once=checked.length;
  await tick(20);await tick(199);
  assert.equal(r.current,5);
  assert.equal(starts.length,3);
  assert.equal(checked.length,once);
  assert.equal(requests.length,1);
  assert(!r.unavailable);
  drive.window.navigator.onLine=true;
  drive.window.emit('online');await tick();
  requests[1].finish();await tick();
  assert.equal(r.current,6)
});

test('Previous searches backwards through offline recordings',async()=>{
  const {r,requests,tick,drive}=await deck(7);
  drive.window.navigator={onLine:false};
  drive.window.caches={async match(file){
    const t=r.tracks.find(track=>track.file===file);
    if(t===r.tracks[0]||t===r.tracks[2])return {arrayBuffer:async()=>t.seconds}
  }};
  r.skip(-1);await tick();
  assert.equal(r.current,2);
  assert.equal(requests.length,1)
});

test('rally shifts change engine pitch and sliding on gravel changes tyre sound',async()=>{
  const {r,drive,motor,filters,tick}=await deck();
  assert(drive.Rally.start(0,false));
  const s=drive.Rally.state;
  const run=async(revs,surface,slip)=>{
    Object.assign(s,{revs,surface,slip});
    await tick(.1);r.setDrive(83);
    return [motor.frequency.value,filters.at(-1).frequency.value]
  };
  const [high,dry]=await run(.95,'tarmac',0);
  const [low,loose]=await run(.65,'gravel',0);
  const [,slide]=await run(.65,'gravel',.5);
  assert(high>low);
  assert(dry<loose&&loose<slide);
  assert.equal(r.current,0)
});

test('v1.10 mixed playlists migrate to MP3 filenames with the right playhead',()=>{
  const slots=[0,1,3,5,7,9,11,13,15,17];
  for(let index=0;index<18;index++){
    const tab=game({unlocked:true,data:{song:{index,seconds:60,volume:.31},music:false}});
    const r=tab.Radio;
    assert.equal(r.index,slots.findIndex(i=>i>=index));
    assert.equal(r.position,slots.includes(index)?60:0);
    assert.equal(r.volume,.31);
    assert(!r.playing);
    tab.Trip.save();
    const song=tab.saved().song;
    assert.equal(song.file,r.tracks[r.index].file);
    assert(!('index' in song));
    assert.equal(tab.reload().Radio.index,r.index)
  }
  const stale=game({data:{song:{file:'missing',seconds:80}}}).Radio;
  assert.equal(stale.index,0);assert.equal(stale.position,0)
});

test('mute and pause freeze playback without reloading or announcing the song again',async()=>{
  const {r,drive,requests,tick}=await deck();
  for(const mute of [false,true]){
    const change=on=>mute?drive.window.toggleRadio():drive.setPause(on);
    await change(true);await tick(.3);
    const at=r.position;
    await tick(40);near(r.position,at);assert.equal(r.banner,null);
    await change(false);await tick(2);
    near(r.position,at+2);assert.equal(r.banner.serial,1)
  }
  assert.equal(requests.length,1)
});

test('Auto DJ preserves the song and a seek preserves the lap and volume across saves',async()=>{
  const {r,drive,requests,starts,to,tick}=await deck(7);
  drive.Trip.data.tree[7]=1;
  drive.play(45,1);
  assert.notEqual(r.station,0);assert.equal(r.index,7);
  await to(r.duration+1);
  r.setVolume(.37);r.seek(.68);await tick(.1);
  assert.equal(requests.length,1);assert.equal(r.banner.serial,1);
  near(starts[1].offset,.68*r.duration);
  drive.Trip.save();
  const restored=drive.reload(60).Radio;
  assert.equal(restored.index,7);assert.equal(restored.lap,2);
  near(restored.position,r.position);near(restored.volume,.37)
});

test('ratchet effects respect pause and prioritise a win over rapid presses',async()=>{
  const {ctx,r,tick}=await deck();
  const ends=[];
  ctx.createOscillator=()=>({frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},
    connect(){},start(){},stop(at){ends.push(at)}});
  r.feedback(false,true);r.feedback(true);
  assert.equal(ends.length,1);near(ends[0]-ctx.currentTime,.14);
  await tick(.2);r.feedback(true);
  assert.equal(ends.length,2);near(ends[1]-ctx.currentTime,.07);
  r.feedback(false,true);assert.equal(ends.length,3);
  await tick(.2);r.setPaused(true);r.feedback(false);
  assert.equal(ends.length,3)
});
