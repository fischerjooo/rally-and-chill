'use strict';
// Reference drivers use only visible lane geometry, split paint and the
// stock navigator's next pace note. No route-specific input sequences.
function plan(S,s,{precision=false,analog=false,noise=0,attack=1.5}={}){
  const i=s.i,d=s.distance,v=s.speed;
  const look=v*(analog ? .61 : .77);
  const ahead=S.line(i,d+look)-S.line(i,d)-S.slope(i,d)*look;
  const gate=s.gate+1,range=S.tracks[i].length*gate/3-d;
  const mark=precision&&gate<=2?
    S.side(i,gate)*1.13*Math.max(0,Math.min(1,(50-range)/12)):0;
  const error=.995*ahead-s.x-s.heading*look+mark+noise;
  const turn=analog?Math.max(-1,Math.min(1,.84*error)):Math.abs(error)>.68?Math.sign(error):0;
  const bend=S.note(s);
  // Decelerate at 4.8 m/s². Allow 24 m to turn in. A small dead band
  // keeps this driver from switching pedals on every sample.
  const goal=bend?Math.sqrt((bend.speed/3.6+attack)**2+2*4.8*Math.max(0,bend.distance-24)):39;
  return {turn,brake:v>goal+1.2,push:v<goal-.6}
}
module.exports=plan;
