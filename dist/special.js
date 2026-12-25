'use strict';
// Timed rally stages. Coordinates are metres forward along the map and
// metres right of its centreline. Steering is signed, positive to the right.
const Special=(()=>{
  // Peak tyre acceleration on each surface in m/s². Grip changes with
  // surface, suspension load and combined braking and turning forces.
  const grip={tarmac:11.8,dirt:10.4,snow:9.1,wet:10.8,ice:8.4,gravel:9.6,sand:8.9};
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  function course(name,scene,length,limit,par,side,color,slopes,road,rise,waves,widths,{assist=false,rain=false}={}){
    // Each key is a tangent. Give every bend its own run-in, then integrate
    // the same smooth tangent used by the tyres to place the rendered road.
    const weights=slopes.slice(1).map((_,i)=>widths?.[i]??1);
    const unit=(length-80)/weights.reduce((a,b)=>a+b,0);
    const keys=[40],offsets=[0],notes=[];
    const sectors=typeof road==='string'?[[0,road]]:road;
    const at=d=>sectors.findLast(pair=>pair[0]<=d)?.[1]??sectors[0][1];
    for(let i=0;i<weights.length;i++){
      const span=unit*weights[i],a=slopes[i],b=slopes[i+1];
      offsets.push(offsets[i]+span*(a+b)*.5);
      keys.push(keys[i]+span);
      const apex=keys[i]+span*.5,surface=at(apex);
      const curve=1.5*Math.abs(b-a)/(span*(1+((a+b)*.5)**2)**1.5);
      if(curve<.0026)continue;
      const speed=5*Math.round(clamp(Math.sqrt(grip[surface]*.91/curve)*3.6,40,assist?120:150)/5);
      notes.push({apex,heading:Math.sign(b-a),speed,surface,severity:clamp(Math.round((speed-44)/15),1,6)})
    }
    keys[keys.length-1]=length-40;
    const surface=sectors.length>1?'mixed':at(0);
    return {name,scene,length,assist,rain,limit,par,side,color,offsets,slopes,keys,surface,at,notes,rise,freq:2*Math.PI*waves/length}
  }
  const tracks=[
    course('Pine Bend',1,1070,53,41,1,'#8de6bd',
      [0,.27,-.22,-.33,.06,.34,-.24,.17,.32,-.21,-.24,0],'tarmac',.023,3,null,{assist:true}),
    course('Red Mesa',2,1160,55,44,-1,'#ffb47c',
      [0,-.32,.36,-.10,-.38,.29,-.28,.22,.43,.05,-.42,.38,.19,-.39,0],'dirt',.048,3,null,{assist:true}),
    course('Frost Run',7,1300,59,49,1,'#8edaf4',
      [0,.26,.30,-.24,.32,-.40,.34,-.10,-.30,.34,.27,-.34,.09,-.39,.14,.35,-.42,0],'snow',.052,4,null,{assist:true}),
    course('Coast Dash',6,1450,58,51,-1,'#ff9b9f',
      [0,-.1,-.38,.22,.38,-.16,-.44,.32,.16,-.35,.4,-.23,-.33,.12,.43,-.35,.28,.14,-.38,.09,0],'tarmac',.056,4),
    course('Neon Mile',4,1610,62,58,1,'#e1a0ff',
      [0,.16,.28,-.43,.07,.29,-.19,-.37,.38,-.41,.2,-.36,.44,.03,-.21,.38,-.3,.19,-.38,.29,-.24,.31,0],'wet',.018,5),
    course('Aurora Pass',9,1410,60,54,-1,'#7ce4ea',
      [0,-.28,.35,.08,-.42,.37,-.24,.4,-.2,-.4,.43,-.18,.24,-.39,.41,.13,-.39,.41,-.24,0],'ice',.063,4),
    // A long approach across open sand ends in a loose downhill sequence.
    course('Salt Flats',3,1730,74,67,1,'#ffe79d',
      [0,.08,-.22,.31,.29,-.46,.17,-.43,.42,-.19,.15,.4,-.34,.16,-.44,.54,-.27,.09,.16,-.42,.38,-.19,0],
      [[0,'sand'],[460,'gravel'],[930,'sand'],[1450,'gravel']],.05,5,
      [2,1.3,1,.65,1.2,.82,.95,1.05,.8,.67,.91,1,.84,1,1.17,.9,.71,.61,1.28,1,.72,.72]),
    // Wet leaves through the switchbacks, a fast dry run to the village.
    course('Silk Ridge',8,1810,76,68,-1,'#ffbce3',
      [0,-.42,.35,-.41,.29,.49,-.51,.28,-.19,-.56,.52,-.22,.14,.33,-.46,.35,-.47,.38,-.29,-.16,.41,-.36,.5,-.4,.32,0],
      [[0,'wet'],[630,'tarmac'],[1120,'wet'],[1570,'tarmac']],.082,4,
      [1,.93,1.12,.91,.72,1.15,.84,.83,.72,1.13,1.2,.66,.72,1.35,1,.94,1.06,1,.53,1.38,1.04,.98,1.06,1.25,1.15]),
    course('Rift Valley',0,1960,85,78,1,'#ffc177',
      [0,.29,-.41,.49,.05,-.39,.45,-.5,.36,.25,-.2,.22,-.58,.53,-.42,.18,-.34,.3,-.08,-.5,.59,-.41,.46,-.21,.29,-.43,.23,0],
      [[0,'dirt'],[510,'gravel'],[980,'dirt'],[1370,'gravel']],.078,6,
      [1.12,1,1,.91,1,.91,1,.97,.66,1.28,.74,1.1,1.23,.99,.96,.78,1.1,.69,.8,1.09,1.12,1,.88,1.18,1,.95,1]),
    course('Quarry Cut',2,2080,92,84,-1,'#f1a37c',
      [0,-.38,.4,-.49,.47,-.27,.34,-.55,.56,-.52,.28,.31,.3,.04,-.61,.56,-.48,.18,-.59,.48,-.4,.11,.29,-.55,.51,-.47,.52,-.44,.44,-.36,0],
      'gravel',.089,5,[.9,1.06,.96,.94,1.12,1,1.2,.99,1.06,.98,.85,1.43,.88,.86,.92,1.21,.92,.89,1.1,.99,1,.72,1.1,1.08,1.1,.98,1.05,.91,.8,1.09]),
    course('Storm Pines',1,2190,97,88,1,'#8bddb1',
      [0,.09,-.42,.4,-.53,.54,-.54,-.29,.17,.4,-.58,.27,-.23,.34,.3,-.54,.61,-.58,.27,-.15,.25,-.41,.55,-.58,.45,-.32,.08,.54,-.57,.46,.17,-.27,0],
      [[0,'wet'],[410,'dirt'],[850,'wet'],[1200,'dirt'],[1480,'wet'],[1870,'dirt']],.069,8,
      [1.48,.65,1.2,.92,1.06,.94,.87,1.17,.83,.88,1.18,.75,.98,.69,.93,1.09,1.11,1.11,.58,.77,.74,1.27,1.02,1.13,1,.8,1.12,.91,1.15,.72,.99,1.12],{rain:true}),
    course('White Crown',7,2380,111,101,-1,'#b8d7ff',
      [0,-.37,.54,-.5,.25,.49,-.59,.57,-.42,.18,-.37,.51,-.55,.56,-.54,.44,.28,.38,-.14,-.51,.58,-.53,.61,-.58,.23,.32,-.48,.55,-.36,0,-.56,.55,-.49,.38,-.24,0],
      [[0,'snow'],[540,'ice'],[880,'tarmac'],[1260,'ice'],[1700,'snow'],[2010,'ice']],.088,7,
      [1.21,1,.92,1,.62,1.14,1.11,1.01,.92,.93,.95,1.07,1.04,.95,.94,.58,.82,1.18,.95,1.09,1.03,1.04,1.16,.89,.7,1.02,1.04,.9,.81,1.29,.98,1.12,1.04,.72,1])
  ];
  function segment(keys,d){
    let lo=0,hi=keys.length-1;
    while(hi>lo+1){
      const j=(lo+hi)>>1;
      if(d<keys[j])hi=j;
      else lo=j
    }
    return lo
  }
  function line(i,d){
    const {length,keys,slopes,offsets}=tracks[i];
    if(d<=40)return 0;
    if(d>=length-40)return offsets[offsets.length-1];
    const j=segment(keys,d),u=(d-keys[j])/(keys[j+1]-keys[j]);
    return offsets[j]+(d-keys[j])*(slopes[j]+(slopes[j+1]-slopes[j])*u*u*(1-.5*u))
  }
  function slope(i,d){
    const {length,keys,slopes}=tracks[i];
    if(d<=40||d>=length-40)return 0;
    const j=segment(keys,d),u=(d-keys[j])/(keys[j+1]-keys[j]);
    return slopes[j]+(slopes[j+1]-slopes[j])*u*u*(3-2*u)
  }
  const surface=(i,d)=>tracks[i].at(d);
  function height(i,d){
    const {rise,freq}=tracks[i],u=freq*d;
    return rise/freq*(1-Math.cos(u)+.14*(1-Math.cos(2*u)))
  }
  function grade(i,d){
    const {rise,freq}=tracks[i],u=freq*d;
    return rise*(Math.sin(u)+.28*Math.sin(2*u))
  }
  function note(s,navigator=false){
    const t=tracks[s.i],item=t.notes.find(n=>n.apex>s.distance);
    if(!item||item.apex-s.distance>Math.max(58,s.speed*(navigator?4.7:3.3)))return null;
    return {...item,distance:Math.round(item.apex-s.distance)}
  }
  function create(i){
    return {i,distance:0,speed:18,input:0,x:0,heading:0,time:0,off:false,hits:0,
      gate:0,marks:0,hit:false,yaw:0,slip:0,grip:0,penalty:0,gear:2,shift:0,revs:.78,
      roll:0,pitch:0,drift:0,throttle:0,brake:0,surface:surface(i,0)};
  }
  // Alternate sides at the two split gates. The paint and the judgement
  // share exactly the same boundaries, including on a slow display.
  const zone={inner:.15,outer:2.2};
  const onGold=x=>x>=zone.inner&&x<=zone.outer;
  const side=(i,gate)=>tracks[i].side*(gate===1?1:-1);
  const redline=[0,14,22,28.5,35,41,47];
  function step(s,dt,turn=0,brake=false,push=false){
    const {length,limit,rise,freq}=tracks[s.i],tyre=clamp(s.grip,0,1);
    turn=clamp(turn,-1,1);
    brake=clamp(brake,0,1);
    push=brake?0:clamp(push,0,1);
    const novice=tracks[s.i].assist;
    while(dt>1e-8 && s.distance<length && s.time<limit){
      const h=Math.min(dt,1/120,limit-s.time);
      dt-=h;
      const old=s.distance,u=s.speed;
      s.input+=(turn-s.input)*(1-Math.exp(-h*12));
      s.throttle+=(push-s.throttle)*(1-Math.exp(-h*9));
      s.brake+=(brake-s.brake)*(1-Math.exp(-h*18));
      s.surface=surface(s.i,old);
      // Crossing a crest unloads the suspension. At the bottom of a
      // compression the same corner gives the tyres more bite.
      const hill=grade(s.i,old),phase=old*freq;
      const vertical=rise*freq*(Math.cos(phase)+.56*Math.cos(2*phase));
      const normal=clamp(1+vertical*u*u/9.81,.81,1.14);
      const gripLimit=grip[s.surface]*(1+.055*tyre)*(s.off ? .69 : 1)*normal;
      // Automatic gearbox with separate upshift and kick-down points.
      // Let the clutch interrupt power briefly without interrupting braking.
      s.shift=Math.max(0,s.shift-h);
      if(!s.shift){
        if(s.gear<6&&u>redline[s.gear]*.967){s.gear++;s.shift=.135}
        else if(s.gear>1&&u<redline[s.gear-1]*.82){s.gear--;s.shift=.09}
      }
      s.revs+=(clamp(u/redline[s.gear],.12,1)-s.revs)*(1-Math.exp(-h*15));
      const torque=(1-.84*(s.revs-.73)**2)*Math.min(7.7,168/Math.max(1,u));
      const drag=.31+.00158*u*u;
      const throttle=brake?0:s.throttle*(s.shift ? .15 : 1);
      // The three introductory stages hold a rolling pace to teach turns.
      // Beyond them lifting coasts against engine braking, drag and grade.
      const drive=novice?clamp((23.5+10*throttle-u)*2.1,-3.3,5.5+throttle):
        torque*throttle-drag-(1-throttle)*.67;
      const power=(brake?-drag:drive*(1-s.brake))-s.brake*gripLimit*.91;
      const longitudinal=clamp(power,-gripLimit,gripLimit);
      const load=s.off?Math.min(longitudinal,clamp((10+2*tyre-u)*2.4,-12,2)):longitudinal;
      // Friction ellipse and steering lock. As the tyres run out of
      // lateral force, the nose pushes wide. Easing off recovers the line.
      const capacity=gripLimit*Math.sqrt(1-.68*(longitudinal/gripLimit)**2);
      const demand=s.input*u*u*.035/(1+.00128*u*u);
      const lateral=clamp(demand,-capacity,capacity);
      s.slip=clamp((Math.abs(demand)-capacity)/gripLimit,0,1);
      s.yaw+=(lateral/Math.max(1,u)-s.yaw)*(1-Math.exp(-h*gripLimit));
      s.drift+=(-s.yaw*(.016+.116*s.slip+.082*s.brake)-s.drift)*(1-Math.exp(-h*7));
      s.roll+=(lateral*.0036-s.roll)*(1-Math.exp(-h*6.8));
      s.pitch+=(load*.0027-s.pitch)*(1-Math.exp(-h*6));
      const gravity=novice?0:9.81*hill;
      s.speed=clamp(u+h*(load-gravity-2.8*s.slip),0,46);
      const angle=Math.atan(slope(s.i,old));
      s.distance=Math.min(length,old+h*u*Math.cos(s.heading)*Math.cos(angle)/Math.sqrt(1+hill*hill));
      const bend=Math.atan(slope(s.i,s.distance))-angle;
      // Stronger straightening on the introductory roads. No line assist
      // pulls the car sideways to centre, even on the first stage.
      const stabilizer=novice?2.2:s.i<6?1.76:1.42;
      s.heading+=(s.yaw-stabilizer*s.heading)*h-bend;
      const x=s.x;
      s.x+=Math.sin(s.heading)*u*h;
      s.time+=h;
      const split=length*(s.gate+1)/3;
      if(s.gate<2&&s.distance>=split){
        const lateral=(x+(s.x-x)*(split-old)/(s.distance-old))*side(s.i,++s.gate);
        s.hit=onGold(lateral);
        if(s.hit)s.marks++
      }
      const edge=Math.abs(s.x);
      if(!s.off&&edge>zone.outer){
        s.off=true;
        s.hits++;
        s.penalty+=1;
        s.time=Math.min(limit,s.time+1)
      }
      if(edge<1.96)s.off=false;
      if(edge>2.45){
        const side=Math.sign(s.x);
        s.x=2.45*side;
        if(s.heading*side>0)s.heading=-side*.025
      }
    }
  }
  return {tracks,grip,create,step,line,slope,height,grade,surface,note,side,zone,onGold};
})();
