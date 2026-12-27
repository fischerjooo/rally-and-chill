'use strict';
// Track sections are measured in metres along the moving course. Objects share
// one centreline, so lane paint, banking, trees and rail posts move in lockstep.
const models=new Map();
const plantWidth=[.33,.37,.27,.39,.96,.85,1.1,.92,.3,.69,1.5,1.12];
// In drive.places order. Keep a shared sweep for pace notes and blend the
// secondary bends in world space so a change of scenery never jumps lanes.
const cruiseRoads=[
  [9.1,1.63,.027],[8,-1.1,.030],[11,.8,.034],[13,.45,.024],[8,-.55,.026],
  [8.4,1,.029],[12,-.65,.027],[9,-1.3,.028],[10,1.5,.027],[11,-.72,.032]
];
function cruiseLine(q,slope=false){
  const sweep=slope?-.014*sin(.014*q):cos(.014*q)-1;
  let value=0;
  for(let i=0;i<cruiseRoads.length;i++){
    const weight=drive.weights[i];
    if(!weight)continue;
    const [a,b,f]=cruiseRoads[i];
    value+=weight*(a*sweep+b*(slope?-f*sin(f*q):cos(f*q)-1));
    if(weight===1)break
  }
  return value
}
function pathX(q){
  return Rally.running()?-Special.line(Rally.state.i,-q):cruiseLine(q)
}
function pathY(q){return Rally.running()?Special.height(Rally.state.i,-q):.245*(1-cos(.018*q))+.115*sin(.035*q)}
function trackFrame(metres){
  const q=-metres;
  const yaw=Math.atan(Rally.running()?Special.slope(Rally.state.i,metres):
    cruiseLine(q,true));
  return {yaw,cs:cos(yaw),sn:sin(yaw),x:pathX(q),y:pathY(q)}
}
// Forward view looks down -Z, so increasing world X projects left.
// Positive means right for both the driver and the navigator.
function cruiseTurn(metres){
  return Math.atan(cruiseLine(-metres-34,true))-Math.atan(cruiseLine(-metres,true))
}
// Bound the course-axis component of every camera ray, including the
// off-centre lens and pixel snap. Only skip strips wholly behind the eye.
// Manual stages pitch the world and displace vertices along the spline.
function roadLimit(cam,frame){
  const [r,u,f,p]=cam.uni;
  const along=v=>frame.sn*v[0]+frame.cs*v[2];
  const spread=v=>1.01+Math.abs(v[3]);
  const edge=along(f)+Math.abs(along(r))*spread(r)/p[0]+Math.abs(along(u))*spread(u)/p[1];
  return edge<-.01?frame.sn*cam.x+frame.cs*cam.z+1:Infinity
}
function roadCourse(B,T,L,cam){
  const start=[B.length,T.length,L.length];
  const [valley,pines,red,sand,city,tunnel,coast=0,frost=0,cherry=0,aurora=0]=drive.weights;
  const leftEdge=-3.29,rightEdge=2.86,lane=(leftEdge+rightEdge)*.5;
  const dry=red+sand,night=city+tunnel+aurora*.89,sea=coast+aurora;
  const race=Rally.state;
  // Both rally cameras face forward, so omit the rear sections and spend
  // their triangle budget on road damage and detailed banks in front.
  const z0=-145,z1=race?48:145;
  const lo=tunnel===0?300:drive.portal?.[0]??-146;
  const hi=tunnel===0?-300:drive.portal?.[1]??146;
  const inVault=z=>z>=lo&&z<=hi;
  const frame=trackFrame(m),{cs,sn}=frame;
  const limit=race?Infinity:roadLimit(cam,frame);
  const centre=z=>pathX(z-m)-frame.x;
  const hill=z=>pathY(z-m)-frame.y;
  // Evaluate the forward curve in the car's frame for the driver animation.
  const lateral=z=>cs*centre(z)-sn*z;
  const bend=Math.tanh(lateral(-17)*1.14);
  // The seat rides through short depressions without pitching the horizon.
  const angle=race?Math.atan(Special.grade(race.i,m,true)*cs):0;
  const cp=cos(angle),sp=sin(angle);
  cam.steering=race?1.38*steer.wheel:max(-1.6,min(1.6,bend+1.44*steer.wheel));
  cam.gaze=Math.tanh(lateral(-27)*.62+steer.wheel*.75);
  cam.uni[4][3]=(race?0:bend*.127/11)+steer.wheel*.188;
  // A road section is perpendicular to its tangent. Fade the correction
  // outside the verges so the far terrain never folds over a hairpin.
  const sections=new Map();
  function section(z){
    let row=sections.get(z);
    if(!row){
      const slope=Special.slope(race.i,m-z),c=1/Math.sqrt(1+slope*slope);
      row={x:centre(z),y:hill(z),c,s:slope*c,extra:Special.edge(race.i,m-z)-Special.zone.outer};
      sections.set(z,row)
    }
    return row
  }
  // Move both edge stripes, shoulders, rails and markers in unison. Absorb
  // the change out on the grassy verge, leaving the tree line in place.
  function curb(x,z){
    if(!race||Math.abs(x-lane)<2.6)return x;
    return x+Math.sign(x-lane)*section(z).extra*clamp((4.8-Math.abs(x-lane))/.82)
  }
  function at(x,y,z){
    if(race){
      const offset=x*clamp((11-Math.abs(x))/7);
      const row=section(z);
      return [row.x+x+(row.c-1)*offset,row.y+y,z-row.s*offset]
    }
    return [centre(z)+x,hill(z)+y,z]
  }
  function runEvery(step,off,cb){
    const from=Math.ceil((z0-m-off)/step),to=Math.floor((z1-m-off)/step);
    for(let i=from;i<=to;i++)cb(m+i*step+off,i)
  }
  function box(x,y,z,w,h,d,c){
    if(race)B.box(...at(x,y,z),w,h,d,c);
    else B.box(x+centre(z),hill(z)+y,z,w,h,d,c)
  }
  function glow(x,y,z,r,c){
    const gain=B.cover*smooth((131-Math.abs(z))/44),v=tone(c);
    if(gain>0)L.halo(...at(x,y,z),r,[gain*v[0],gain*v[1],gain*v[2]])
  }
  function quad(a,b,c,d,mat,uv,gain,mode){
    B.quad(at(...a),at(...b),at(...c),at(...d),mat,uv,gain,mode)
  }
  function sheet(a,b,x1,y1,x2,y2,c,mode=0,repeat=1){
    const tex=mode?[[0,(a-m)/repeat],[1,(a-m)/repeat],[1,(b-m)/repeat],[0,(b-m)/repeat]]:null;
    quad([curb(x1,a),y1,a],[curb(x2,a),y2,a],[curb(x2,b),y2,b],[curb(x1,b),y1,b],c,tex,1,mode)
  }
  function tint(c,d,delta){
    let u=tone(c),v=tone(d);return [mix(u[0],v[0],delta),mix(u[1],v[1],delta),mix(u[2],v[2],delta),1]
  }
  const palette=(base,c,f,s,a)=>{
    if(coast+frost+cherry+aurora<.0001)return base;
    const b=tone(base),v=tone(c),w=tone(f),u=tone(s),z=tone(a),rest=1-coast-frost-cherry-aurora;
    return [0,1,2].map(j=>rest*b[j]+coast*v[j]+frost*w[j]+cherry*u[j]+aurora*z[j]).concat(1)
  };
  const verge=palette(tint(tint('#343221','#795037',dry),'#262136',night),'#997154','#bacedb','#755054','#7295b9');
  const shoulder=palette(tint('#493a38','#262032',night),'#73574c','#7787a7','#654050','#435278');
  const whiteLine=palette(tint('#9a776b','#796f95',night),'#d49573','#dfdeeb','#bd888a','#a7d7e9');
  const centreLine=palette(tint('#b07e3b','#b68a58',night),'#e4b058','#ff9e44','#ed7751','#55d5d4');
  const asphalt=palette('#ffffff','#ffeedb',[1.04,1.17,1.46,1],'#ffe7f9',[.91,1.22,1.47,1]);
  // Keep the touring lanes clear. Windblown grit and snow collect near
  // the verges, following the same world-space grid through every blend.
  const weather=!race&&(dry+frost+aurora);
  const [r,g,blue]=tone(asphalt);
  const pavement=weather&&[r+.32*red+.43*sand+.08*frost+.09*aurora,
    g+.05*red+.27*sand+.15*frost+.09*aurora,blue-.13*red+.06*frost+.16*aurora];
  const rim=weather&&[r+1.25*red+1.56*sand+1.27*frost+.82*aurora,
    g+.37*red+1.02*sand+1.73*frost+1.09*aurora,blue+.34*sand+1.9*frost+1.66*aurora];
  let lastRow;
  function drift(a,b){
    B.reserve(180);
    const row=z=>{
      const v=(z-m)/7.56;
      return [0,.15+.04*sin(v*2),.85+.05*sin(v*1.7),1].map((u,i)=>
        [at(leftEdge-.22+6.57*u,0,z),[u,v],i===0||i===3?rim:pavement])
    };
    const l=lastRow||row(a),r=lastRow=row(b);
    for(let i=0;i<3;i++)for(const p of [l[i],l[i+1],r[i+1],l[i],r[i+1],r[i]])
      B.vertex(p[0],p[1],p[2],1,2)
  }
  const rail=tint('#494044','#39354f',night);
  const fill=tint('#2f292c','#211e38',night);
  const top=tint('#89756f','#907fad',night);
  // Heights are referenced to the track, so the terrain and roots use
  // precisely the same ground profile on bends and grades.
  const cutHeight=race?(1-city)*(1.2+dry+frost+race.i*.075):0;
  const swell=z=>cutHeight?smooth(.38+.56*sin((z-m)*.049+race.i)+.19*sin((z-m)*.123))*cutHeight:0;
  const bank=z=>.21+.11*sin((z-m)*.227)+.052*sin((z-m)*.85)+swell(z)*.35;
  const ridge=z=>1.09+.42*sin((z-m)*.221)+.18*sin((z-m)*.35)+swell(z);
  const dunes=z=>.82+sin((z-m)*.08)*.71+swell(z)*.38;
  const land=palette(tint(tint('#343526','#a36340',dry),'#23253c',city),'#735338','#a1b5d7','#563743','#6484a9');
  const silt=palette(tint(tint('#262b23','#754935',dry),'#201d32',city),'#60483e','#899abb','#472c3c','#4f709a');
  const water=palette(tint('#14312f','#11142b',city),'#2d6d76','#39496b','#493954','#154563');
  // Surface changes sit at fixed distances on the measured road. A pair
  // of worn tyre lines follows the inside of a turn on dirt and ice.
  const surfaces={
    dirt:[1.86,1.43,1.09],gravel:[1.64,1.73,1.68],wet:[.82,1,1.32],
    snow:[2.45,3.01,3.33],sand:[2.47,2.1,1.53],ice:[1.96,2.77,3.35]
  };
  const courseAt=z=>Special.surface(race.i,m-z);
  const paved=name=>name==='tarmac'||name==='wet';
  const damage=race?Special.tracks[race.i].hazards.filter(h=>m-h.d>z0-8&&m-h.d<z1+8):[];
  const galleries=[];
  if(race&&(race.i===11||city))runEvery(city?147:218,65,z=>galleries.push(z));
  function ruts(a,b,name,h){
    const tar=name==='tarmac',base=tar?asphalt:surfaces[name],wet=name==='wet',repeat=tar?7.56:wet?8:5.7;
    const turn=z=>Special.slope(race.i,m-z-16)-Special.slope(race.i,m-z+16);
    const line=z=>lane+turn(z)+.15*sin(.046*(z-m))+.033*sin(.54*(z-m));
    const from=tar?lane:line(a),to=tar?lane:line(b);
    const radius=wet?.37:.25;
    const shade=wet?1.29:name==='ice'?.71:.8;
    const roof=galleries.some(z=>a<z+2&&a>z-(city?2.5:25))?.58:1;
    const path=(axis,j,z)=>j===5?curb(rightEdge+.2,z):axis+(j<3?-.765:.765)+(j%2?-radius:radius);
    const tex=(l,z)=>[(l+3.51)/6.57,(z-m)/repeat];
    let x=curb(leftEdge-.22,a),u=curb(leftEdge-.22,b);
    for(let j=tar?5:1;j<=5;j++){
      const y=path(from,j,a),v=path(to,j,b),light=roof*(j%2?1:shade);
      const strip=(p,q,r,s,col,gain,depth=()=>0)=>{
        quad([p,depth(p,a),a],[q,depth(q,a),a],[r,depth(r,b),b],[s,depth(s,b),b],col,
          [tex(p,a),tex(q,a),tex(r,b),tex(s,b)],gain,2)
      };
      if(!h)strip(x,y,v,u,base,light);
      else if(h.type==='dip'){
        const depth=clamp(1-Math.abs((a+b)*.5-m+h.d)/5);
        strip(x,y,v,u,base,light*(1-.59*depth))
      }else{
        // Cut the tyre strips themselves. The broken rim rises from the
        // road and the bowl extends below it. There is no flat cap at y=0.
        const mid=lane-h.x,rock=h.type==='rock',pit=h.type==='hole';
        const dist=(l,z)=>Math.hypot(l-mid,(z-m+h.d)*.71)/h.r;
        const profile=(l,z)=>{
          const d=dist(l,z);
          if(pit)return .047*clamp((1.17-d)*3.5)-.24*clamp((.88-d)*3.9);
          return (rock?.57:.19)*clamp((1.08-d)*(rock?1.67:1.04))
        };
        let p=x,s=u;
        for(const cut of [-1.2,-.91,-.62,-.28,.13,.55,.88,1.21,16]){
          const l=mid+h.r*cut,q=min(y,max(l,x)),r=min(v,max(l,u));
          if(q===p&&r===s)continue;
          const d=dist((p+q+r+s)*.25,(a+b)*.5);
          const gain=pit?d<.8?.18:1.74:((p+s)*.5<mid?.78:1.11)+(a>m-h.d?-.23:.14);
          if(d>1.17)strip(p,q,r,s,base,light,profile);
          else strip(p,q,r,s,rock?[2.67,2.1,1.73]:pit?base:[3.25,2.38,1.53],gain,profile);
          p=q;s=r
        }
      }
      x=y;u=v
    }
  }
  const trackBand=(a,b,h)=>{
    const road=race?courseAt((a+b)*.5):'tarmac';
    if(weather)drift(a,b);
    else if(!race)sheet(a,b,leftEdge-.22,0,rightEdge+.2,0,asphalt,2,7.56);
    else ruts(a,b,road,h);
    if(paved(road)){
      sheet(a,b,leftEdge,.009,leftEdge+.087,.009,whiteLine);
      sheet(a,b,rightEdge,.009,rightEdge-.105,.009,whiteLine)
    }
    for(let dir of [-1,1]){
      const e=dir<0?leftEdge:rightEdge;
      const x=e+dir*.19;
      sheet(a,b,x,.005,x+dir*.56,.009,shoulder,5,4.2);
      sheet(a,b,x+dir*.53,0,x+dir*1.72,.092,verge,5,4.2);
      if(!inVault((a+b)*.5)){
        if(dir>0){
          const uv=[[0,(a-m)/4],[1,(a-m)/4],[1,(b-m)/4],[0,(b-m)/4]];
          quad([x+1.63,.02,a],[x+4.1,bank(a),a],[x+4.1,bank(b),b],[x+1.63,.02,b],verge,uv,1.04,5);
          quad([x+4.1,bank(a),a],[x+9.5,ridge(a),a],[x+9.5,ridge(b),b],[x+4.1,bank(b),b],verge,uv,.91,5);
          // A shallow skirt seals the two terrain meshes where their
          // sampling intervals meet, especially visible on the snow.
          quad([x+9.5,ridge(a),a],[x+9.73,ridge(a)-.32,a],[x+9.73,ridge(b)-.32,b],[x+9.5,ridge(b),b],verge,uv,.87,5);
        }
        B.cover=dir>0?city+red:1;
        if(B.cover>.001){
          const ox=e+(race?.66:.37)*dir;
          sheet(a,b,ox,.39,ox,.51,rail);
          sheet(a,b,ox,.49,ox-dir*.034,.535,top);
          sheet(a,b,ox,.386,ox-dir*.033,.405,fill);
          sheet(a,b,ox-dir*.029,.421,ox-dir*.03,.463,fill);
          sheet(a,b,ox-dir*.033,.405,ox-dir*.029,.421,rail);
          sheet(a,b,ox-dir*.03,.463,ox-dir*.034,.492,rail)
        }
        B.cover=1;
      }
    }
  };
  // Anchor the tessellation grid to the course too, so no triangle has
  // to change length as it goes from the horizon to the foreground.
  runEvery(1.82,.12,z=>{
    if(z>limit)return;
    const end=z+1.82;
    const h=damage.find(item=>Math.abs(z+.91-m+item.d)<.91+(item.type==='dip'?5:1.75*item.r));
    if(h){
      // Subdivide only the short damaged section, fixed to its contact
      // point even between frames or when crossing it at speed.
      const step=h.type==='dip'?1:.35*h.r;
      for(let j=-5;j<=5;j++){
        const cut=m-h.d+j*step;
        if(cut>z&&cut<end){trackBand(z,cut,h);z=cut}
      }
    }
    trackBand(z,end,h)
  });
  // A second, coarser mesh extends under the two horizons. The river
  // sits in a depression in this mesh and recedes between sloped banks.
  const byWater=valley+city+sea;
  const seaX=cs*cam.x+sn*cam.z,seaZ=cs*cam.z-sn*cam.x;
  runEvery(4.25,.25,(a,i)=>{
    if(a>limit)return;
    const b=a+4.25;
    if(inVault(a)&&inVault(b))return;
    function strip(x,h,xx,hh,col,tile,gain=1,kind=5,surface=byWater){
      const uv=[[x/tile,i*4.25/tile],[xx/tile,i*4.25/tile],[xx/tile,(i+1)*4.25/tile],[x/tile,(i+1)*4.25/tile]];
      if(kind===3)for(const p of uv)p[0]=surface;
      quad([x,h(a),a],[xx,hh(a),a],[xx,hh(b),b],[x,h(b),b],col,uv,gain,kind)
    }
    // Sample sun or moon glitter on the sea mesh. The vertices remain
    // fixed on the track grid while the specular highlight follows the eye.
    function seaStrip(x,y,xx,yy,n,coverage){
      const step=(xx-x)/n,rise=(yy-y)/n;
      function color(v,z){
        const depth=z-seaZ,dx=centre(z)+v-seaX;
        const exposure=sea*smooth((depth-1)/14);
        const light=exposure*smooth(1-Math.abs(dx+depth*(.49-.107*aurora))/(depth*.17+1.1));
        const wave=.67+.29*sin(.86*(z-m)+t*1.52+v*.025);
        const amount=depth>0?light*wave:0;
        return [water[0]+amount*(.97-.87*aurora),water[1]+amount*(.49+.15*aurora),
          water[2]+amount*(.14+.62*aurora),1]
      }
      B.reserve(60*n);
      const v0=[coverage,0];
      let pa=at(x,y,a),pb=at(x,y,b),ca=color(x,a),cb=color(x,b);
      for(let j=1;j<=n;j++){
        const u=x+j*step,h=y+j*rise,qa=at(u,h,a),qb=at(u,h,b),da=color(u,a),db=color(u,b);
        B.vertex(pa,v0,ca,1,3);B.vertex(qa,v0,da,1,3);B.vertex(qb,v0,db,1,3);
        B.vertex(pa,v0,ca,1,3);B.vertex(qb,v0,db,1,3);B.vertex(pb,v0,cb,1,3);
        pa=qa;pb=qb;ca=da;cb=db
      }
    }
    const cut=z=>-.66+.45*sin((z-m)*.095);
    const hillock=z=>1.3+1.06*sin((z-m)*.18)+dunes(z);
    const back=z=>3.22+2.35*sin(.119*(z-m))+1.94*sin((z-m)*.06);
    const base=()=>-.49,foot=()=>-1.11;
    strip(12.47,ridge,19,dunes,land,7);
    strip(19,dunes,29,cut,silt,8);
    strip(29,cut,45,hillock,land,14);
    strip(45,hillock,79,back,silt,23);
    B.cover=valley>0?-valley:1;
    strip(-5.09,()=>.044,-7,base,verge,4);
    strip(-7,base,-27,foot,silt,12);
    if(byWater>0){
      B.cover=valley>0?-valley:1;
      const start=B.length;
      if(sea>.001&&b>seaZ)seaStrip(-6.34,-.3,-28,-.42,10,byWater);
      else strip(-6.34,()=>-.30,-28,()=>-.42,water,12,1,3);
      // Project the sunset bearing into the spare river UV. The sky centres
      // 170 atlas pixels off axis at focal length 1430 (tan(.576-.118)).
      if(valley){
        const v=B.vertices;
        for(let j=start;j<B.length;j+=10)v[j+4]=v[j]-seaX+.49*(v[j+2]-seaZ)
      }
      B.cover=valley>0?-valley:1
    }
    if(sea>.001){
      B.cover=1;
      if(b>seaZ)seaStrip(-28,-.42,-114,-.48,12,1);
      else strip(-28,()=>-.42,-114,()=>-.48,water,12,1,3,1);
      B.cover=1-sea;
    }
    if(sea<.999){
      strip(-27,foot,-33,dunes,land,8);
      strip(-33,dunes,-48,cut,silt,12);
      strip(-48,cut,-81,hillock,land,19);
    }
    B.cover=1
  });
  if(!race&&valley)runEvery(498,-96,z=>landing(B,centre(z),z,valley,hill(z)));
  if(!race&&sand)for(let j=0;j<3;j++)runEvery(362,-185-43*j,(z,i)=>{
    turbine(B,centre(z)-32-5*j,hill(z)+dunes(z),z,sand,t,i*3+j)
  });
  runEvery(4.88,1.7,(z,i)=>{
    if(z>limit)return;
    if(race&&(!paved(courseAt(z))||damage.some(h=>Math.abs(z-m+h.d+1.1)<(h.type==='dip'?6.1:2.8))))return;
    const len=2.15;
    for(let j=0;j<2;j++)sheet(z+j*len/2,z+(j+1)*len/2,lane-.048,.014,lane+.048,.014,centreLine)
  });
  runEvery(3.77,1.2,(z,i)=>{
    if(z>limit)return;
    if(inVault(z))return;
    for(let dir of [-1,1]){
      B.cover=dir===1?city+red:1;
      if(B.cover<.001)continue;
      let x=curb(dir<0?leftEdge-(race?.717:.427):rightEdge+(race?.717:.427),z);
      box(x,.285,z,.092,.567,.084,rail);
      if(i%2===0)box(x-dir*.095,.465,z,.032,.039,.071,dir<0?'#d6976f':'#e5be81')
    }
    B.cover=1;
  });
  if(race){
    // Stakes and warning boards are anchored to the same spline used for
    // tyre contact. The chevrons face the driver on the outside of a bend.
    const id=race.i,course=Special.tracks[id],accent=course.color;
    // Repeated building sections follow the gradient and the local road
    // tangent, including the underside seen from the driver's seat.
    function beam(x,y,z,w,h,d,c){
      const face=q=>[at(x-w/2,y-h/2,q),at(x+w/2,y-h/2,q),at(x+w/2,y+h/2,q),at(x-w/2,y+h/2,q)];
      const low=face(z-d/2),high=face(z+d/2);
      B.quad(...low,c);B.quad(...high,c);
      for(let j=0;j<4;j++){
        const n=(j+1)%4;
        B.quad(low[j],low[n],high[n],high[j],c,null,[.42,.71,1.18,.92][j])
      }
    }
    // Timber landings on the forest road. Hexagonal bark, inset end
    // grain, retaining stakes and irregular lengths form one log pile.
    if(pines)runEvery(id===0?122:84,39,(z,i)=>{
      for(let row=0;row<3;row++)for(let col=0;col<3-row;col++){
        const x=-6.66+(col+row*.5-1)*.52,y=-.05+row*.45;
        const end=z+2.55+.45*rand(i+row+4*col);
        const point=(k,a,r)=>at(x+r*cos(k*TAU/6),y+r*sin(k*TAU/6),a);
        const centre=at(x,y,end+.012);
        for(let k=0;k<6;k++){
          const a=point(k,end,.261),b=point(k+1,end,.261);
          B.quad(a,b,point(k+1,z-2.6,.261),point(k,z-2.6,.261),'#593b2e',null,.94+.37*sin(k));
          B.tri(a,b,centre,'#6d4032');
          B.tri(point(k,end+.012,.21),point(k+1,end+.012,.21),centre,'#d99b69',null,.79+.2*rand(col+2*row))
        }
      }
      for(const sign of [-1,1])box(-5.83,.21,z+sign*1.72,.1,1.42,.11,'#97614a')
    });
    // The final mountain course cuts through open-sided snow sheds.
    // The night stage passes beneath much shorter neon viaducts.
    for(const z of galleries){
      for(let j=0;j<(city?1:6);j++){
        const a=z-j*4.5;
        beam(lane,5.63,a,city?138:12.4,.74,4.5,city?'#37334b':'#616682');
        beam(lane,6.1,a,city?138:12.6,.2,4.5,city?'#ae55d1':'#cbdcf1');
        for(const dir of [-1,1]){
          const x=lane+dir*5.31;
          if(city){
            for(const outer of [20,36,52])beam(lane+dir*outer,1.72,a,1.2,7.18,1.6,'#26233a');
            beam(lane,6.47,a+dir*2.08,138,.59,.22,'#363048')
          }
          beam(x,2.1,a,.77,6.34,.9,city?'#242039':'#626887');
          beam(x,1.88,a,.84,.23,.94,city?'#7ecaff':'#f3bf52');
          beam(x-dir*1.21,5.19,a,.32,.16,2.57,city?'#8ce9ff':'#ffe094');
          glow(x-dir*1.21,5.1,a,1.73,city?'#6ac9ff':'#f8b576')
        }
      }
    }
    // Cross the ravine through an ochre steel truss. Alternate the
    // diagonal braces and leave the open water visible between them.
    if(valley)runEvery(556,174,z=>{
      for(let j=0;j<=5;j++){
        const a=z-j*5;
        beam(lane,5.2,a,9.78,.26,.38,'#884638');
        for(const dir of [-1,1]){
          const x=lane+dir*4.54,col='#ac6245';
          beam(x,2.14,a,.39,6.17,.43,col);
          beam(x,1.08,a,.43,.27,.46,'#ffb665');
          if(j===5)continue;
          beam(x,4.96,a-2.5,.37,.31,5,col);
          beam(x,.47,a-2.5,.49,.5,5,'#5e3a34');
          const y=j%2?.62:4.85,v=5.47-y;
          quad([x,y,a],[x,y+.37,a],[x,v+.37,a-5],[x,v,a-5],col);
          quad([x,y,a],[x+dir*.2,y,a],[x+dir*.2,v,a-5],[x,v,a-5],'#6f3a29')
        }
      }
    });
    if(cherry)runEvery(704,458,z=>{
      const lacquer='#cb362b',ebony='#342035';
      for(const dir of [-1,1]){
        const x=lane+dir*4.43;
        beam(x,2.86,z,.54,6.32,.54,lacquer);
        beam(x,.53,z,.67,1.4,.67,ebony);
        beam(x,5.91,z,.89,.23,.89,ebony);
        beam(x-dir*.78,4.18,z,.39,.61,.39,'#ffa178');
        glow(x-dir*.78,4.18,z+.19,1.24,'#ff774f')
      }
      beam(lane,4.85,z,10.8,.31,.43,lacquer);
      beam(lane,5.62,z,.91,1.42,.51,ebony);
      beam(lane,5.47,z+.29,.66,.82,.078,'#efbf6d');
      beam(lane,6.17,z,11.67,.43,.74,lacquer);
      beam(lane,6.57,z,12.58,.38,.97,ebony)
    });
    // Short, battered rock cuts deliberately leave long open vistas
    // between them. The face is steeper in the quarry than on the mesa.
    if(dry||frost||aurora||valley||coast)runEvery(5,0,(z,j)=>{
      const high=id===9||aurora,span=high?8:4,q=mod(j+id*3,17);
      if(q>=span)return;
      const side=coast||aurora||valley?1:-1;
      const toe=(high?5.3:6.14)*side,snow=frost+aurora;
      const color=snow?'#9baecb':dry?'#a56446':'#675142';
      const crest=snow?'#deedff':dry?'#c08865':'#73644d';
      const face=(a,n)=>{
        const scale=min(1,n*.64,(span-n)*.64);
        const h=scale*(high?5.2:2.6)*(.62+.52*rand(j+n-q+84));
        return [[toe,-1.23,a],[toe+side*.6,h*.68,a],[toe+side*1.15,h*.73,a],
          [toe+side*1.28,h,a],[toe+side*4,h*.97,a],[toe+side*5,-1,a]]
      };
      const a=face(z,q),b=face(z+5,q+1);
      for(let k=0;k<5;k++)quad(a[k],a[k+1],b[k+1],b[k],k%2?crest:color,
        [[0,0],[1,0],[1,1],[0,1]],(.77+.21*rand(j+41))*(k%2?1.12:.84),5)
    });
    for(const h of damage){
      // One marker on the damaged side. A dip gets a matching pair.
      for(const dir of h.x?[-Math.sign(h.x)]:[-1,1]){
        const z=m-h.d+3.6,x=curb(lane+dir*3.47,z);
        box(x,.67,z,.066,1.34,.066,'#413a43');
        const p=(u,v,d)=>at(x+u,1.48+v,z+d);
        for(const [w,d,c] of [[.61,.07,'#e0352e'],[.43,.09,'#ffe692']])
          B.tri(p(0,w,d),p(w,-w*.61,d),p(-w,-w*.61,d),c);
        for(const [v,y] of [[-.19,-.11],[-.064,.19]])
          B.quad(p(-.05,v,.11),p(.05,v,.11),p(.05,y,.11),p(-.05,y,.11),'#221926');
        for(const dz of [0,-1.7]){
          const a=z+dz-3.1,q=curb(lane+dir*3.01,a);
          box(q,.15,a,.185,.3,.19,'#ff5426');
          box(q,.34,a,.145,.12,.15,'#fff6d5');
          box(q,.49,a,.112,.18,.11,'#ff5426')
        }
      }
    }
    runEvery(12,0,(z,j)=>{
      const d=m-z;
      if(d<6||d>course.length-8)return;
      const curve=Special.slope(id,d+10)-Special.slope(id,d-10);
      const side=Math.sign(curve);
      for(const dir of [-1,1]){
        if(damage.some(h=>Math.abs(h.d-d-3.6)<2.1&&h.x*dir<=0))continue;
        const x=curb(lane+dir*3.59,z);
        box(x,.34,z,.067,.68,.079,'#181926');
        box(x,.59,z,.084,.3,.085,dir<0?'#ec6750':'#eedbb5');
        box(x,.64,z,.089,.056,.09,'#fff6b8');
        if(dir!==side||Math.abs(curve)<.089)continue;
        if(j%2===0){
          const a=curb(lane+dir*3.88,z);
          box(a,.69,z,.08,1.38,.086,'#383142');
          const plate=(u,v)=>at(a-dir*u,1.25+v,z+.046);
          B.quad(plate(-.42,-.35),plate(.42,-.35),plate(.42,.35),plate(-.42,.35),'#191821');
          for(const dy of [-1,1]){
            const p=(u,v)=>at(a-dir*u,1.25+v*dy,z+.063);
            B.quad(p(-.29,.29),p(-.025,.29),p(.28,0),p(.01,0),'#ffd774')
          }
        }
      }
    });
    // On the outside of severe corners, striped caution tape replaces a
    // racing circuit curb. Twin posts keep it just beyond the crash rail.
    runEvery(6,0,(z,j)=>{
      const d=m-z,turn=Special.slope(id,d+12)-Special.slope(id,d-12);
      if(Math.abs(turn)<.23)return;
      const x=lane+Math.sign(turn)*4.34;
      box(curb(x,z),.52,z,.05,1.04,.05,'#b38858');
      box(curb(x,z+6),.52,z+6,.05,1.04,.05,'#b38858');
      for(let k=0;k<8;k++){
        const a=z+k*.75;
        sheet(a,a+.75,x,.82,x,.934,k%2?'#c2393c':'#f6edd1')
      }
    });
    for(let gate=0;gate<=3;gate++){
      const z=m-course.length*gate/3-(gate?0:8);
      if(z<z0||z>z1)continue;
      const finish=gate===3,col=finish?'#ffcd70':accent;
      if(gate===1||gate===2){
        // Mid-stage timing controls are two roadside boards. The amber
        // strips match the exact judging bounds on the split line.
        const side=-Special.side(id,gate),gold='#ffcf48';
        for(const dir of [-1,1]){
          const x=lane+dir*3.59;
          box(x,.81,z,.073,1.62,.073,'#272031');
          box(x,1.42,z,.74,.72,.093,dir===side?gold:'#f6efdb');
          for(let j=0;j<gate;j++)
            box(x+(j-.5*(gate-1))*.246,1.42,z+.055,.125,.437,.035,'#241d31')
        }
        const near=lane+Special.zone.inner*side,far=lane+Special.zone.outer*side;
        sheet(z-.15,z+.15,leftEdge,.024,rightEdge,.024,'#eee8df');
        sheet(z-.15,z+.94,near,.036,far,.036,gold);
        for(let j=1;j<=6;j++){
          const a=z+j*2.7;
          for(const x of [near,far-.13*side])sheet(a,a+1.53,x,.03,x+.13*side,.03,gold)
        }
        continue
      }
      for(const dir of [-1,1]){
        const x=lane+3.65*dir;
        box(x,2.24,z,.19,4.48,.21,'#262437');
        box(x,.91,z,.23,1.82,.38,'#b53447');
        box(x,2.83,z,.205,1.75,.224,col);
        for(let i=0;i<3;i++)box(x,.44+i*.39,z,.245,.144,.39,'#eee4c5');
        glow(x,3.8,z+.06,.74,col)
      }
      box(lane,4.34,z,7.63,.88,.36,'#1b172b');
      box(lane,4.78,z,7.72,.083,.4,col);
      for(let j=0;j<20;j++)for(let row=0;row<2;row++){
        if((j+row)%2)continue;
        if(!finish&&j>4&&j<15)continue;
        const x=lane-3.8+j*.38,y=3.96+.38*row;
        quad([x,y,z+.2],[x+.38,y,z+.2],[x+.38,y+.38,z+.2],[x,y+.38,z+.2],finish?'#fff5df':accent)
      }
      if(!finish)for(let j=0;j<3;j++){
        const x=lane+(1-j)*.66;
        const color=race.countdown<=0?'#7eff95':race.countdown<3-j?'#ff4635':'#482940';
        box(x,4.34,z+.22,.36,.33,.09,color);
        glow(x,4.34,z+.3,.77,color)
      }
      sheet(z-.16,z+.16,leftEdge,.021,rightEdge,.021,col);
    }
  }else runEvery(14.5,1.8,(z,i)=>{
    if(inVault(z)||city>.999||mod(i,5)<3)return;
    // Sample around the post, independent of the moving camera.
    const bend=cruiseTurn(m-z-17),dir=Math.sign(bend);
    if(Math.abs(bend)<=.038)return;
    B.cover=(1-city)*smooth((Math.abs(bend)-.038)/.009);
    const x=dir<0?leftEdge-.68:rightEdge+.68,size=.29;
    box(x,.597,z,.038,1.195,.044,'#4e413d');
    box(x,1.092,z,2*size,2*size,.036,'#e3a648');
    for(const side of [-.024,.024]){
      const point=(u,v)=>at(x-dir*u*size,1.092+v*size,z+side);
      for(const v of [-1,1])B.quad(point(-.7,v*.83),point(-.04,v*.83),point(.76,0),point(.1,0),'#18121b')
    }
    B.cover=1;
  });
  // Only cull a whole instance if its bounding cylinder is outside the
  // frustum. The cached mesh never changes size with distance, angle or time.
  const left=-cam.cx/cam.focal,right=(cam.W-cam.cx)/cam.focal;
  function grove(id,x,y,z,height,seed,coverage){
    // Phase each plant by its stable roadside seed. The canopy should
    // keep solid silhouettes instead of dissolving as one dotted sheet.
    if(coverage>0&&coverage<1)coverage=smooth((coverage-.7*rand(seed+3701))/.3);
    if(coverage<=.001)return;
    const [px,py,pz]=at(x,y,z),along=sn*px+cs*pz;
    const dx=cs*px-sn*pz-cam.x,dz=cp*along-sp*py-cam.z,dy=cp*py+sp*along-cam.eye;
    const depth=dx*cam.uni[2][0]+dz*cam.uni[2][2]+dy*cam.uni[2][1];
    const radius=height*plantWidth[id],bound=radius+height*(Math.abs(cam.st)+Math.abs(sp));
    const lateral=dx*cam.uni[0][0]+dz*cam.uni[0][2];
    if(depth+bound<.075||lateral+radius<left*depth-Math.abs(left)*bound||
        lateral-radius>right*depth+Math.abs(right)*bound)return;
    const variant=mod(seed,8),key=8*id+variant;
    if(!models.has(key))models.set(key,plantMesh(id,variant+3));
    const tree=models.get(key),src=tree.vertices;
    B.reserve(tree.length);
    let dst=B.vertices,k=B.length;
    const light=(.79+.24*rand(seed+145))*(1-night*.45)*(id<2?.78:1);
    const pine=id<2?(valley+pines):0;
    for(let i=0;i<tree.length;i+=10){
      dst[k++]=px+height*src[i];dst[k++]=py+height*src[i+1];dst[k++]=pz+height*src[i+2];
      dst[k++]=(src[i]+src[i+2]*.74)*height*.127;dst[k++]=src[i+1]*height*.143;
      dst[k++]=light*src[i+5]*(1-.22*pine);dst[k++]=light*src[i+6]*(1+.08*pine);dst[k++]=light*src[i+7]*(1-.12*pine);
      dst[k++]=coverage;dst[k++]=10
    }
    B.length=k;
    if(id===5||id===7||id===10||Math.abs(x)>39)return;
    // Project the shadow onto the actual slope beneath this instance.
    // Aim it away from the setting sun, slightly along the road.
    const cast=(id<4?.42:.72)*height;
    const rx=cast,rz=cast*.62;
    const ground=(xx,zz)=>{
      const r=Math.abs(xx);
      if(xx>0){
        if(r<4.76)return .092;
        if(r<7.15)return mix(.02,bank(zz),(r-4.68)/2.47);
        if(r<12.55)return mix(bank(zz),ridge(zz),(r-7.15)/5.4);
        if(r<19)return mix(ridge(zz),dunes(zz),(r-12.55)/6.45);
        return mix(dunes(zz),-.66+.45*sin((zz-m)*.095),clamp((r-19)/10))
      }
      if(r<5.13)return .09;
      if(r<7)return mix(.044,-.49,(r-5.09)/1.91);
      if(r<27)return mix(-.49,-1.11,(r-7)/20);
      if(r<33)return mix(-1.11,dunes(zz),(r-27)/6);
      return mix(dunes(zz),-.66+.45*sin((zz-m)*.095),clamp((r-33)/15))
    };
    const shade=(u,v)=>{
      const xx=x+rx*(u+.19),zz=z+rz*(v-.25);
      return at(xx,ground(xx,zz)+min(.13,.027+.01*height),zz)
    };
    const shadow=[.035,.021,.047,.51*coverage*smooth((114-Math.abs(z))/31)];
    T.quad(shade(-1,-1),shade(1,-1),shade(1,1),shade(-1,1),shadow,
      [[-1,-1],[1,-1],[1,1],[-1,1]],1,9)
  }
  const woods=valley+pines;
  runEvery(3.91,2.1,(z,i)=>{
    const r=rand(i*3),q=rand(i+24);
    if(!woods&&!dry)return;
    if(race&&sin(i*.74+race.i)+r<.37)return;
    const x=4.52+q*.96;
    const h=.34+.48*r,y=.043;
    grove(q>.52?5:4,x,y,z,h,i,woods);
    grove(q>.43?7:6,x,y,z,h*1.1,i,dry);
    if(q>.25){
      grove(5,4.76+.59*r,.066,z+.47,.22+.31*q,i+232,woods);
      grove(4,5.68,.016,z-1.12,.31+r*.49,i+738,woods);
    }
    if(i%3!==0){
      grove(5,4.32+.25*r,.05,z-1.42,.25+.24*q,i+91,woods);
      grove(4,4.87+.34*r,.01,z+1.97,.29+.3*q,i+62,woods)
    }
    if(i%2===0)grove(4,-4.58,.056,z,.36+q*.41,i+688,pines);
    if(q>.42)grove(7,-4.76,.062,z,.35+.3*q,i+77,dry);
  });
  runEvery(8.43,4.7,(z,i)=>{
    const r=rand(i*21+138),q=rand(i+24);
    grove(q>.63?1:0,11.8+.75*r,ridge(z)-.35,z,5.7+4*r,i+932,woods);
    if(q>.26)grove(r>.4?1:0,16.3,-.24,z+3.1,7.4+q*7.4,i+472,pines);
    grove(r>.84?1:0,-11-q*6,-1.03,z-1.6,6+r*8.6,i+552,pines);
    if(r>.18)grove(q>.5?0:1,-21-r*5,-1.2,z+2,8+q*9,155+i,pines);
    if(q>.24)grove(7,-9-q*3,-.67,z+2,.45+.86*r,i+67,dry);
    if(r>.64)grove(6,-18-r*4,-1,z-1.6,.88+q*1.23,i+806,sand);
    if(r>.47)grove(5,-9-r*3,-.79,z+2.3,.77+.69*q,i+230,pines);
    if(q>.17)grove(2,10.6+r,.39,z-1.44,2.11+r*2.9,i+695,dry);
    if(r>.42)grove(2,-11-q*6,-.84,z,2.2+q*2.2,i+46,dry);
    if(r>.55)grove(3,-31-q*3,-.36,z,4.7+r*3.1,71+i,sand);
    if(q>.24)grove(6,12.9+q*2,.24,z+1,2.4+r*3.9,i+471,red);
    if(q>.5)grove(6,-14-r*4,-1.43,z,1.9+r*3.8,i+763,red)
  });
  runEvery(18.86,3.8,(z,i)=>{
    const r=rand(i);
    grove(0,20+r*4,-.17,z,9.2+6*r,i+170,woods);
    grove(1,-33,dunes(z)-.17,z,7.4+5.1*r,i+22,pines);
    if(r>.6)grove(2,-33.5,dunes(z)-.28,z+2.2,1.8+1.72*r,i+309,sand);
    if(r>.77)grove(3,-34.2,dunes(z+2)-.58,z+2,3.8+r*2,i+407,sand);
    grove(3,14+r*2,.31,z+3,5.2+5.4*r,i+21,sand);
  });
  if(coast+frost+cherry+aurora>.001){
    parkRoad(B,cam,frame,{coast,frost,cherry,aurora,runEvery,at,grove,glow,bank,dunes,ridge,inVault});
  }
  // Rock strata and city blocks are extruded solids. Their far faces and ledges
  // become visible on the reverse tracking shot or with the orbit camera.
  function bluff(x,z,w,h,seed){
    const base=at(x,-.56,z);

    const ring=(y,r)=>Array.from({length:8},(_,j)=>{
      const a=j*.785398+seed*3.1,rad=w*r*(.84+.16*rand(seed*152+j));
      return [base[0]+cos(a)*rad,base[1]+h*y*(.88+.20*rand(j+22*seed)),base[2]+sin(a)*rad*1.21]
    });
    let prior=ring(-13/max(.15,h),1.25),oldUV=615;
    const foot=ring(-.08,1.08);
    for(let i=0;i<8;i++){
      const n=(i+1)%8;
      B.quad(prior[i],prior[n],foot[n],foot[i],'#4c292b',[[0,0],[1,0],[1,1],[0,1]],1,5)
    }
    prior=foot;
    for(let [height,radius,col] of [[.33,.99,'#4d302a'],[.38,.83,'#91543b'],[.41,.84,'#572a25'],[.72,.8,'#743e2e'],[.78,.65,'#95543b'],[.94,.634,'#61332c'],[1,.51,'#ad684b']]){
      const current=ring(height,radius),newUV=height===.33?550:550-494*(height-.33)/.67;
      for(let j=0;j<8;j++){
        const q=(j+1)%8;
        let u0=760*(j%2)+21+120*rand(j+seed*3),u1=u0+438;
        let shade=(height===.38||height===.78||height===1)?1.21:.81;
        B.quad(prior[j],prior[q],current[q],current[j],'rally',[[u0,oldUV],[u1,oldUV],[u1,newUV],[u0,newUV]],shade*(.69+.38*rand(j+seed)))
      }
      prior=current;oldUV=newUV
    }
    for(let j=1;j<7;j++)B.tri(prior[0],prior[j],prior[j+1],'#9c5e43')
  }
  B.cover=red;
  if(red>.001)runEvery(13.71,4,(z,i)=>{
    const dir=rand(i*3+9)>.28?1:-1;
    const h=4.62+rand(i+182)*9.14;
    bluff(dir*(25+rand(i+42)*12),z,6.35+rand(i)*4.75,h,rand(32+i));
  });
  B.cover=city;
  if(city>.001){
    runEvery(13.63,9.3,(z,i)=>{
      const dir=rand(i+342)>.5?1:-1;
      const x=dir*(33+rand(i*271+55)*21);
      const h=4.25+17.2*rand(i*56);
      const b=at(x,-1.7,z),w=2+rand(i+829)*2.6;
      const block=[[-w,-w],[w,-w],[w,w],[-w,w]].map(([xx,zz])=>[b[0]+xx,b[1],b[2]+zz]);
      const roof=block.map(([x,y,z])=>[x,y+h,z]);
      const strip=i%2?1782:1915;
      for(let j=0;j<4;j++){
        let q=(j+1)%4;
        B.quad(block[j],block[q],roof[q],roof[j],'rally',[[strip,1952],[strip+125,1952],[strip+125,1952-h*32],[strip,1952-h*32]],j%2?.66:.86)
      }
      B.quad(...roof,'#322c4a');
      if(i%3===0){
        box(x,h-1.1,z,.082,1.2,.086,'#38334d');
        box(x,h-.41,z,.156,.18,.156,'#ff8480');
        glow(x,h-.41,z,.543,'#ec3d4c')
      }
    });
  }
  if(city>.001){
    runEvery(18,1.6,(z,i)=>{
      if(inVault(z))return;
      // The portal already hides the row inside the tunnel. Resolve the
      // silhouette outside it before the city halo reaches full strength.
      const h=5.2,support=city+tunnel*smooth(city/.3);
      for(let dir of [-1,1]){
        const x=dir*9.98;
        B.cover=support;
        box(x,(h-1.3)*.5,z,.18,h+1.3,.18,'#151327');
        box(x-1.7*dir,h,z,3.49,.15,.16,'#151327');
        B.cover=city;
        const col=i%2?'#ffcd93':'#81dcec';
        box(x-3.23*dir,h-.065,z,.57,.066,.247,col);
        glow(x-3.23*dir,h-.145,z,1.31,col)
      }
    })
  }
  B.cover=1;
  if(tunnel>0){
    // Full cylindrical cross-section, projecting wall lights, concrete joints and repeating arched ribs.
    const C=-.14,R=9.38;
    const vault=(z,shrink=0)=>{
      const points=[[C-R+shrink,-.04]];
      for(let i=0;i<=14;i++){
        const a=i/14*Math.PI;
        points.push([C-(R-shrink)*cos(a),2.5+(4.98-shrink)*sin(a)])
      }
      points.push([C+R-shrink,-.04]);return points.map(p=>at(...p,z))
    };
    const lower=max(z0,lo),upper=min(z1,hi);
    for(const z of [lo,hi]){
      if(z<z0||z>z1)continue;
      let rim=vault(z),soffit=vault(z,-.64),inner=vault(z,.034);
      for(let j=0;j<rim.length-1;j++){
        B.quad(rim[j],rim[j+1],soffit[j+1],soffit[j],j%2?'#524054':'#413344');
        B.quad(inner[j],inner[j+1],rim[j+1],rim[j],'#c894cf')
      }
    }
    runEvery(2.6,.15,baseZ=>{
      const z=max(lower,baseZ),end=min(upper,baseZ+2.6);
      if(z>=end)return;
      const a=vault(z),b=vault(end);
      for(let j=0;j<a.length-1;j++){
        const uv=[[0,(z-m)/4],[1,(z-m)/4],[1,(end-m)/4],[0,(end-m)/4]];
        B.quad(a[j],a[j+1],b[j+1],b[j],j===0||j===15?'#625072':j%2?'#493958':'#51405f',uv,1.39,5)
      }
      for(let d of [-1,1]){
        sheet(z,end,2.96*d,0,(R+.06)*d,.11,'#443451',5,4.3);
        sheet(z,end,6.45*d,.064,6.57*d,.098,'#ba74c9')
      }
    });
    runEvery(8.99,1.6,(z,i)=>{
      if(!inVault(z))return;
      B.cover=smooth(min(hi-z,z-lo)/3.2);
      let a=vault(z,.15),b=vault(z+.31,.15),outer=vault(z),end=vault(z+.31);
      for(let j=0;j<a.length-1;j++){
        B.quad(a[j],a[j+1],b[j+1],b[j],'#392942');
        B.quad(a[j],a[j+1],outer[j+1],outer[j],'#665076');
        B.quad(b[j],b[j+1],end[j+1],end[j],'#52385e');
      }
      for(let dir of [-1,1]){
        const x=C+(R-.32)*dir;
        box(x,1.754,z,.23,.69,.74,'#473147');
        box(x-dir*.132,1.764,z,.075,.45,.52,i%2?'#eea1ff':'#f1b1ef');
        glow(x-dir*.33,1.78,z,2.69,i%2?'#b453f7':'#ce42ce');
        glow(x-dir*.34,1.78,z,.78,'#f9a2ff');
        box(x,.55,z,.25,.25,.2,'#aa628a');
        box(C+3.26*dir,7.03,z,.33,.13,1.62,'#ae8cd9');
        glow(C+3.26*dir,6.94,z,.97,'#9743d9')
      }
      B.cover=1
    })
  }
  // Apply the same lateral and heading correction to every terrain layer,
  // tower, rail and light. The sky is already aligned with the course.
  const h=steer.heading,a=cos(h),b=sin(h),x0=trackShift()*a,z0car=-trackShift()*b;
  const c=cos(frame.yaw-h),s=sin(frame.yaw-h);
  // Pitch the entire world around the current road tangent. This keeps
  // all four wheels planted over crests without moving the car through
  // the mesh. The distant skyline gets the same horizon correction.
  [B,T,L].forEach((mesh,j)=>{
    const v=mesh.vertices;
    if(race){
      for(let i=0;i<mesh.length;i+=10){
        const x=v[i],y=v[i+1],z=v[i+2],sky=i<start[j];
        const u=sky?x:cs*x-sn*z,depth=sky?z:sn*x+cs*z;
        const w=cp*depth-sp*y;
        v[i]=a*u+b*w+x0;v[i+1]=cp*y+sp*depth;v[i+2]=a*w-b*u+z0car
      }
    }else{
      for(let i=0;i<start[j];i+=10){
        const x=v[i],z=v[i+2];
        v[i]=a*x+b*z+x0;v[i+2]=a*z-b*x+z0car
      }
      for(let i=start[j];i<mesh.length;i+=10){
        const x=v[i],z=v[i+2];
        v[i]=c*x-s*z+x0;v[i+2]=s*x+c*z+z0car
      }
    }
  })
}

// The pier is one rigid object. Anchor its deck to the bank, without
// bending the roof with the road or moving the piles with the camera.
function landing(B,x,z,weight,y=0){
  const alpha=weight*smooth((135-Math.abs(z))/46);
  if(alpha<=0)return;
  const prev=B.cover;
  B.cover=alpha;
  const wood='#613d3c',trim='#bf7956',roof='#2c3242';
  const point=(u,h,v)=>[x+u,y+h,z+v];
  const block=(u,h,v,w,r,d,c)=>B.box(...point(u,h,v),w,r,d,c);
  block(-9.5,.08,0,9,.18,1.45,wood);
  block(-15,.08,0,6,.22,6,trim);
  for(let i=0;i<13;i++){
    const u=-5.04-i*.54;
    B.quad(point(u,.19,-.74),point(u,.19,.74),point(u-.51,.19,.74),point(u-.51,.19,-.74),i%3?trim:'#a4654c')
  }
  for(const s of [-1,1]){
    for(const u of [-6,-9,-12,-15,-17.8]){
      const v=s*(u>-12?.69:2.86);
      block(u,-.12,v,.18,1.52,.18,wood);
      block(u,.67,v,.21,.09,.21,'#e0ae79')
    }
    const edge=-15+s*2.55;
    B.quad(point(-15,4,-2.6),point(edge,2.49,-2.6),point(edge,2.49,2.6),point(-15,4,2.6),roof,null,s>0?1.3:.8);
    block(edge,2.44,0,.14,.17,5.26,trim);
    const end=2.1*s;
    for(const sign of [-1,1]){
      const u=-15+sign*2.55,v=2.61*s;
      B.quad(point(-15,4,v),point(u,2.49,v),point(u,2.36,v),point(-15,3.87,v),trim)
    }
    block(-15,2.43,end,4.28,.12,.16,trim);
    block(-15,3.09,end,.57,.4,.07,'#db8145');
    block(-12.81,.82,s*1.18,.2,.1,.97,trim);
    block(-12.84,1.35,s*1.18,.08,.96,.075,wood);
    block(-12.84,1.44,s*1.18,.08,.07,.86,wood);
    block(-12.85,1.38,s*2.04,.21,2.4,.19,trim);
    B.quad(point(-17.1,2.5,end),point(-15,4,end),point(-12.9,2.5,end),point(-15,2.5,end),wood);
    for(let i=-1;i<=1;i++)block(-15+i,1.59,end,.83,1.04,.05,'#ffc17e');
    block(-15,1.61,end*1.02,3.35,.08,.06,wood);
    block(-12.9,1.35,s*1.18,.07,.89,.77,'#ffc17e')
  }
  block(-15,1.48,0,4.2,2.56,4.2,wood);
  for(const h of [.42,.67,.96,2.1,2.31]){
    const line=(a,v)=>point(-12.88,h+a,v);
    B.quad(line(0,-2),line(0,2),line(.035,2),line(.035,-2),'#3d282e')
  }
  block(-12.77,1.15,.38,.16,.12,.12,'#ffdd90');
  block(-12.8,2.45,0,.53,.11,1.72,roof);
  block(-12.88,1.17,0,.11,1.95,1.08,trim);
  block(-12.8,2.29,0,.21,.17,.38,'#fff1ac');
  block(-16,3.78,-1,.44,1.53,.45,wood);
  block(-16,4.56,-1,.58,.16,.58,roof);
  B.cover=prev
}

// Tapered towers and swept blades share the road frame. All three
// rotors face the same wind, with independent starting angles.
function turbine(B,x,y,z,weight,time,seed=0){
  const fade=weight*smooth((131-Math.abs(z))/38);
  if(fade<=0)return;
  const old=B.cover,light='#f2d7b5',rust='#bb5941';
  B.cover=fade;
  // Sink the foundation through the full relief of the dune mesh.
  const hub=y+10.36;
  const ring=(i,r,h)=>[x+r*cos(i*Math.PI/4),h,z+r*sin(i*Math.PI/4)];
  for(let i=0;i<8;i++){
    B.quad(ring(i,.7,y-3.5),ring(i+1,.7,y-3.5),ring(i+1,.32,hub),ring(i,.32,hub),light,null,.72+.26*cos(.785*i))
  }
  B.box(x,hub,z,1.25,.97,1.28,light);
  B.box(x+.6,hub,z+.8,.73,.73,.73,rust);
  for(let j=0;j<3;j++){
    const angle=seed*1.71+j*2*Math.PI/3+(reduce?0:time*.48),c=cos(angle),s=sin(angle);
    const blade=(r,w)=>{
      const a=.78*(r*c-w*s);
      return [x+.72+.8*a,hub+.78*(r*s+w*c),z+.96-.6*a]
    };
    B.quad(blade(.1,-.14),blade(1.55,-.28),blade(1.55,.44),blade(.1,.14),light);
    B.quad(blade(1.55,-.28),blade(5.81,-.22),blade(5.81,.02),blade(1.55,.44),light);
    B.quad(blade(5.81,-.22),blade(6.65,-.2),blade(6.65,-.08),blade(5.81,.02),rust)
  }
  B.cover=old
}
