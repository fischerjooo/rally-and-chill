/* Rally & Chill • the soundtrack consists exclusively of the supplied MP3s. */
(() => {
  'use strict';
  let selected=0, ctx, output, music, motor, road, rumble, tyreFilter, filter;
  let lastClick=-1;
  let speed=92, tunnel=0, lastDrive=-1;
  let enabled=true, paused=true, suspendTimer, scheduler;
  let volume=.84, live, pending, decoder, banner=null, serial=0, waiting=false;
  const retiring=[];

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
  // A station is part of the postcard collection. Auto DJ can move
  // the dial without interrupting the song playing over it.
  const recording = (title, file, bpm, frames) =>
    ({title,file,bpm,seconds:frames/48000,plays:frames<48000*170?3:2});
  const tracks = [
    recording('Velocity Drift','music/velocity-drift.mp3',87,10593103),
    recording('Speed Trial','music/speed-trial.mp3',110,11729455),
    recording('Midnight Ridge','music/midnight-ridge.mp3',120,8832000),
    recording('Street Arcade','music/street-arcade.mp3',96,9480000),
    recording('Midnight Drift','music/midnight-drift.mp3',88,8378182),
    recording('Ridge Racer','music/ridge-racer.mp3',120,8448000),
    recording('Blue Bird Flight','music/blue-bird-flight.mp3',120,9600000),
    recording('Street Deck','music/street-deck.mp3',120,5760000),
    recording('Apex Shift','music/apex-shift.mp3',135,5461333),
    recording('Speed Rally','music/speed-rally.mp3',85,8673882),
    recording('Cyber Scene','music/cyber-scene.mp3',115,10728448),
    recording('Daybreak','music/daybreak.mp3',130,6523904),
    recording('Distant Surface','music/distant-surface.mp3',128,8852480),
    recording('Drifting Currents','music/drifting-currents.mp3',88,10541056),
    recording('Dusty Groove','music/dusty-groove.mp3',120,8627200),
    recording('Fast Rally','music/fast-rally.mp3',152,4661248),
    recording('Funk Royale','music/funk-royale.mp3',118,9498624),
    recording('Human Unity','music/human-unity.mp3',143,11806720),
    recording('Keep It Up','music/keep-it-up.mp3',88,10128384),
    recording('Kick Drum Pulse','music/kick-drum-pulse.mp3',120,7784448),
    recording('Atmospheric Drift','music/atmospheric-drift.mp3',109,9735168),
    recording('Cyber Pulse','music/cyber-pulse.mp3',88,9147392),
    recording('Dark Flow','music/dark-flow.mp3',120,9296896),
    recording('Drift Away','music/drift-away.mp3',78,8011776),
    recording('Glitch Dream','music/glitch-dream.mp3',167,11022336),
    recording('Resonant Horizon','music/resonant-horizon.mp3',87,6705152)
  ];
  const presets=[0,4,9,2,4,3,6,0,3,6,8,1,7,2,5,9];
  const featured=station=>presets[station];
  const wrap = i => (i%tracks.length+tracks.length)%tracks.length;
  const valid = i => Number.isInteger(i) && !!tracks[i];
  const available = i => valid(i) && Trip.ownsSong(i);
  function nextSong(i,direction){
    do i=wrap(i+direction);while(!available(i));
    return i
  }
  const length = i => tracks[i].seconds;
  let request={index:0,offset:0};
  const intent = () => request?.index ?? live.index;
  const elapsed = () => live ? Math.max(0,ctx.currentTime-live.origin) : 0;
  const cursor = () => request ? request.offset : elapsed();
  const duration = () => request ? length(request.index) : live.duration;
  const lap = () => Math.min(tracks[intent()].plays,1+Math.floor(cursor()/duration()));
  const position = () => cursor()%duration();
  // The filename is stable across playlist edits. A single cached track
  // can be running beyond its final lap while the player is offline.
  const snapshot = () => ({file:tracks[intent()].file,seconds:(lap()-1)*duration()+position(),volume});
  function setVolume(value) {
    if(Number.isFinite(value))volume=Math.max(.05,Math.min(1,value));
    if(music)music.gain.setTargetAtTime(volume,ctx.currentTime,.025);
    return volume
  }

  // On a first install, let the worker take control so the initial song
  // can be replayed offline. Music never delays the first driving frame.
  async function controlled(signal) {
    const sw=window.navigator?.serviceWorker;
    if(!sw || sw.controller || window.location?.protocol==='file:' || document.documentElement?.hasAttribute('data-development'))return;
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

  async function recordingBytes(file,abort,localOnly){
    // The optional standalone HTML embeds the MP3s. Published builds
    // contain no embedded bytes and fetch only when a song is due.
    const embedded=document.getElementById(file)?.textContent;
    if(embedded){
      if(Uint8Array.fromBase64)return Uint8Array.fromBase64(embedded).buffer;
      const raw=atob(embedded),bytes=new Uint8Array(raw.length);
      for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
      return bytes.buffer
    }
    if(localOnly){
      // Exact URLs keep the preview and main release collections distinct.
      const saved=await window.caches?.match(file);
      if(!saved)return null;
      return saved.arrayBuffer()
    }
    // A mobile MP3 transfer can take much longer than the initial response.
    const expire=()=>abort.abort();
    let timeout=setTimeout(expire,10000);
    try{
      const response=await fetch(file,{signal:abort.signal,mode:'same-origin'});
      if(!response.ok)return null;
      clearTimeout(timeout);
      timeout=setTimeout(expire,60000);
      return await response.arrayBuffer()
    }finally{clearTimeout(timeout)}
  }

  // A decoder may outlive a cancelled request. Queue decodes to avoid
  // multiple large PCM allocations when the user skips songs rapidly.
  let decoding=Promise.resolve();
  function decode(job,t,bytes) {
    const run=async()=>{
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
    const result=decoding.then(run);
    decoding=result.catch(()=>{});
    return result
  }
  async function load(job) {
    await controlled(job.abort.signal);
    let localOnly=window.navigator?.onLine===false||window.location?.protocol==='file:';
    // At most one pass. A missing file is skippable. A network failure
    // switches the rest of the search to the on-device collection.
    for(let n=0;n<tracks.length&&pending===job;n++){
      if(available(job.index)&&job.index!==live?.index){
        const t=tracks[job.index];
        let bytes;
        try{
          bytes=await recordingBytes(t.file,job.abort,localOnly)
        }catch{localOnly=true}
        if(pending!==job)return;
        if(bytes){
          // Corrupt or incomplete.
          try{await decode(job,t,bytes);return}catch{}
          if(pending!==job)return
        }
      }
      job.index=wrap(job.index+job.direction);
      job.offset=0
    }
    if(pending!==job)return;
    pending=null;
    waiting=true;
    // Leave an already decoded loop playing. With no recording available
    // keep the driving sounds and retry on reconnect or manual selection.
    if(live)request=null;
    else {
      const status=document.getElementById('now-playing');
      if(status)status.textContent='Music unavailable'
    }
  }
  function prepare(index,offset,direction=1) {
    const job=pending={index,offset,direction,ready:false,abort:new AbortController()};
    if(live?.index===index){
      job.buffer=live.buffer;job.ready=true;return
    }
    load(job)
  }
  function choose(index,offset=0,seek=false,direction=1) {
    if(!available(index))return false;
    const t=tracks[index],span=length(index);
    offset=Number.isFinite(offset)&&offset>=0&&offset<span*t.plays?offset:0;
    waiting=false;
    request={index,offset,seek,direction};
    if(pending?.index===index)Object.assign(pending,{offset,direction});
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
    if(save?.file){
      const index=tracks.findIndex(t=>t.file===save.file);
      return available(index)?choose(index,save.seconds):choose(0)
    }
    // v1.10 stored the position in a mixed 18-entry playlist. Preserve
    // the time for recordings, or start the next MP3 for removed entries.
    const slots=[0,1,3,5,7,9,11,13,15,17],legacy=save?.index;
    const index=Number.isInteger(legacy)?slots.findIndex(i=>i>=legacy):-1;
    choose(available(index)?index:0,available(index)&&slots[index]===legacy?save.seconds:0)
  }

  function retire(now,fade) {
    if(!live)return;
    const node=live.gain.gain;
    const start=node.value;
    node.cancelScheduledValues(now);
    node.setValueAtTime(start,now);
    node.linearRampToValueAtTime(0,now+fade);
    live.source.stop(now+fade);
    retiring.push({end:now+fade+.02,channels:live.channels})
  }
  function begin(job,now,fade) {
    const {index,offset,buffer}=job,t=tracks[index];
    const start=now+.025;
    retire(now,fade);
    const bus=gain(0,music),span=buffer.duration;
    const source=ctx.createBufferSource();
    live={index,duration:span,origin:start-offset,buffer,gain:bus,source,channels:[bus,source]};
    source.buffer=buffer;
    source.loop=true;
    source.loopEnd=span;
    source.connect(bus);
    source.start(start,offset%span);
    bus.gain.setValueAtTime(0,start);
    bus.gain.linearRampToValueAtTime(1,start+fade);
    if(!request?.seek||index!==request.index){
      banner={index,serial:++serial};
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
    if(!pending&&!waiting){
      if(request)prepare(request.index,request.offset,request.direction);
      else if(left<=12){
        const next=nextSong(live.index,1);
        if(next!==live.index)prepare(next,0)
      }
    }
    // If a seek leaves too little lead time, keep looping while the next file decodes.
    if(pending?.ready&&(request||left<=.9)){
      const fade=request?(request.seek||!live ? .065 : .32):Math.max(.06,left);
      begin(pending,now,fade)
    }
  }
  window.addEventListener('online',()=>{waiting=false});

  function setup() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    output = gain(0, ctx.destination);
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 8;
    limiter.ratio.value = 4;
    limiter.connect(output);
    filter = lowpass(17500, limiter);
    const mix = gain(.88, filter);
    music = gain(volume, mix);
    // Road noise and the motor share the output limiter with the MP3.
    // They stay audible during a slow download or a cache miss.
    tyreFilter=lowpass(880,mix);
    road=gain(.026,tyreFilter);
    const tire=ctx.createBufferSource();
    tire.buffer=ctx.createBuffer(1,76800,24000);
    const data=tire.buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    tire.loop=true;
    tire.connect(road);
    tire.start();
    rumble=gain(.014,mix);
    motor=ctx.createOscillator();
    motor.frequency.value=24+speed*.37;
    motor.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(7),new Float32Array([0,.8,1,.43,.2,.15,.09])));
    motor.connect(rumble);
    motor.start();
    updateDrive()
  }
  function updateDrive() {
    lastDrive=ctx.currentTime;
    const stage=typeof Rally!=='undefined'&&Rally.state;
    const race=stage&&!stage.paused;
    // Four cylinders fire twice per crank revolution. Use the actual rev
    // and shift state so pitch drops arrive with the on-screen gear change.
    const rev=race?32+204*(stage.revs||0):24+speed*.37;
    const load=race&&!stage.shift?(stage.throttle||0):0;
    const rough=race&&['gravel','sand','snow','dirt'].includes(stage.surface);
    const slip=race?stage.slip||0:0;
    motor.frequency.setTargetAtTime(rev,lastDrive,race ? .055 : .33);
    tyreFilter.frequency.setTargetAtTime((rough?1420:880)+1680*slip,lastDrive,.09);
    road.gain.setTargetAtTime(.014+speed*.00016+tunnel*.014+
      (race ? (stage.off ? .11 : rough ? .037 : .012)+.09*slip : 0),lastDrive,.09);
    rumble.gain.setTargetAtTime(.009+speed*.00006+tunnel*.012+
      (race ? .019+.026*load : 0),lastDrive,.065);
    filter.frequency.setTargetAtTime(17500*(1-tunnel*.65),lastDrive,.22)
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
    skip(delta){return choose(nextSong(intent(),delta<0?-1:1),0,false,delta<0?-1:1)},
    get index(){return intent()},
    get current(){return live?.index??-1},
    get volume(){return volume},
    get duration(){return duration()},
    get position(){return position()},
    get lap(){return lap()},
    get loading(){return !!(request&&pending&&!pending.ready)},
    get unavailable(){return waiting&&!live},
    get banner(){return enabled&&!paused?banner:null},
    select(index) {
      const n = Number(index);
      if (Number.isInteger(n) && n >= 0 && n < presets.length) selected = n;
      return selected;
    },
    get station() { return selected; },
    get bpm(){return tracks[live?.index??intent()].bpm},
    get phase(){
      if(!enabled||paused||!live||ctx.state!=='running')return 0;
      return (elapsed()*tracks[live.index].bpm/60)%1
    },
    restorePlayback(on, hold, song) {
      enabled=on;
      paused=hold;
      restoreSong(song);
      autoplay()
    },
    toggle() {
      enabled = !enabled;
      if(enabled)waiting=false;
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
      if (ctx && enabled && !paused && ctx.currentTime - lastDrive > .042) updateDrive();
    },
    // Short, damped ratchet impulse through the existing output limiter.
    feedback(fit,plate=false) {
      if(!enabled||paused||!ctx||ctx.state!=='running'||document.hidden)return;
      const at=ctx.currentTime;
      if(!plate&&at-lastClick<.095)return;
      lastClick=at;
      const span=plate?.14:.07;
      const click=ctx.createOscillator(),level=gain((plate?.03:.036)*volume,filter);
      click.type='triangle';
      click.frequency.setValueAtTime(plate?760:fit?530:940,at);
      click.frequency.exponentialRampToValueAtTime(plate?124:fit?92:310,at+span*.5);
      level.gain.exponentialRampToValueAtTime(.0001,at+span-.004);
      click.connect(level);
      click.onended=()=>{click.disconnect();level.disconnect()};
      click.start(at);click.stop(at+span)
    },
    get playing() { return enabled; }
  };
})();
