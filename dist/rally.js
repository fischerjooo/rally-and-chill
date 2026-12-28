'use strict';
// The career owns records and currency. A run owns its steering, time and
// camera. Never serialize a live lap or a claimable end screen.
const Rally=(()=>{
  let benchmark;
  let run=null,receipt=null;
  const running=()=>!!run;
  const tracks=Special.tracks;
  const unlocked=i=>Trip.career.has('rally')&&!!tracks[i]&&Number.isInteger(i)&&(i===0||Trip.data.records[i-1]>0);
  const fee=i=>i+1;
  // Records from before the star ledger use the original pace targets.
  // Keep the stamped stars of newer saves when course targets change.
  const legacyPar=[41,44,49,51,58,54,67,68,78,84,88,101];
  const grade=(i,time,marks=0,par=tracks[i].par)=>time?1|(time<=par*1000?2:0)|(marks===2?4:0):0;
  const stars=i=>Trip.data.stars[i]||grade(i,Trip.data.records[i],0,legacyPar[i]);
  const count=mask=>(mask&1)+(mask>>1&1)+(mask>>2&1);
  const bonus=()=>3*tracks.reduce((n,_,i)=>n+count(stars(i)),0);
  const prize=(i,extra=0)=>({
    cr:Math.ceil(Trip.baseRate()*Trip.payout()*Service.output()*[150,240,360,450,560,680,810,930,1080,1270,1470,1800][i]*(100+bonus()+extra)/100),
    bolts:4+3*i
  });
  const control={turn:0,brake:false,push:false};
  function clear(){
    control.turn=0;control.brake=control.push=false;
    RallyUI.release()
  }
  function position(s,dt){
    // Body space faces -Z, so screen right is -X when viewed from behind.
    drive.speed=s.speed*3.6;drive.meters=s.distance;
    steer.x=1.275-s.x;
    // A shoulder can reverse the physics heading in a single substep.
    // Dampen the seat and hands only. Line, gate and tyre checks use s.
    const seat=drive.cam===5&&dt>0;
    const heading=s.heading-s.drift;
    if(seat)Cockpit.follow(-heading,-s.input,dt,true);
    else{steer.heading=-heading;steer.wheel=-s.input}
    steer.lean=reduce?0:-s.roll;
    // The camera is mounted in body space. Smooth the part of its yaw
    // seen by the road, so a kerb strike can rotate the car underneath it.
    const ahead=Special.slope(s.i,s.distance+s.speed*.55)-Special.slope(s.i,s.distance);
    const target=-.34*heading-.12*ahead;
    s.pan=dt?mix(s.pan,target,1-Math.exp(-dt*8)):target;
    Radio.setDrive(drive.speed,0)
  }
  function cut(){
    skyStamp=-Infinity;last=0;asleep=false;dirty=true;
    if(!reduce)view.animate?.([{opacity:.3},{opacity:1}],{duration:280,easing:'ease-out'})
  }
  function start(i,paid){
    if(run||!validContext||!unlocked(i)||document.hidden)return false;
    const d=Trip.data,entry=paid?fee(i):0;
    if(d.bolts<entry)return false;
    if(entry){
      d.seenBolts=true;d.bolts-=entry;
      if(!Trip.save()){d.bolts+=entry;return false}
    }
    if(!i)d.practiceSeen=true;
    receipt=null;
    const s=Special.create(i);
    const previous={};
    for(const key of ['speed','meters','weights','scene','cam','age','portal','from','fade','burst','burstCooldown'])
      previous[key]=drive[key];
    run=Object.assign(s,{entry,prize:prize(i),previous,wasPaused:drive.pause,look:{...look},exterior,film:{...film},
      countdown:2.5,paused:false,grip:min(1,d.level[4]/6),protection:min(.24,d.level[8]*.02),split:0,flash:0});
    clearCameraGesture();clear();
    if(drive.pause)setPause(false);
    drive.scene=tracks[i].scene;
    drive.from=null;drive.portal=null;drive.age=drive.burst=drive.burstCooldown=0;
    drive.weights=drive.places.map((_,j)=>+(j===drive.scene));
    drive.cam=drive.cam===5?5:2;
    Cockpit.center();
    look.yaw=Math.PI;look.magnification=look.zoom=1;
    cut();position(s);
    switchMenu('rally');
    return true
  }
  function camera(){
    if(!run||run.paused)return;
    drive.cam=drive.cam===5?2:5;
    Cockpit.center();
    skyStamp=-Infinity;asleep=false;dirty=true
  }
  function pause(on=true){
    if(!run||run.paused===on||!on&&(!validContext||document.hidden))return;
    clear();run.paused=on;last=0;
    if(!on&&drive.pause)setPause(false);
    Radio.setPaused(on||drive.pause||document.hidden);
    updateMenu()
  }
  function leave(){
    const s=run;
    clear();run=null;
    Object.assign(drive,s.previous);
    if(s.wasPaused)drive.pause=true;
    Radio.setPaused(drive.pause||document.hidden);
    Object.assign(look,s.look);Object.assign(film,s.film);exterior=s.exterior;
    Object.assign(steer,{x:0,v:0,wheel:0,heading:0,lean:0});
    clearCameraGesture();
    cut();
    Trip.notice.until=0;
    Radio.setDrive(drive.speed,drive.weights[5])
  }
  function retire(save=true){
    if(!run)return;
    leave();receipt=null;
    if(save)Trip.save();
    switchMenu('home')
  }
  function finish(){
    const s=run,i=s.i,track=tracks[i],d=Trip.data;
    const win=s.distance>=track.length&&s.time<=track.limit;
    const clean=win&&!s.hits;
    const time=Math.round(s.time*1000),old=d.records[i];
    const record=win&&(!old||time<old);
    const ranked=win&&!!s.entry;
    // A first practice pass earns the bolt that funds Pine Bend. Repeating
    // practice never farms parts. The official prize is locked at the grid.
    const cr=ranked?Math.ceil(s.prize.cr*(clean?1.25:1)):0;
    const bolts=ranked?s.prize.bolts:win&&!old?1:0;
    const kit=ranked?Number(clean)+Number(s.marks===2):0;
    const shortcut=ranked&&Trip.career.mark(3);
    const earned=win?grade(i,time,s.marks):0;
    const fresh=earned&~stars(i);
    if(win)d.stars[i]=earned|stars(i);
    const oldGates=d.bestGates[i];
    if(record){d.records[i]=time;d.bestGates[i]=s.marks}
    if(ranked){
      d.rallyWins[i]++;d.bolts+=bolts;
      Service.state.kits+=kit;Trip.credit(cr,true);Trip.stages.advance(2,1,true)
    }else d.bolts+=bolts;
    // A gate miss costs precision only. Impacts add time in the section hit.
    let coach=s.strike?'Section '+Math.abs(s.strike)+(s.strike<0?' • dodge obstacle':' • brake earlier'):
      s.wide?'Gate '+Math.abs(s.wide)+' • aim more '+(s.wide>0?'left':'right'):'';
    // Compare moving time only against the preceding completed attempt.
    if(win&&s.splits?.length===2){
      const [a,b]=s.splits,parts=[a,b-a,s.time-s.hits-b];
      if(!coach&&benchmark?.i===i&&benchmark.records===d.records){
        const loss=parts.map((t,j)=>t-benchmark.parts[j]),gap=Math.max(...loss);
        if(gap>=.1)coach='Section '+(loss.indexOf(gap)+1)+' • try more gas (+'+gap.toFixed(1)+'s vs last)'
      }
      benchmark={i,parts,records:d.records}
    }
    receipt={coach,at:performance.now(),i,win,earned,fresh,marks:s.marks,clean,shortcut,time,record,old,oldGates,cr,bolts,kit,fee:s.entry,hits:s.hits,
      remaining:Math.ceil(track.length-s.distance),unlocked:win&&!old&&i+1<tracks.length};
    leave();
    Trip.save();updateMenu()
  }
  function advance(dt){
    const s=run;
    if(!s||s.paused)return;
    if(s.countdown>0){
      const wait=min(s.countdown,dt);
      s.countdown-=wait;dt-=wait;
      if(s.countdown<1e-8)s.countdown=0;
      if(dt<=0)return
    }
    const before=s.distance,hits=s.hits,gate=s.gate;
    Special.step(s,dt,control.turn,control.brake,control.push);
    const track=tracks[s.i],km=(s.distance-before)/1000;
    s.flash=hits<s.hits?1:max(0,s.flash-dt);
    if(s.gate>gate){
      s.split=track.limit*s.gate/3-s.time;s.showSplit=1.6;
      s.call=s.hit?'Gold':s.miss>0?'Too far right':'Too far left';
      document.getElementById('receipt').textContent='Gate '+s.gate+'. '+s.call
    }
    s.showSplit=max(0,(s.showSplit||0)-dt);
    position(s,dt);
    drive.time+=dt;drive.distance+=km;
    Trip.tick(dt,km);
    if(s.distance>=track.length||s.time>=track.limit)finish()
  }
  // High chase camera with room to see the apex. A little camera lag lets
  // the car rotate under the player without yawing the whole landscape.
  function chase(){
    const W=view.width,H=view.height,ratio=W/H,landscape=smooth((ratio-.68)/.97);
    const tilt=.229-(reduce?0:run.pitch*.24),ct=cos(tilt),st=sin(tilt),radius=7.6;
    const yaw=Math.PI-steer.heading+(reduce?0:run.pan),c=cos(yaw),s=sin(yaw);
    const focal=min(H*1.08,W*1.26)*(1-(reduce?0:.038*clamp((run.speed-24)/12)));
    const cx=W*(.5+.027*run.x),cy=H*mix(.579,.55,landscape);
    // Let the sprung body rebound over the wheels. Leave the eye steady.
    const bounce=reduce?0:run.shock*run.impact**2*.21*sin(18*(.65-run.impact));
    const lift=(carModel?.lift||0)+.003*sin(t*4.8)+bounce;
    const uni=[[c,0,s,2*cx/W-1],[-s*st,ct,c*st,1-2*cy/H],[-s*ct,-st,c*ct,radius],
      [2*focal/W,2*focal/H,1.04,m],[drive.weights[4]+.89*drive.weights[9],drive.weights[5],drive.weights[1],0],[t,reduce?0:drive.style,steer.lean,lift]];
    return {uni,unit:H/864,W,H,cx,cy,focal,ratio,landscape,ct,st,yaw,
      x:s*ct*radius,z:-c*ct*radius,eye:1.04+st*radius,focusX:cx/W,focusY:cy/H}
  }
  const note=()=>run&&Special.note(run,Trip.data.level[1]>0);
  return {running,note,tracks,prize,fee,stars,count,bonus,unlocked,start,retire,pause,camera,advance,chase,control,
    get state(){return run},get receipt(){return receipt},dismiss(){receipt=null}}
})();
