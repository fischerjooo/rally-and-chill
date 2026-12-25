'use strict';
// Reference drivers use only visible lane geometry, split paint, advance
// warnings and the stock navigator's next pace note. No scripted inputs.
function plan(S,s,{precision=false,analog=false,quick=false,noise=0,attack=1.5}={}){
  const i=s.i,d=s.distance,v=s.speed;
  // Shorter holds can aim closer to the car and correct smaller errors.
  const look=v*(analog ? .51 : quick ? .65 : .77);
  const ahead=S.line(i,d+look)-S.line(i,d)-S.slope(i,d)*look;
  const gate=s.gate+1,range=S.tracks[i].length*gate/3-d;
  const mark=precision&&gate<=2?
    S.side(i,gate)*1.13*Math.max(0,Math.min(1,(50-range)/12)):0;
  const h=S.tracks[i].hazards[s.hazard],distance=h?h.d-d:Infinity;
  // Start crossing into the safe lane 50 metres before each obstacle.
  const avoidance=h&&!h.speed?-Math.sign(h.x)*(quick?.8:analog?.96:.97)*Math.max(0,Math.min(1,(50-distance)/19)):0;
  const error=(quick?.85:analog?1:.995)*ahead-s.x-s.heading*look+mark+avoidance+noise;
  const turn=analog?Math.max(-1,Math.min(1,1.12*error)):Math.abs(error)>(quick?.51:.68)?Math.sign(error):0;
  const bend=S.note(s);
  // Decelerate at 4.8 m/s². Allow 24 m to turn in. A small dead band
  // keeps this driver from switching pedals on every sample.
  const goal=bend?Math.sqrt((bend.speed/3.6+attack)**2+2*4.8*Math.max(0,bend.distance-24)):39;
  const safe=h?.speed&&distance<Math.max(54,v*2.6)?
    Math.sqrt((h.speed/3.6-2)**2+2*5*Math.max(0,distance-18)):Infinity;
  const target=Math.min(goal,safe);
  return {turn,brake:v>target+1.2,push:v<target-.6}
}
module.exports=plan;
