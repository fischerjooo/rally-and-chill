'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {setImmediate:flush}=require('node:timers/promises');
const {game,near}=require('./fixtures/game.cjs');

// Advance the audio clock independently of the game's frame rate. Empty
// buffers and inert nodes exercise scheduling without rendering any audio.
async function deck(index=0,hold=false){
  const drive=game({unlocked:true,data:{earned:3e6,song:{index}}});
  const {window:w,Radio:r}=drive,requests=[],starts=[],timers=new Map();
  const param={setTargetAtTime(){},cancelScheduledValues(){},setValueAtTime(){},
    linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
  const node=()=>({connect(){},disconnect(){},setPeriodicWave(){},
    frequency:param,detune:param,gain:{...param},playbackRate:{},Q:{},delayTime:{},
    threshold:{},knee:{},ratio:{},
    start(at,offset){if(this.buffer?.duration)starts.push(Object.assign(this,{at,offset}))},
    stop(at){this.end=at}
  });
  const ctx={
    state:'running',currentTime:0,
    async resume(){this.state='running'},async suspend(){this.state='suspended'},
    createBuffer:()=>({getChannelData:()=>[]}),createPeriodicWave(){},
    createGain:node,createOscillator:node,createBufferSource:node,createDelay:node,
    createDynamicsCompressor:node,createBiquadFilter:node,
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
  if(!hold&&r.tracks[index].file){requests[0].finish();await tick()}
  await tick(.1);
  return {drive,r,starts,requests,tick,to:s=>tick(s-r.snapshot().seconds)}
}

for(const [index,plays,next] of [[0,2,1],[13,3,14],[17,2,0]])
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
    assert.equal(requests.length,r.tracks[next].file?2:1);
    if(r.tracks[next].file){
      assert.equal(requests[1].file,r.tracks[next].file);
      requests[1].finish()
    }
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
  assert.equal(r.current,2);assert(r.banner.fallback)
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

test('missing and incomplete recordings fall back locally, slow downloads keep playing',async()=>{
  const {r,requests,to,tick}=await deck(0,true);
  requests[0].finish(0);await tick();await tick(.1);
  assert.equal(r.current,2);assert(r.banner.fallback);
  const end=r.duration*r.tracks[2].plays;
  await to(end-5);await to(end+.6);
  assert(!requests[1].signal.aborted);
  assert.equal(r.current,2);
  requests[1].finish();await tick();
  assert.equal(r.current,3);
  r.choose(5);await tick();
  requests[2].finish(1);await tick();
  assert.equal(r.current,6);assert(!r.loading);
  r.choose(0);await tick();
  requests[3].finish();await tick();
  assert.equal(r.current,0);assert(!r.banner.fallback)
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
  const {r,drive,requests,starts,to,tick}=await deck(13);
  drive.Trip.data.tree[7]=1;
  drive.play(45,1);
  assert.notEqual(r.station,0);assert.equal(r.index,13);
  await to(r.duration+1);
  r.setVolume(.37);r.seek(.68);await tick(.1);
  assert.equal(requests.length,1);assert.equal(r.banner.serial,1);
  near(starts[1].offset,.68*r.duration);
  drive.Trip.save();
  const restored=drive.reload(60).Radio;
  assert.equal(restored.index,13);assert.equal(restored.lap,2);
  near(restored.position,r.position);near(restored.volume,.37)
});
