'use strict';
// Timed rally stages. Coordinates are metres forward along the map and
// metres right of its centreline. Steering is signed, positive to the right.
const Special=(()=>{
  // Each key is the slope of a tangent. Ease the slope between keys, then
  // integrate the same curve to obtain the road used by the renderer.
  function course(name,scene,length,limit,traction,par,side,color,slopes){
    const step=(length-80)/(slopes.length-1),offsets=[0];
    for(let i=1;i<slopes.length;i++)offsets.push(offsets[i-1]+step*(slopes[i-1]+slopes[i])*.5);
    return {name,scene,length,limit,traction,par,side,color,step,offsets,slopes};
  }
  const tracks=[
    course('Pine Bend',1,1070,53,11.4,41,1,'#8de6bd',
      [0,.27,-.22,-.33,.06,.34,-.24,.17,.32,-.21,-.24,0]),
    course('Red Mesa',2,1160,55,10.4,44,-1,'#ffb47c',
      [0,-.32,.36,-.10,-.38,.29,-.28,.22,.43,.05,-.42,.38,.19,-.39,0]),
    course('Frost Run',7,1300,59,9.1,49,1,'#8edaf4',
      [0,.26,.30,-.24,.32,-.40,.34,-.10,-.30,.34,.27,-.34,.09,-.39,.14,.35,-.42,0]),
    course('Coast Dash',6,1450,58,11.9,51,-1,'#ff9b9f',
      [0,-.1,-.38,.22,.38,-.16,-.44,.32,.16,-.35,.4,-.23,-.33,.12,.43,-.35,.28,.14,-.38,.09,0]),
    course('Neon Mile',4,1610,62,11.6,58,1,'#e1a0ff',
      [0,.16,.28,-.43,.07,.29,-.19,-.37,.38,-.41,.2,-.36,.44,.03,-.21,.38,-.3,.19,-.38,.29,-.24,.31,0]),
    course('Aurora Pass',9,1410,60,8.9,54,-1,'#7ce4ea',
      [0,-.28,.35,.08,-.42,.37,-.24,.4,-.2,-.4,.43,-.18,.24,-.39,.41,.13,-.39,.41,-.24,0])
  ];
  function line(i,d){
    const {length,step,slopes,offsets}=tracks[i];
    if(d<=40)return 0;
    if(d>=length-40)return offsets[offsets.length-1];
    const q=(d-40)/step,j=Math.floor(q),u=q-j;
    return offsets[j]+step*u*(slopes[j]+(slopes[j+1]-slopes[j])*u*u*(1-.5*u));
  }
  function slope(i,d){
    const {length,step,slopes}=tracks[i];
    if(d<=40||d>=length-40)return 0;
    const q=(d-40)/step,j=Math.floor(q),u=q-j;
    return slopes[j]+(slopes[j+1]-slopes[j])*u*u*(3-2*u);
  }
  function create(i){
    return {i,distance:0,speed:18,input:0,x:0,heading:0,time:0,off:false,hits:0,
      gate:0,marks:0,hit:false,yaw:0,slip:0,grip:0,penalty:0};
  }
  // The gold lane alternates at one-third and two-thirds of the course.
  // Signed positions are positive to the right in body space.
  const zone={inner:.15,outer:2.2};
  const onGold=x=>x>=zone.inner&&x<=zone.outer;
  const side=(i,gate)=>tracks[i].side*(gate===1?1:-1);
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  function step(s,dt,turn=0,brake=false,push=false){
    const {length,limit,traction}=tracks[s.i];
    const tyre=clamp(s.grip,0,1);
    turn=clamp(turn,-1,1);
    // Both triggers blend away from the rolling speed. The brake wins
    // when the pedals overlap. Digital buttons are the endpoints.
    brake=clamp(brake,0,1);
    push=brake?0:clamp(push,0,1);
    const cruise=23.5,target=cruise-10.5*brake+9.5*push;
    while(dt>1e-8 && s.distance<length && s.time<limit){
      const h=Math.min(dt,1/120,limit-s.time);
      dt-=h;
      s.input+=(turn-s.input)*(1-Math.exp(-h*12));
      const desired=s.off?10+2*tyre:target;
      const acc=clamp((desired-s.speed)*2.5,s.off?-13:-5-7*brake,s.speed<cruise?5.5:5.5*push);
      s.speed+=h*(acc-5*s.slip);
      // Tyres limit lateral acceleration. At speed, a tighter steering
      // angle adds scrub and understeer rather than extra turning force.
      const wish=s.input*.020*s.speed;
      const force=traction*(s.off?.77:1)/s.speed;
      s.slip=Math.max(0,Math.abs(wish)-force);
      s.yaw+=(clamp(wish,-force,force)-s.yaw)*(1-Math.exp(-h*traction));
      const old=s.distance,angle=Math.atan(slope(s.i,old));
      s.distance=Math.min(length,old+h*s.speed*Math.cos(s.heading)*Math.cos(angle));
      const bend=Math.atan(slope(s.i,s.distance))-angle;
      // Damping settles the tail when the wheel is released. The bend
      // still changes the car's relative heading even with no input.
      s.heading+=(s.yaw-2.25*s.heading)*h-bend;
      const x=s.x;
      s.x+=Math.sin(s.heading)*s.speed*h;
      s.time+=h;
      const split=length*(s.gate+1)/3;
      if(s.gate<2&&s.distance>=split){
        // Judge the centre at the line, even with a slow display.
        const lateral=(x+(s.x-x)*(split-old)/(s.distance-old))*side(s.i,++s.gate);
        s.hit=onGold(lateral);
        if(s.hit)s.marks++
      }
      const edge=Math.abs(s.x);
      // One penalty per excursion. A recovery lane inside the shoulder
      // prevents charging twice for hovering at the edge on a turn.
      if(!s.off&&edge>zone.outer){
        s.off=true;
        s.hits++;
        s.speed*=.85+.05*tyre;
        s.penalty+=1;
        s.time=Math.min(limit,s.time+1);
      }
      if(edge<1.96)s.off=false;
      if(edge>2.45){
        const side=Math.sign(s.x);
        s.x=2.45*side;
        if(s.heading*side>0)s.heading=-side*.025;
      }
    }
  }
  return {tracks,create,step,line,slope,side,zone,onGold};
})();
