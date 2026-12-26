'use strict';
// The painted clouds have their own skybox. The mountain ridges and two
// cities are modelled separately and move in the same frame as the road.
let skyAtlas;
function buildSkies(atlasLights){
  skyAtlas=canvas(2048,2048);
  const g=skyAtlas.getContext('2d');
  // Bake just the valley and cloud cover, leaving the district to the meshes.
  const day=canvas(1536,768),ctx=day.getContext('2d');
  ctx.drawImage(art.valley,0,0,1536,864);
  // Continue the cloud bands and the distant hills across the town.
  // Bake once, rather than scrolling a painted silhouette behind the models.
  const patch=ctx.getImageData(455,160,397,196);
  for(let y=160;y<356;y++)for(let x=455;x<852;x++){
    const i=((y-160)*397+x-455)*4;
    const edge=728+99*smooth((y-251)/43);
    const strength=smooth((x-466)/23)*smooth((edge-x)/15)*smooth((y-164)/17)*smooth((352-y)/15);
    if(!strength)continue;
    const rel=(x-460)/300,fall=smooth((y-276)/60);
    const wisps=2*sin(y*1.94+x*.033)+2.4*sin(y*.62-x*.011)+1.4*rand(x*2+floor(y/2));
    const a=sin(x*.039)*4+sin(x*.15)*1.5+sin(x*.08)*3;
    const peaks=smooth((y-293-a-rand(x))*.8)*.46+smooth((y-309+.37*a)*.6)*.32;
    const grain=wisps-38*peaks-10*fall;
    const color=[153+39*rel+grain,86+17*rel+.54*grain,101+9*rel+.34*grain];
    for(let k=0;k<3;k++)patch.data[i+k]=mix(patch.data[i+k],color[k],strength);
  }
  ctx.putImageData(patch,455,160);
  Valley.bake(ctx,atlasLights);
  ctx.fillStyle='#13132225';ctx.fillRect(0,0,1536,768);
  function edges(c,w,H){
    const u=c.getContext('2d');u.save();u.globalCompositeOperation='destination-in';
    for(let [x,y,stop] of [[w,0,.042],[0,H,.115]]){
      const gr=u.createLinearGradient(0,0,x,y);
      gr.addColorStop(0,'transparent');gr.addColorStop(stop,'#fff');gr.addColorStop(1-stop,'#fff');gr.addColorStop(1,'transparent');
      u.fillStyle=gr;u.fillRect(0,0,w,H)
    }
    u.restore()
  }
  edges(day,1536,768);g.drawImage(day,0,0);
  for(let i=0;i<4;i++){
    const layer=canvas(1252,310),u=layer.getContext('2d');
    u.drawImage(art.pano,0,[1,315,629,942][i],1252,310,0,0,1252,310);
    if(i===3){
      // A moonlit, open horizon behind the harbour. No buildings in this layer.
      const dusk=u.createLinearGradient(0,0,0,310);
      for(const [stop,col] of [[0,'#100d22'],[.2,'#28203e'],[.41,'#673958'],[.62,'#965270'],[.7,'#513756'],[.82,'#20162e'],[1,'#100d20']])dusk.addColorStop(stop,col);
      u.fillStyle=dusk;u.fillRect(0,0,1252,310);
      // High-altitude cloud layer with a continuous fade into the haze.
      const cloud=canvas(1252,173),cg=cloud.getContext('2d');
      cg.drawImage(art.pano,304,943,340,78,0,0,1252,173);
      cg.globalCompositeOperation='destination-in';
      const mask=cg.createLinearGradient(0,0,0,173);
      mask.addColorStop(0,'#fff');mask.addColorStop(.51,'#ffffffcd');mask.addColorStop(1,'transparent');
      cg.fillStyle=mask;cg.fillRect(0,0,1252,173);u.drawImage(cloud,0,0);
      u.fillStyle='#fea';u.beginPath();u.arc(878,67,13,.22,Math.PI*1.14);
      u.bezierCurveTo(874,84,892,64,889,58);u.fill();
      for(let j=0;j<175;j++){
        u.fillStyle='rgba(236,214,255,'+(.18+rand(j)*.52)+')';
        u.fillRect(rand(j+22)*1252,rand(j+63)*117,j%8===0?1.5:1,1);
      }
    }
    u.fillStyle=['#1214261c','#30182a30','#24142624','#100b251c'][i];u.fillRect(0,0,1252,310);
    edges(layer,1252,310);g.drawImage(layer,0,772+i*318);
  }
  Scenic.paint(g,edges);
  // Window light masks. Short, uneven office rows, vertical bays and service floors.
  const v=atlasLights;
  if(v){
    for(let row=0;row<2;row++)for(let block=0;block<7;block++){
      const left=335+block*196,y0=1164+row*425;
      v.fillStyle='#030204';v.fillRect(left,y0,188,410);
      for(let y=0;y<40;y++)for(let x=0;x<13;x++){
        const seed=block*106+x*537+y*61+row*23;
        if(rand(seed)<(row?.52:.83)||y%12===4)continue;
        v.fillStyle=(row?['#ec9c74','#f9d199','#aa9ac6','#8579a2']:['#53312a','#462221','#321919','#130f19'])[floor(rand(seed+17)*4)];
        v.fillRect(left+6+13.5*x,y0+5+10*y,block%3===0?5:9,block%2?4:6)
      }
    }
  }
}
// All faces use the same camera projection as the car. Only the skybox
// follows the eye position. Its direction is fixed in world coordinates.
function skybox(B,cam,frame){
  const layers=drive.weights.slice();
  layers[4]+=smooth((drive.weights[5]-.6)/.4);
  layers[5]=0;
  let total=0;
  for(let i=0;i<layers.length;i++){
    if(layers[i]<.0001)continue;
    total+=layers[i];
    const blend=layers[i]/total;
    const valley=i===0,park=i>=6;
    const width=park?1840:valley?1536:2174;
    const H=park?743:[768,553,649,538,564][i];
    let rise=park?470:valley?405:372;
    const y0=valley?0:772+318*(i-(park?6:1));
    const x0=park?1264:0,x1=park?2031:valley?1535:1251,y1=y0+(valley?767:309);
    const f=1430;
    let ox=170;
    // During a scenic crossfade the two discs follow one shared arc.
    if(park){
      const [x,y]=Scenic.lights[i-6];
      for(let j=6;j<layers.length;j++){
        const [u,v]=Scenic.lights[j-6];
        ox+=(u-x)*width/767*layers[j];
        rise-=(v-y)*H/309*layers[j]
      }
    }
    const l=ox-width/2,r=ox+width/2;
    const s=sin(.576+frame.yaw),c=cos(.576+frame.yaw);
    const p=(a,y)=>[cam.x+(a*c-f*s)*.116,cam.eye+y*.116,cam.z+(a*s+f*c)*.116];
    // Other bearings see the other side of the valley, beyond the road.
    const sector=TAU/8;
    const bearing=cam.yaw-frame.yaw-.576;
    for(let j=0;j<8;j++){
      const a=.576+frame.yaw+j*sector;
      if(cos(j*sector-bearing)<-.69)continue;
      const flanks=valley?1:i;
      const y=park?y0:772+318*(flanks-1);
      const u1=park?1310:flanks===4?90:728,u2=park?1596:flanks===4?787:1227;
      const orient=j%2;
      const point=(k,h)=>[cam.x-201*sin(a+k),cam.eye+h,cam.z+201*cos(a+k)];
      const spread=sector*.5;
      const uLeft=orient?u2:u1,uRight=orient?u1:u2;
      const up=park?61:47,down=park?-36:-27;
      B.quad(point(-spread,up),point(spread,up),point(spread,down),point(-spread,down),
        [.77,.77,.83,blend],[[uRight,y],[uLeft,y],[uLeft,y+309],[uRight,y+309]],1,14);
    }
    if(valley){
      // Extend the dark cliffs around the corner into the mountain range.
      // Keep the abrupt pink of the setting sun away from the cliff edges.
      for(const sign of [-1,1]){
        const k=sign<0?l:r,u=sign<0?116:1430;
        const a=p(k-sign*69,rise),b=p(k+sign*190,rise);
        const c=p(k+sign*190,rise-H),d=p(k-sign*69,rise-H);
        const edge=B.length;
        B.quad(a,b,c,d,[.81,.81,.89,blend],[[u,y0],[u+sign*110,y0],[u+sign*110,y1],[u,y1]],1,14);
        for(const n of [1,2,4])B.vertices[edge+10*n+8]=0;
      }
    }
    B.quad(p(l,rise),p(r,rise),p(r,rise-H),p(l,rise-H),[1,1,1,blend],[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],1,14);
  }
}
function skyline(B,cam){
  const frame=trackFrame(m);
  skybox(B,cam,frame);
  Scenic.peaks(B,frame,cam);
  if(drive.weights[0]>.01){valleySwifts(B,cam,frame);festival(B,cam,frame)}
  town(B,cam,frame);
  Valley.draw(B,cam,frame)
}
// A second chase balloon joins the meet after Rookie. Wind follows the
// valley axis and the low gondolas can disappear behind the pine ridge.
const balloonShape=[[-2.7,.48],[-.35,2.1],[1.2,1.9],[2.25,1],[2.4,0]].map(
  ([y,r])=>Array.from({length:8},(_,j)=>{
    const a=j*.7854;
    return {x:r*Math.cos(a),y,z:r*Math.sin(a),shade:.77+.22*Math.sin(a),p:[0,0,0]}
  }));
// Mesh.quad copies positions immediately, so both balloons share one scratch mesh.
function festival(B,cam,frame){
  const angle=.576+frame.yaw,c=cos(angle),s=sin(angle);
  const old=B.cover,t=reduce?0:drive.time;
  B.cover=drive.weights[0];
  const count=Trip.data.cup||Trip.data.season?2:1;
  for(let i=0;i<count;i++){
    const u=(i?-21:12)+9*sin(t*.022+i),v=i?136:107;
    const h=(i?21:17)+1.2*sin(t*.13+i);
    const point=(x,y,z)=>[cam.x+(u+x)*c-(v+z)*s,cam.eye+h+y,cam.z+(u+x)*s+(v+z)*c];
    const bands=i?['#78b4b5','#33516a']:['#ffc078','#bd5358'];
    let last;
    for(const ring of balloonShape){
      for(const node of ring){
        const {p,x,y,z}=node;
        p[0]=cam.x+(u+x)*c-(v+z)*s;
        p[1]=cam.eye+h+y;
        p[2]=cam.z+(u+x)*s+(v+z)*c
      }
      if(last)for(let j=0;j<8;j++){
        const k=(j+1)%8;
        B.quad(last[j].p,last[k].p,ring[k].p,ring[j].p,bands[j%2],null,ring[j].shade,12)
      }
      last=ring
    }
    B.quad(point(-.39,-3.9,0),point(.39,-3.9,0),point(.48,-3.15,0),point(-.48,-3.15,0),'#3d2232',null,1,12)
  }
  B.cover=old
}
// A small flock crosses the sunset on a slow arc behind the trees.
function valleySwifts(B,cam,frame){
  const t=reduce?0:drive.time,angle=.576+frame.yaw;
  const c=cos(angle),s=sin(angle),ink=tone('#462b41');
  const cover=B.cover;
  B.cover=drive.weights[0];
  for(let j=0;j<5;j++){
    const x=6+23*sin(.064*t)-j*2.7;
    const y=14+sin(.35*t+j)+j*.66,z=92+j*2;
    const stroke=.28+.38*sin(4*t+j*1.7);
    const point=(u,h)=>[cam.x+(x+u)*c-z*s,cam.eye+y+h,cam.z+(x+u)*s+z*c];
    for(const dir of [-1,1]){
      B.quad(point(0,0),point(dir*.77,stroke),point(dir*1.48,stroke-.1),
        point(dir*.65,stroke-.27),ink,null,1,12)
    }
  }
  B.cover=cover
}
function town(B,cam,frame){
  const day=drive.weights[0],night=drive.weights[4]+smooth((drive.weights[5]-.56)/.44);
  const opacity=min(1,day+night);
  if(opacity<.001)return;
  const dark=clamp(night/opacity);
  const light=(a,b,k=1)=>{
    const u=tone(a),v=tone(b);return [mix(u[0],v[0],dark)*k,mix(u[1],v[1],dark)*k,mix(u[2],v[2],dark)*k,1]
  };
  const dusk=light('#67404a','#442f4e');
  const angle=.576+frame.yaw,cs=cos(angle),sn=sin(angle);
  const right=cam.uni[0],forward=cam.uni[2];
  const base=(u,y,v)=>[u*cs-v*sn,y,u*sn+v*cs];
  // Model coordinates in a compact depth range keep the 16-bit depth
  // buffer precise. Translation is scaled by the same factor as distance.
  function block(cx,y,cz,w,d,h,shade,seed,windows=true,skew=0){
    const X=w*.5,Z=d*.5,C=cos(skew),S=sin(skew);
    const corners=[[-X,-Z],[X,-Z],[X,Z],[-X,Z]].map(([x,z])=>base(cx+x*C-z*S,y,cz+x*S+z*C));
    const top=corners.map(v=>[v[0],v[1]+h,v[2]]);
    const sx=339+196*mod(seed,7),sy=1169+425*+(shade[0]<.26);
    const H=min(396,Math.ceil(h*15));
    for(let j=0;j<4;j++){
      let k=(j+1)%4;
      const a=corners[j],b=corners[k];
      if((b[0]-a[0])*(cam.z-a[2])-(b[2]-a[2])*(cam.x-a[0])>=0)continue;
      const W=min(173,Math.ceil((j%2?d:w)*20));
      const uv=windows?[[sx,sy+H],[sx+W,sy+H],[sx+W,sy],[sx,sy]]:null;
      B.quad(a,b,top[k],top[j],shade,uv,[.88,1.21,.8,.69][j],windows?11:12);
    }
    B.quad(...top,shade,null,1.19,12)
  }
  function tower(u,v,baseY,w,h,seed,spire=0,fade=1,nighttime=false){
    const anchor=base(u,baseY,v);
    const x=anchor[0]-cam.x,z=anchor[2]-cam.z;
    const dep=x*forward[0]+z*forward[2]+(anchor[1]-cam.eye)*forward[1];
    const lat=x*right[0]+z*right[2],radius=w+h*Math.abs(cam.st);
    if(dep+radius<=0||Math.abs(lat)>radius+(dep+radius)*max(cam.cx,cam.W-cam.cx)/cam.focal)return;
    const depth=clamp((v-160)/95);
    const hue=.92+.13*rand(seed+4)+depth*.23;
    const wall=tone(nighttime?'#251d39':'#634659').map((x,i)=>i===3?1:x*hue);
    const rotation=.23+.31*rand(seed+18),d=w*(.59+.42*rand(seed+32));
    B.cover=fade;
    block(u,baseY,v,w,d,h,wall,seed,true,rotation);
    if(h>4&&(seed%3===0||spire)){
      const crown=light('#593b4e','#2f2343',hue);
      block(u,baseY+h,v,w*.65,d*.74,.36+h*.023,crown,seed,false,rotation)
    }
    if(spire){
      const tip=baseY+h+spire;
      block(u,baseY+h,v,w*.21,d*.18,spire*.42,wall,seed,false);
      block(u,baseY+h,v,.212,.212,spire,wall,seed,false);
      block(u,tip,v,.244,.244,.2,light('#bf8272','#ff6755'),seed,false)
    }
  }
  // Repeated waterfront districts. Each stays at a fixed world position
  // as the car passes. The distant layers have lower angular velocities.
  const dx=-frame.x*cos(.576)+m*sin(.576);
  const dz=frame.x*sin(.576)+m*cos(.576);
  const cx=dx*.035,cz=dz*.035;
  if(dark>.0001){
    // Far mountains sit behind the row of towers.
    B.cover=opacity*dark;
    const ridge=(j,top)=>{
      j%=104;
      const a=j*TAU/104,r=250+rand(j)*12;
      return [-sin(a+frame.yaw)*r,top?8+sin(a*14)*3+rand(j+582)*3:-3,cos(a+frame.yaw)*r]
    };
    for(let j=0;j<104;j++)B.quad(ridge(j,0),ridge(j+1,0),ridge(j+1,1),ridge(j,1),dusk,null,.77+.15*rand(j),12);
    // The two ends of the bay are visible along the road and in chase view.
    // Their towers sit farther back than the passing waterfronts.
    for(const dir of [-1,1])for(let j=-15;j<=15;j++){
      const seed=522+13*j+dir*11;
      const x=j*7+rand(seed+1)*3-frame.x*.026;
      const z=dir*(189+18*rand(seed+11)+13*cos(.25*j));
      const u=x*cos(.576)+z*sin(.576),v=-x*sin(.576)+z*cos(.576);
      const h=7.6+rand(seed+21)**2*12+(j===-4?7:0);
      tower(u,v,-.8,4+rand(seed+36)*4.3,h,seed,j===-4?5.9:0,night*.54,true)
    }
    // Two riverfronts. The rows have different depths, and pass in front
    // of one another when viewed from the moving car or orbit camera.
    for(let row=0;row<2;row++)for(const side of [-1,1]){
      const dz=m*.077,step=row?10.4:12.67;
      const wind=floor(-dz/step);
      for(let j=wind-25;j<=wind+25;j++){
        const seed=j*13+row*111+side*19;
        const x=side*((row?94:149)+rand(seed+2)*21)-frame.x*.077;
        const z=dz+j*step+(row?1:6);
        const range=Math.hypot(x,z);
        const fade=clamp(night)*smooth((245-range)/62);
        if(fade<.005)continue;
        const u=x*cos(.576)+z*sin(.576),v=-x*sin(.576)+z*cos(.576);
        const H=(row?6.6:11)+rand(seed+21)**2*(row?9.8:15.5);
        tower(u,v,-1,3.8+rand(seed+28)*4.3,H,seed,mod(j,8)===0?2.16:0,fade,true)
      }
    }
  }
  if(day<.001){B.cover=1;return}
  // A central stepped tower and its neighbouring blocks in the sunset vista.
  // Distances are independent of screen size and orientation.
  const start=Math.floor(-cx/44);
  for(let n=start-1;n<=start+2;n++){
    const offset=n*44+cx,advance=(n*44*cos(.576)/sin(.576)+cz)*.29;
    for(let layer=0;layer<3;layer++){
      const count=[19,13,22][layer];
      for(let j=0;j<count;j++){
        const seed=j+72*layer+118;
        const u=(j/count-.5)*44+offset+rand(seed+7)*1.3;
        const v=[221,193,170][layer]+advance+rand(seed+909)*9;
        const x=598+1430*u/(v+7.2);
        const fade=clamp(min((x-469)/44,(825-x)/57));
        if(fade<.003)continue;
        const baseY=9.18;
        let width,height,spire=0;
        if(layer===1){
          height=[3.9,6.6,10.7,4.7,11.9,2.9,8.4,6.4,9.3,15.2,7.7,5.4,3.8][j];
          width=1.6+1.23*rand(seed);
          if(j===9)spire=5.1;else if(j===4||j===2)spire=3.1
        }else{
          width=1.4+rand(seed)*2.1;height=(.7+rand(seed+66)*.8)*(layer?1.95:5.11)
        }
        tower(u,v,baseY,width,height,seed,spire,day*fade)
      }
    }
  }
  // A low riverbank breaks up the bases of the blocks. Blend its foot
  // into the valley floor, with the same parallax as the front district.
  const first=floor(-cx/2.1);
  const shore=(j,crest)=>{
    const u=j*2.1+cx;
    const v=155+(j*2.1*cos(.576)/sin(.576)+cz)*.29+rand(j+1)*2.1;
    const y=crest?8.3+rand(j+5)*.49+.32*sin(j*.91):5;
    const fade=smooth(min((u+15)/5,(27-u)/6))*day;
    return [base(u,y,v),null,[.334,.209,.242,crest?fade*.92:0],1,12]
  };
  B.cover=1;
  for(let j=first-8;j<=first+13;j++){
    const a=shore(j,true),b=shore(j+1,true),c=shore(j+1,false),d=shore(j,false);
    B.reserve(60);
    for(const point of [a,b,c,a,c,d])B.vertex(...point)
  }
}
